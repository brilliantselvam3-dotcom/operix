from typing import Literal, Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=6, max_length=128)
    role: Literal["administrator", "manager", "staff"] = "staff"
    department: str = "Operations"


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=128)


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    department: Optional[str] = None


class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    sku: str = Field(min_length=2, max_length=60)
    category: str = Field(min_length=2, max_length=80)
    quantity: int = Field(ge=0)
    unit_price: float = Field(ge=0)
    reorder_threshold: int = Field(ge=0)
    unit: str = "units"
    location: str = "Main Warehouse"
    supplier_id: Optional[int] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    category: Optional[str] = None
    unit_price: Optional[float] = Field(default=None, ge=0)
    reorder_threshold: Optional[int] = Field(default=None, ge=0)
    unit: Optional[str] = None
    location: Optional[str] = None
    supplier_id: Optional[int] = None


class StockOperationRequest(BaseModel):
    transaction_type: Literal["stock_in", "stock_out", "adjustment"]
    quantity: int = Field(description="Positive integer for stock_in/stock_out; target quantity or delta for adjustment")
    reason: str = Field(min_length=2, max_length=250)


class CustomerCreate(BaseModel):
    company_name: str = Field(min_length=2, max_length=150)
    contact_name: str = Field(min_length=2, max_length=120)
    email: str
    phone: str
    status: Literal["lead", "prospect", "active", "at_risk", "inactive"] = "lead"
    enquiry_topic: str = Field(min_length=2, max_length=250)
    follow_up_date: str
    estimated_value: float = Field(default=0.0, ge=0)
    notes: str = ""


class CustomerUpdate(BaseModel):
    company_name: Optional[str] = None
    contact_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[Literal["lead", "prospect", "active", "at_risk", "inactive"]] = None
    enquiry_topic: Optional[str] = None
    follow_up_date: Optional[str] = None
    estimated_value: Optional[float] = Field(default=None, ge=0)
    notes: Optional[str] = None


class InteractionCreate(BaseModel):
    interaction_type: Literal["call", "email", "meeting", "enquiry", "follow_up"]
    summary: str = Field(min_length=2, max_length=400)
    outcome: str = ""


class EmployeeCreate(BaseModel):
    employee_code: str = Field(min_length=2, max_length=40)
    full_name: str = Field(min_length=2, max_length=120)
    email: str
    department: str
    designation: str
    status: Literal["active", "on_leave", "inactive"] = "active"


class AttendanceActionRequest(BaseModel):
    employee_id: int
    attendance_date: Optional[str] = None
    action: Literal["check_in", "check_out", "correct"]
    status: Optional[Literal["present", "absent", "late", "half_day"]] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    notes: str = ""


class SupplierCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    contact_name: str
    email: str
    phone: str
    country: str = "USA"
    lead_time_days: int = Field(default=7, ge=1)
    rating: float = Field(default=4.5, ge=1.0, le=5.0)
    status: Literal["active", "preferred", "under_review"] = "active"


class OrderCreate(BaseModel):
    supplier_id: Optional[int] = None
    order_number: str = Field(min_length=2, max_length=60)
    title: str = Field(min_length=2, max_length=150)
    items_summary: str
    total_amount: float = Field(ge=0)
    expected_delivery_date: str
    carrier: str = "Operix Freight"
    tracking_code: Optional[str] = None
    notes: str = ""


class OrderStatusUpdate(BaseModel):
    status: Literal["placed", "processing", "dispatched", "in_transit", "delivered", "delayed"]
    notes: Optional[str] = None
    expected_delivery_date: Optional[str] = None
