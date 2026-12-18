import asyncio
import csv
import io
import secrets
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from typing import Optional

from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from auth import (
    create_access_token,
    get_current_user,
    hash_password,
    require_roles,
    verify_password,
)
from database import db_session
from routes_modules import router as modules_router
from schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    ResetPasswordRequest,
)
from seed import seed_database
from services import broadcaster, generate_ai_insights, log_activity, utc_now_iso


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_database(force=False)
    yield


app = FastAPI(
    title="OPERIX Enterprise Operations API",
    version="1.0.0",
    description="Optimize. Connect. Operate.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(modules_router)


class ContactInquiry(BaseModel):
    name: str
    email: str
    company: str
    message: str


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "OPERIX API", "timestamp": utc_now_iso()}


@app.post("/api/public/contact")
def submit_contact(body: ContactInquiry):
    with db_session() as conn:
        biz = conn.execute("SELECT id FROM businesses LIMIT 1").fetchone()
        if biz:
            log_activity(
                conn,
                biz["id"],
                None,
                body.name.strip(),
                "PUBLIC_CONTACT_INQUIRY",
                "contact",
                None,
                f"Inbound contact from {body.company} ({body.email}): {body.message[:140]}",
            )
    return {
        "received": True,
        "message": "Thank you. Your inquiry has been logged in the OPERIX workspace.",
        "timestamp": utc_now_iso(),
    }


# ---------------------------------------------------------------------------
# AUTHENTICATION & RBAC
# ---------------------------------------------------------------------------
@app.post("/api/auth/login")
def login(body: LoginRequest):
    with db_session() as conn:
        row = conn.execute(
            """
            SELECT u.*, b.name AS business_name, b.industry AS business_industry
            FROM users u
            JOIN businesses b ON b.id = u.business_id
            WHERE LOWER(u.email) = ?
            """,
            (body.email.strip().lower(),),
        ).fetchone()
    if not row or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")
    if not row["is_active"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled.")

    token = create_access_token(row["id"], row["email"], row["role"], row["business_id"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": row["id"],
            "email": row["email"],
            "full_name": row["full_name"],
            "role": row["role"],
            "department": row["department"],
            "business_id": row["business_id"],
            "business_name": row["business_name"],
            "business_industry": row["business_industry"],
        },
    }


@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest):
    email_norm = body.email.strip().lower()
    now = utc_now_iso()
    with db_session() as conn:
        existing = conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email_norm,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="An account with this email already exists.")
        biz = conn.execute("SELECT id, name, industry FROM businesses LIMIT 1").fetchone()
        if not biz:
            raise HTTPException(status_code=500, detail="Workspace not initialized.")

        cur = conn.execute(
            """
            INSERT INTO users (
                business_id, email, full_name, password_hash, role, department, is_active, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
            """,
            (biz["id"], email_norm, body.full_name.strip(), hash_password(body.password), body.role, body.department.strip(), now),
        )
        uid = cur.lastrowid
        log_activity(
            conn,
            biz["id"],
            uid,
            body.full_name.strip(),
            "USER_REGISTERED",
            "user",
            uid,
            f"Registered new {body.role} account ({email_norm}).",
        )
    token = create_access_token(uid, email_norm, body.role, biz["id"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": uid,
            "email": email_norm,
            "full_name": body.full_name.strip(),
            "role": body.role,
            "department": body.department.strip(),
            "business_id": biz["id"],
            "business_name": biz["name"],
            "business_industry": biz["industry"],
        },
    }


@app.post("/api/auth/forgot-password")
def forgot_password(body: ForgotPasswordRequest):
    email_norm = body.email.strip().lower()
    reset_token = secrets.token_urlsafe(24)
    expires = (datetime.now(timezone.utc) + timedelta(minutes=30)).isoformat()
    with db_session() as conn:
        user = conn.execute("SELECT id, full_name FROM users WHERE LOWER(email) = ?", (email_norm,)).fetchone()
        if user:
            conn.execute(
                "UPDATE users SET reset_token = ?, reset_token_expires_at = ? WHERE id = ?",
                (reset_token, expires, user["id"]),
            )
            return {
                "sent": True,
                "message": "Password reset token generated. (In local mode without SMTP, use the token below to reset.)",
                "demo_reset_token": reset_token,
            }
    return {"sent": True, "message": "If an account exists for that email, a reset token has been generated."}


