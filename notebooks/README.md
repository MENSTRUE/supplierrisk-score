# Notebooks — Day 79 SupplierRisk Score

* **`day79_supplierrisk_score.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Alur Eksekusi:**
  1. Audit 5 file CSV di direktori input (termasuk `DataCoSupplyChainDataset.csv`, `ecommerce_shipping_delivery_risk.csv`, dan `supply_chain_leadtime_defect.csv`).
  2. Penghapusan 4 kolom *post-shipment leakage*, pemilihan 14 fitur *pre-shipment*, dan *strict chronological split* 70/15/15 berdasarkan `order date (DateOrders)` (`180.519` pesanan).
  3. `ColumnTransformer` train-only (`68` fitur) & perbandingan 5 model/baseline pada `val`, penguncian champion `mlp_pytorch` (`Val ROC-AUC = 0.7292`).
  4. Evaluasi held-out test (`n=27.079`, ROC-AUC `0.7418`, PR-AUC `0.8150`, F1 `0.7110`), ekspor ONNX CPU (`0.0238 ms`, `5.96e-8`), dan pembuatan `day79_supplierrisk_score_artifacts.zip`.
