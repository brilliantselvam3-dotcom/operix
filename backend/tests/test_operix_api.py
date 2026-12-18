import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_operix.db"
    os.environ["OPERIX_DB_PATH"] = str(db_file)
    # Re-import database module with new path
    import importlib
    import database
    importlib.reload(database)
    import seed
    importlib.reload(seed)
    import main
    importlib.reload(main)

    seed.seed_database(force=True)
    with TestClient(main.app) as c:
        yield c


def _login(client: TestClient, email: str, password: str) -> dict:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_auth_and_rbac(client: TestClient):
    staff_hdrs = _login(client, "staff@operix.io", "OperixStaff!2026")
    mgr_hdrs = _login(client, "manager@operix.io", "OperixManager!2026")
    admin_hdrs = _login(client, "admin@operix.io", "OperixAdmin!2026")

    # Staff cannot delete products
    r = client.delete("/api/inventory/products/1", headers=staff_hdrs)
    assert r.status_code == 403

    # Manager cannot access admin-only user list
    r = client.get("/api/users", headers=mgr_hdrs)
    assert r.status_code == 403

    # Admin can access user list
    r = client.get("/api/users", headers=admin_hdrs)
    assert r.status_code == 200
    assert len(r.json()["items"]) >= 3


def test_end_to_end_inventory_alert_dashboard_ai_workflow(client: TestClient):
    mgr_hdrs = _login(client, "manager@operix.io", "OperixManager!2026")

    # 1. Manager checks product 1 (CNC Titanium Spindle Shaft: qty=42, threshold=15)
    prods = client.get("/api/inventory/products", headers=mgr_hdrs).json()["items"]
    spindle = next(p for p in prods if p["sku"] == "OPX-CNC-101")
    assert spindle["quantity"] == 42

    # 2. Manager performs stock-out of 30 units -> qty becomes 12 (< 15 threshold)
    resp = client.post(
        f"/api/inventory/products/{spindle['id']}/stock",
        json={"transaction_type": "stock_out", "quantity": 30, "reason": "Urgent Line 1 assembly"},
        headers=mgr_hdrs,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["product"]["quantity"] == 12
    assert data["alert"] is not None
    assert "Low Stock" in data["alert"]["title"]

    # 3. Second stock-out of 2 units -> qty becomes 10; should NOT create duplicate unresolved alert
    resp2 = client.post(
        f"/api/inventory/products/{spindle['id']}/stock",
        json={"transaction_type": "stock_out", "quantity": 2, "reason": "QA sample"},
        headers=mgr_hdrs,
    )
    assert resp2.status_code == 200
    assert resp2.json()["alert"] is None  # deduplicated!

    notifs = client.get("/api/notifications", headers=mgr_hdrs).json()["items"]
    spindle_alerts = [n for n in notifs if n["related_entity_type"] == "product" and n["related_entity_id"] == spindle["id"]]
    assert len(spindle_alerts) == 1

    # 4. Dashboard refreshes and reflects low-stock item
    dash = client.get("/api/dashboard/summary", headers=mgr_hdrs).json()
    low_skus = [i["sku"] for i in dash["low_stock_alerts"]]
    assert "OPX-CNC-101" in low_skus

    # 5. AI insights reflect actual database state
    insights = client.get("/api/ai/insights", headers=mgr_hdrs).json()
    assert insights["data_source"] == "live_database"
    assert len(insights["insights"]) >= 3

    # 6. Replenishing stock above threshold resolves the alert
    replenish = client.post(
        f"/api/inventory/products/{spindle['id']}/stock",
        json={"transaction_type": "stock_in", "quantity": 20, "reason": "Emergency restock"},
        headers=mgr_hdrs,
    )
    assert replenish.status_code == 200
    assert replenish.json()["product"]["quantity"] == 30
    notifs_after = client.get("/api/notifications", headers=mgr_hdrs).json()["items"]
    spindle_alerts_after = [n for n in notifs_after if n["related_entity_type"] == "product" and n["related_entity_id"] == spindle["id"]]
    assert len(spindle_alerts_after) == 0


def test_attendance_correction_and_csv_export(client: TestClient):
    mgr_hdrs = _login(client, "manager@operix.io", "OperixManager!2026")

    # Correct attendance for employee 1
    r = client.post(
        "/api/employees/attendance",
        json={"employee_id": 1, "action": "correct", "status": "present", "check_in": "08:30", "notes": "Badge reader sync"},
        headers=mgr_hdrs,
    )
    assert r.status_code == 200
    assert r.json()["attendance"]["corrected_by"] is not None

    report = client.get("/api/employees/attendance/report", headers=mgr_hdrs).json()
    assert len(report["correction_logs"]) >= 1

    csv_resp = client.get("/api/reports/export/csv?report_type=inventory", headers=mgr_hdrs)
    assert csv_resp.status_code == 200
    assert "OPX-CNC-101" in csv_resp.text
