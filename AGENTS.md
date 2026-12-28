# AGENTS.md — Engineering Rules for AI Coding Agents (Day 79: SupplierRisk Score)

## 1. Project Context & Source-of-Truth Priority
Proyek ini adalah **Day 79/100 — SupplierRisk Score** (Pre-Shipment Delivery & Supplier Risk Engine, ONNX CPU).
Urutan prioritas *source-of-truth*:
1. Artefak aktual hasil eksekusi (`models/model_metadata.json`, `reports/test_metrics.json`, `reports/leakage_audit.json`, `reports/onnx_validation.json`, `reports/artifact_manifest.json`).
2. Kode sumber aktual (`backend/app/`, `frontend/src/`, `scripts/`, `notebooks/day79_supplierrisk_score.ipynb`).
3. Dokumentasi (`README.md`, `docs/id/`, `docs/en/`).

## 2. Filesystem Invariants (Fixed Standard)
* **DILARANG** menghapus atau mengganti nama folder utama: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
* **DILARANG** membuat folder `datasets/` atau meng-commit dataset mentah ke Git.
* **DILARANG** memasukkan kembali 4 kolom *post-shipment target leakage* (`Days for shipping (real)`, `Delivery Status`, `shipping date (DateOrders)`, `Order Status`) ke dalam pipeline training maupun inferensi.

## 3. Scientific Integrity & Prohibited Actions
* Selalu jelaskan secara transparan *trade-off* antara threshold F1-optimal validasi (`0.31`) dan threshold operasional (`0.50+`) akibat *base rate* keterlambatan `55%`.
* Jangan mengarang metrik atau mengklaim fitur berjalan sebelum `python -m pytest -v` dan `npm run build` lulus.
* Jangan melakukan *retraining* jika `models/supplier_risk_score.onnx` dan `models/preprocessor.joblib` sudah lolos verifikasi SHA-256.

## 4. Coding, Testing & Security Standards
* **Backend (`backend/`):** Python 3.11, FastAPI, Pydantic v2, `scikit-learn==1.6.1`, `pandas`, `onnxruntime` CPU. Wajib lulus `python -m pytest -v`.
* **Frontend (`frontend/`):** React 18, TypeScript strict, Vite, Tailwind CSS. Wajib lulus `npm run build`.
* **Security:** Validasi ekstensi `.csv`, batas 5 MB, batas 1.000 baris per permintaan batch, dan jangan menyimpan data pengiriman ke disk.

## 5. Documentation Synchronization & Git Hygiene
* Sinkronkan `README.md`, README komponen, `docs/id/`, dan `docs/en/` secara setara setiap kali ada perubahan.
* Gunakan *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
