# backend/AGENTS.md

* Pertahankan `scikit-learn==1.6.1` agar kompatibel dengan `models/preprocessor.joblib`.
* Pastikan output logit dari `supplier_risk_score.onnx` dikonversi dengan softmax yang stabil secara numerik.
* Jalankan `python -m pytest -v` sebelum commit.
