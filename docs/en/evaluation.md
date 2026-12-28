# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `27,079` chronological orders (`12,181` on-time / `14,898` late risk, `55.02%`).
* **Metrics:** ROC-AUC `0.7418` (95% CI `0.7358–0.7478`), PR-AUC `0.8150`, F1 `0.7110`.
* **Per-Class (`thr = 0.31`):** `on_time_delivery` (F1 `0.1416`, Recall `7.93%`) and `late_delivery_risk` (Precision `56.23%`, Recall `96.69%`, F1 `71.10%`).
* **ONNX CPU Parity:** `max_abs_diff = 5.96e-8`, median CPU latency **`0.0238 ms`**.
* **Operational Note:** Use the UI/CLI Risk Threshold Slider (`50%–75%`) and 4-tier Risk Banding to manage alert volume under the 55% base rate.
