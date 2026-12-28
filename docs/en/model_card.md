# Model Card — SupplierRisk Score (`mlp_pytorch` ONNX)

* **Intended Use:** Assist procurement and supply chain teams in prioritizing late-delivery mitigation prior to shipment dispatch.
* **Out-of-Scope Use:** Automated order cancellations or supplier contract penalties without actual delivery proof.
* **Architecture:** PyTorch `SupplierMLP` (`68 → 64 → 32 → 2`, `BatchNorm1d`, `SiLU`, `Dropout(0.20)`), exported to `models/supplier_risk_score.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 27,079`):** ROC-AUC `0.7418` (95% CI `0.7358–0.7478`), PR-AUC `0.8150`, F1 `0.7110` at threshold `0.31`.