@app.post("/api/auth/reset-password")
def reset_password(body: ResetPasswordRequest):
    now_iso = datetime.now(timezone.utc).isoformat()
    with db_session() as conn:
        user = conn.execute(
            "SELECT id, reset_token_expires_at FROM users WHERE reset_token = ?",
            (body.token.strip(),),
        ).fetchone()
        if not user or not user["reset_token_expires_at"] or user["reset_token_expires_at"] < now_iso:
            raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")
        conn.execute(
            "UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires_at = NULL WHERE id = ?",
            (hash_password(body.new_password), user["id"]),
        )
    return {"reset": True, "message": "Password updated successfully. You can now sign in."}


@app.get("/api/auth/me")
def get_me(user: dict = Depends(get_current_user)):
    return {"user": user}


@app.patch("/api/auth/profile")
def update_profile(body: ProfileUpdateRequest, user: dict = Depends(get_current_user)):
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if updates:
        with db_session() as conn:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            conn.execute(f"UPDATE users SET {set_clause} WHERE id = ?", [*updates.values(), user["id"]])
    return get_me(get_current_user_by_id(user["id"]))


def get_current_user_by_id(user_id: int) -> dict:
    with db_session() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.business_id, u.email, u.full_name, u.role, u.department, u.is_active,
                   b.name AS business_name, b.industry AS business_industry
            FROM users u
            JOIN businesses b ON b.id = u.business_id
            WHERE u.id = ?
            """,
            (user_id,),
        ).fetchone()
    return dict(row)


@app.get("/api/users")
def list_users(user: dict = Depends(require_roles(["administrator"]))):
    with db_session() as conn:
        rows = conn.execute(
            "SELECT id, email, full_name, role, department, is_active, created_at FROM users WHERE business_id = ? ORDER BY id ASC",
            (user["business_id"],),
        ).fetchall()
    return {"items": [dict(r) for r in rows]}


# ---------------------------------------------------------------------------
# REAL-TIME SSE STREAM
# ---------------------------------------------------------------------------
@app.get("/api/events/stream")
async def event_stream():
    q = broadcaster.subscribe()

    async def generator():
        try:
            yield f"data: {{\"type\": \"connected\", \"timestamp\": \"{utc_now_iso()}\"}}\n\n"
            while True:
                try:
                    msg = await asyncio.wait_for(q.get(), timeout=20.0)
                    yield f"data: {msg}\n\n"
                except asyncio.TimeoutError:
                    yield f": keepalive {utc_now_iso()}\n\n"
        finally:
            broadcaster.unsubscribe(q)

    return StreamingResponse(generator(), media_type="text/event-stream")


# ---------------------------------------------------------------------------
# MAIN OPERATIONS DASHBOARD
# ---------------------------------------------------------------------------
@app.get("/api/dashboard/summary")
def dashboard_summary(
    category: str = Query(default="All"),
    search: str = Query(default=""),
    days: int = Query(default=14, ge=1, le=90),
    user: dict = Depends(get_current_user),
):
    bid = user["business_id"]
    today_str = date.today().isoformat()
    since_iso = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    with db_session() as conn:
        prod_where = "business_id = ?"
        prod_params: list = [bid]
        if category and category != "All":
            prod_where += " AND category = ?"
            prod_params.append(category)
        if search:
            prod_where += " AND (LOWER(name) LIKE ? OR LOWER(sku) LIKE ?)"
            like = f"%{search.lower()}%"
            prod_params.extend([like, like])

        prod_stats = conn.execute(
            f"SELECT COUNT(*) AS total_products, COALESCE(SUM(quantity * unit_price), 0) AS inventory_value FROM products WHERE {prod_where}",
            prod_params,
        ).fetchone()

        low_stock_items = conn.execute(
            f"SELECT id, name, sku, category, quantity, reorder_threshold, unit FROM products WHERE {prod_where} AND quantity < reorder_threshold ORDER BY (reorder_threshold - quantity) DESC",
            prod_params,
        ).fetchall()

        active_customers = conn.execute(
            "SELECT COUNT(*) AS cnt FROM customers WHERE business_id = ? AND status IN ('active', 'prospect', 'lead')",
            (bid,),
        ).fetchone()["cnt"]

        overdue_followups = conn.execute(
            "SELECT id, company_name, contact_name, enquiry_topic, follow_up_date, status, estimated_value FROM customers WHERE business_id = ? AND status IN ('lead', 'prospect', 'at_risk') AND follow_up_date < ? ORDER BY follow_up_date ASC",
            (bid, today_str),
        ).fetchall()

        total_employees = conn.execute(
            "SELECT COUNT(*) AS cnt FROM employees WHERE business_id = ? AND status = 'active'",
            (bid,),
        ).fetchone()["cnt"]

        present_today = conn.execute(
            "SELECT COUNT(*) AS cnt FROM attendance WHERE business_id = ? AND attendance_date = ? AND status IN ('present', 'late', 'half_day')",
            (bid, today_str),
        ).fetchone()["cnt"]

        pending_orders = conn.execute(
            "SELECT COUNT(*) AS cnt FROM orders WHERE business_id = ? AND status != 'delivered'",
            (bid,),
        ).fetchone()["cnt"]

        delayed_shipments = conn.execute(
            "SELECT COUNT(*) AS cnt FROM orders WHERE business_id = ? AND (status = 'delayed' OR (status != 'delivered' AND expected_delivery_date < ?))",
            (bid, today_str),
        ).fetchone()["cnt"]

        active_alerts = conn.execute(
            "SELECT COUNT(*) AS cnt FROM notifications WHERE business_id = ? AND is_resolved = 0",
            (bid,),
        ).fetchone()["cnt"]

        # Charts
        inv_movement = conn.execute(
            """
            SELECT SUBSTR(created_at, 1, 10) AS day,
                   SUM(CASE WHEN quantity_delta > 0 THEN quantity_delta ELSE 0 END) AS stock_in,
                   SUM(CASE WHEN quantity_delta < 0 THEN ABS(quantity_delta) ELSE 0 END) AS stock_out
            FROM inventory_transactions
            WHERE business_id = ? AND created_at >= ?
            GROUP BY SUBSTR(created_at, 1, 10)
            ORDER BY day ASC
            """,
            (bid, since_iso),
        ).fetchall()

        attendance_chart = conn.execute(
            """
            SELECT attendance_date AS day,
                   SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present,
                   SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late,
                   SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent
            FROM attendance
            WHERE business_id = ?
            GROUP BY attendance_date
            ORDER BY attendance_date ASC
            LIMIT 14
            """,
            (bid,),
        ).fetchall()

        customer_pipeline = conn.execute(
            """
            SELECT status, COUNT(*) AS count, COALESCE(SUM(estimated_value), 0) AS value
            FROM customers
            WHERE business_id = ?
            GROUP BY status
            """,
            (bid,),
        ).fetchall()

        order_status_chart = conn.execute(
            """
            SELECT status, COUNT(*) AS count
            FROM orders
            WHERE business_id = ?
            GROUP BY status
            """,
            (bid,),
        ).fetchall()

        recent_activity = conn.execute(
            "SELECT * FROM activity_logs WHERE business_id = ? ORDER BY created_at DESC, id DESC LIMIT 12",
            (bid,),
        ).fetchall()

        categories = [
            r["category"]
            for r in conn.execute(
                "SELECT DISTINCT category FROM products WHERE business_id = ? ORDER BY category",
                (bid,),
            ).fetchall()
        ]

    return {
        "last_updated": utc_now_iso(),
        "data_mode": "Live SQLite Database (with clearly tagged initial demonstration baseline)",
        "kpis": {
            "total_products": prod_stats["total_products"],
            "inventory_value": round(prod_stats["inventory_value"], 2),
            "active_customers": active_customers,
            "total_employees": total_employees,
            "present_today": present_today,
            "pending_orders": pending_orders,
            "delayed_shipments": delayed_shipments,
            "active_alerts": active_alerts,
        },
        "charts": {
            "inventory_movement": [dict(r) for r in inv_movement],
            "employee_attendance": [dict(r) for r in attendance_chart],
            "customer_pipeline": [dict(r) for r in customer_pipeline],
            "order_status": [dict(r) for r in order_status_chart],
        },
        "low_stock_alerts": [dict(r) for r in low_stock_items],
        "overdue_followups": [dict(r) for r in overdue_followups],
        "recent_activity": [dict(r) for r in recent_activity],
        "categories": categories,
    }


# ---------------------------------------------------------------------------
# AI-POWERED BUSINESS INTELLIGENCE & ANALYTICS
# ---------------------------------------------------------------------------
@app.get("/api/ai/insights")
def get_ai_insights(user: dict = Depends(get_current_user)):
    with db_session() as conn:
        return generate_ai_insights(conn, user["business_id"])


@app.get("/api/analytics")
def get_analytics(
    category: str = Query(default="All"),
    department: str = Query(default="All"),
    days: int = Query(default=30, ge=1, le=365),
    user: dict = Depends(get_current_user),
):
    bid = user["business_id"]
    since_iso = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    with db_session() as conn:
        inv_by_cat = conn.execute(
            """
            SELECT category, COUNT(*) AS sku_count, SUM(quantity) AS total_units,
                   ROUND(SUM(quantity * unit_price), 2) AS total_value
            FROM products
            WHERE business_id = ? AND (? = 'All' OR category = ?)
            GROUP BY category
            ORDER BY total_value DESC
            """,
            (bid, category, category),
        ).fetchall()

        emp_by_dept = conn.execute(
            """
            SELECT e.department,
                   COUNT(DISTINCT e.id) AS headcount,
                   SUM(CASE WHEN a.status IN ('present', 'late', 'half_day') THEN 1 ELSE 0 END) AS present_records,
                   SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_records
            FROM employees e
            LEFT JOIN attendance a ON a.employee_id = e.id
            WHERE e.business_id = ? AND (? = 'All' OR e.department = ?)
            GROUP BY e.department
            """,
            (bid, department, department),
        ).fetchall()

        crm_pipeline = conn.execute(
            """
            SELECT status, COUNT(*) AS accounts, ROUND(SUM(estimated_value), 2) AS pipeline_value
            FROM customers
            WHERE business_id = ?
            GROUP BY status
            """,
            (bid,),
        ).fetchall()

        supply_chain = conn.execute(
            """
            SELECT status, COUNT(*) AS order_count, ROUND(SUM(total_amount), 2) AS total_spend
            FROM orders
            WHERE business_id = ? AND created_at >= ?
            GROUP BY status
            """,
            (bid, since_iso),
        ).fetchall()

    return {
        "generated_at": utc_now_iso(),
        "inventory_by_category": [dict(r) for r in inv_by_cat],
        "attendance_by_department": [dict(r) for r in emp_by_dept],
        "crm_pipeline": [dict(r) for r in crm_pipeline],
        "supply_chain_spend": [dict(r) for r in supply_chain],
    }


@app.get("/api/reports/export/csv")
def export_report_csv(
    report_type: str = Query(default="inventory"),
    user: dict = Depends(get_current_user),
):
    bid = user["business_id"]
    buf = io.StringIO()
    writer = csv.writer(buf)

    with db_session() as conn:
        if report_type == "inventory":
            rows = conn.execute(
                "SELECT sku, name, category, quantity, reorder_threshold, unit_price, location, updated_at FROM products WHERE business_id = ?",
                (bid,),
            ).fetchall()
            writer.writerow(["SKU", "Product Name", "Category", "Quantity", "Reorder Threshold", "Unit Price", "Location", "Updated At"])
            for r in rows:
                writer.writerow([r["sku"], r["name"], r["category"], r["quantity"], r["reorder_threshold"], r["unit_price"], r["location"], r["updated_at"]])
        elif report_type == "customers":
            rows = conn.execute(
                "SELECT company_name, contact_name, email, phone, status, enquiry_topic, follow_up_date, estimated_value FROM customers WHERE business_id = ?",
                (bid,),
            ).fetchall()
            writer.writerow(["Company", "Contact", "Email", "Phone", "Status", "Enquiry Topic", "Follow-Up Date", "Estimated Value"])
            for r in rows:
                writer.writerow([r["company_name"], r["contact_name"], r["email"], r["phone"], r["status"], r["enquiry_topic"], r["follow_up_date"], r["estimated_value"]])
        elif report_type == "orders":
            rows = conn.execute(
                "SELECT order_number, title, status, total_amount, order_date, expected_delivery_date, carrier, tracking_code FROM orders WHERE business_id = ?",
                (bid,),
            ).fetchall()
            writer.writerow(["Order Number", "Title", "Status", "Total Amount", "Order Date", "Expected Delivery", "Carrier", "Tracking Code"])
            for r in rows:
                writer.writerow([r["order_number"], r["title"], r["status"], r["total_amount"], r["order_date"], r["expected_delivery_date"], r["carrier"], r["tracking_code"]])
        else:
            rows = conn.execute(
                "SELECT e.employee_code, e.full_name, e.department, e.designation, a.attendance_date, a.status, a.check_in, a.check_out FROM employees e LEFT JOIN attendance a ON a.employee_id = e.id WHERE e.business_id = ? ORDER BY a.attendance_date DESC",
                (bid,),
            ).fetchall()
            writer.writerow(["Employee ID", "Name", "Department", "Designation", "Date", "Status", "Check-In", "Check-Out"])
            for r in rows:
                writer.writerow([r["employee_code"], r["full_name"], r["department"], r["designation"], r["attendance_date"], r["status"], r["check_in"], r["check_out"]])

    buf.seek(0)
    filename = f"operix-{report_type}-report.csv"
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
