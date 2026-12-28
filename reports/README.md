# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day79_supplierrisk_score.ipynb`:
* `experiment_config.json`: Seed, hyperparameter, daftar 4 kolom leakage yang dibuang, dan URL sumber hulu dataset.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 5 file CSV input.
* `dataset_audit.json` & `split_summary.csv`: Jumlah pesanan dan tingkat keterlambatan per split kronologis.
* `leakage_audit.json`: Bukti penghapusan 4 kolom *post-shipment* dan rentang tanggal kronologis tanpa overlap.
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 5 model/baseline dan penguncian champion `mlp_pytorch`.
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi held-out test (`n = 27.079`), 95% CI ROC-AUC, metrik per kelas, dan 25 kesalahan teratas.
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 5.96e-8`, `median_ms_cpu = 0.0238 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 24 artefak.
