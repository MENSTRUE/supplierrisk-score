# Model Card — SupplierRisk Score (`mlp_pytorch` ONNX)

* **Intended Use:** Membantu tim *procurement* & *supply chain* memprioritaskan pengiriman berisiko terlambat sebelum barang diberangkatkan agar dapat menyiapkan mitigasi *carrier* atau *buffer* stok.
* **Out-of-Scope Use:** Pembatalan pesanan pelanggan otomatis atau penalti kontrak pemasok tanpa bukti pengiriman aktual.
* **Arsitektur:** PyTorch `SupplierMLP` (`68 → 64 → 32 → 2`, `BatchNorm1d`, `SiLU`, `Dropout(0.20)`), diekspor ke `models/supplier_risk_score.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 27.079`):** ROC-AUC `0.7418` (95% CI `0.7358–0.7478`), PR-AUC `0.8150`, F1 `0.7110` pada threshold `0.31`.
