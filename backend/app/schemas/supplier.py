from typing import Literal, Optional
from pydantic import BaseModel, Field


class OrderProfile(BaseModel):
    order_id: Optional[str] = Field(default="PO-SHIP-001", max_length=64)
    scheduled_days: float = Field(default=4.0, ge=0.0, le=30.0)
    quantity: float = Field(default=2.0, ge=1.0, le=1000.0)
    discount_rate: float = Field(default=0.05, ge=0.0, le=1.0)
    product_price: float = Field(default=200.0, ge=0.0)
    sales: float = Field(default=400.0, ge=0.0)
    order_month: int = Field(default=11, ge=1, le=12)
    order_dow: int = Field(default=2, ge=0, le=6)
    payment_type: str = Field(default="DEBIT")
    shipping_mode: str = Field(default="Standard Class")
    market: str = Field(default="Pacific Asia")
    order_region: str = Field(default="Southeast Asia")
    customer_segment: str = Field(default="Consumer")
    department_name: str = Field(default="Fan Shop")
    category_name: str = Field(default="Sporting Goods")


class ScoreRequest(BaseModel):
    order: OrderProfile
    threshold: Optional[float] = Field(default=None, ge=0.15, le=0.90)


class LogisticsSignal(BaseModel):
    label: str
    value: str
    severity: Literal["high", "medium", "low"]


class OrderRiskScore(BaseModel):
    order_id: str
    late_probability: float
    decision: Literal["late_delivery_risk", "on_time_delivery"]
    risk_band: Literal["CRITICAL_DELAY", "HIGH_RISK", "WATCHLIST", "LOW_RISK"]
    mitigation_action: str
    order_value: float
    value_at_risk: float
    shipping_mode: str
    market: str
    scheduled_days: float
    threshold: float
    signals: list[LogisticsSignal]
    normalized_order: dict[str, object]
    true_label: Optional[int] = None
    latency_ms: float


class RiskQueueResponse(BaseModel):
    total_orders: int
    flagged_orders: int
    critical_orders: int
    total_order_value: float
    total_value_at_risk: float
    avg_late_prob: float
    threshold: float
    queue: list[OrderRiskScore]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_features: int
    optimal_threshold: float
