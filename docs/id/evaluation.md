# Evaluasi Held-Out Test & Error Analysis

* **Test Set:** `27.079` pesanan kronologis (`12.181` tepat waktu / `14.898` berisiko terlambat, `55.02%`).
* **Metrik Agregat:** ROC-AUC `0.7418` (95% CI `0.7358–0.7478`), PR-AUC `0.8150`, F1 `0.7110`.
* **Per-Kelas (`thr = 0.31`):** `on_time_delivery` (Precision `66.21%`, Recall `7.93%`, F1 `14.16%`) dan `late_delivery_risk` (Precision `56.23%`, Recall `96.69%`, F1 `71.10%`).
* **ONNX CPU Parity:** `max_abs_diff = 5.96e-8`, median latensi **`0.0238 ms`**.
* **Implikasi Operasional:** Untuk mencegah *alert fatigue* pada *base rate* tinggi (`55%`), gunakan slider threshold operasional (`50%–75%`) dan *4-tier Risk Banding* di aplikasi.
