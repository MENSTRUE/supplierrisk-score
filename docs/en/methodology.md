# Methodology & Zero-Leakage Pre-Shipment Pipeline

1. **Post-Shipment Leakage Removal:** Strictly drops `Days for shipping (real)`, `Delivery Status`, `shipping date (DateOrders)`, and `Order Status`.
2. **14 Pre-Shipment Features:** 7 numeric (including `order_month`, `order_dow`) and 7 categorical (`Category Name` capped to top-15 + `Other`).
3. **Strict Chronological Split (70/15/15):** Ordered by `order date (DateOrders)` (`train: 126,363`, `val: 27,077`, `test: 27,079`).
4. **Train-Only ColumnTransformer:** `StandardScaler` + `OneHotEncoder(handle_unknown="ignore")` fit exclusively on `train` → `68` processed features.
