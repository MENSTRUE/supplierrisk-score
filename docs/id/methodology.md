# Metodologi & Zero-Leakage Pre-Shipment Pipeline

1. **Penghapusan Post-Shipment Target Leakage:** Membuang total `Days for shipping (real)`, `Delivery Status`, `shipping date (DateOrders)`, dan `Order Status`.
2. **Ekstraksi 14 Fitur Pre-Shipment:** 7 fitur numerik (termasuk `order_month`, `order_dow`) dan 7 fitur kategorikal (`Category Name` dibatasi Top-15 + `Other`).
3. **Strict Chronological Split (70/15/15):** Pengurutan ketat menurut `order date (DateOrders)` (`train: 126.363`, `val: 27.077`, `test: 27.079`).
4. **Train-Only ColumnTransformer:** `StandardScaler` + `OneHotEncoder(handle_unknown="ignore")` di-`fit` eksklusif pada `train` → `68` fitur terproses.
