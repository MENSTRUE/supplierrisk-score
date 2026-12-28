# Models Registry — Day 79 SupplierRisk Score

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day79_supplierrisk_score.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `supplier_risk_score.onnx` | Champion `mlp_pytorch` (`IR=10`, `Opset=17`, input `order_features` `[batch, 68]`) | **Aktif (ONNX Runtime CPU)** |
| `preprocessor.joblib` | `ColumnTransformer` (`StandardScaler` + `OneHotEncoder`, train-only) & `optimal_threshold = 0.31` | **Aktif (Preprocessing)** |
| `sample_orders.json` | 6 pesanan sampel dari held-out test untuk demo Risk Radar | **Aktif (Demo Samples)** |
| `model_metadata.json` | Metadata champion, kolom leakage yang dibuang, metrik test, dan validasi ONNX | **Aktif (Metadata)** |
| `mlp_pytorch.pt` | State dict PyTorch `SupplierMLP` | Arsip eksperimen |
| `rf_classifier.joblib` | Checkpoint pembanding Random Forest | Arsip eksperimen |
| `gb_classifier.joblib` | Checkpoint pembanding Gradient Boosting | Arsip eksperimen |
| `logreg_balanced.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`24/24` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/score_supplier_risk.py`.
