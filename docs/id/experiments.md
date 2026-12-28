# Desain Eksperimen & Pemilihan Champion

Lima model/baseline dibandingkan pada split **Validation (`n = 27.077`)** dengan penguncian **ROC-AUC tertinggi** (tie-breaker: `pr_auc`):

| Model | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`mlp_pytorch`** | **0.7292** | **0.8030** | **0.7032** | **0.5503** | 0.9738 | **0.31** |
| `rf_classifier` | 0.7277 | 0.8029 | 0.7024 | 0.5414 | 0.9997 | 0.27 |
| `gb_classifier` | 0.7262 | 0.8025 | 0.7029 | 0.5477 | 0.9808 | 0.33 |
| `logreg_balanced` | 0.7239 | 0.8004 | 0.7022 | 0.5419 | 0.9971 | 0.25 |
| `baseline_majority` | 0.5000 | 0.5411 | 0.7022 | 0.5411 | 1.0000 | 0.50 |

**Alasan Pemilihan:** `mlp_pytorch` meraih ROC-AUC (`0.7292`), PR-AUC (`0.8030`), dan F1 (`0.7032`) tertinggi pada validasi, dengan ekspor ONNX CPU berparitas `5.96e-8` dan latensi `0.0238 ms`.
