# Day 79 — SupplierRisk Score: Pre-Shipment Delivery & Supplier Risk Engine (ONNX CPU)

> **100 Days of Projects (Day 79/100)** · **Repository:** `https://github.com/MENSTRUE/supplierrisk-score`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-0284c7)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**SupplierRisk Score** adalah mesin penilaian probabilitas risiko keterlambatan pengiriman **sebelum barang dikirim (pre-shipment delivery risk scoring)** dan antrean mitigasi *carrier* berbasis **ONNX Runtime CPU** (`0.0238 ms` median per pesanan), dilengkapi **FastAPI Backend**, **Supply Chain Pre-Shipment Delivery Risk Radar (React/TypeScript)**, **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Keterlambatan pengiriman dari pemasok/gudang mengganggu SLA pelanggan dan jadwal produksi. Tim *procurement* & *supply chain* perlu mendeteksi risiko keterlambatan **sebelum** barang diberangkatkan agar dapat mengganti *carrier*, menyesuaikan jadwal pengiriman, atau menambah *buffer* stok.
* **Champion Model:** `mlp_pytorch` (`SupplierMLP` 68→64→32→2, `BatchNorm1d`, `SiLU`, `Dropout(0.20)`) — dipilih murni pada split **Validation** (`ROC-AUC = 0.7292`, `PR-AUC = 0.8030`, `F1 = 0.7032` pada `optimal_threshold = 0.31`), mengungguli Random Forest (`0.7277`), Gradient Boosting (`0.7262`), Logistic Regression (`0.7239`), dan Majority Baseline (`0.5000`).
* **Held-Out Test (`n = 27.079` pesanan kronologis):** **ROC-AUC = `0.7418`** (95% Bootstrap CI `0.7358 – 0.7478`), **PR-AUC = `0.8150`**, **F1 (`late_delivery_risk`) = `0.7110`** (Recall `96.69%`, Precision `56.23%` pada threshold validasi `0.31`).
* **Zero-Leakage Audit Kritis:** Empat kolom *post-shipment target leakage* (`Days for shipping (real)`, `Delivery Status`, `shipping date (DateOrders)`, `Order Status`) dibuang total sebelum pemrosesan; pembagian berbasis tanggal pesanan (`order date (DateOrders)`) secara kronologis ketat 70/15/15 (`train: 126.363` | `val: 27.077` | `test: 27.079`), dan `ColumnTransformer` (`68` fitur terproses) di-`fit` eksklusif pada split `train`.
* **ONNX CPU Parity:** `models/supplier_risk_score.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 5.96e-8` (`passed: true`), median latensi CPU **`0.0238 ms`**.

![SupplierRisk Score ? Supply Chain Pre-Shipment Risk Radar](assets/screenshots/Screenshot%202026-12-29%20063515.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): menampilkan status `ONNX ? mlp_pytorch`, badge `Pre-Shipment ? Zero Post-Ship Leakage`, antrean risiko pengiriman dengan `SLA Value at Risk`, slider `Risk Threshold`, serta `Live Carrier & Transit Mitigation Simulator`.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Pada rantai pasok global dengan tingkat keterlambatan historis sekitar `55%` (seperti DataCo Supply Chain), banyak model publik memasukkan kolom pasca-pengiriman seperti `Days for shipping (real)` atau `Delivery Status` sehingga akurasi tampak mendekati 100% di notebook tetapi gagal total saat dipakai sebelum pengiriman. **SupplierRisk Score** secara ketat hanya memakai 14 fitur *pre-shipment* (saat pesanan dibuat) agar keputusan mitigasi *carrier* dan SLA benar-benar operasional.

### Target Users & Use Cases
1. **Supply Chain / Logistics Planner:** Memantau *Pre-Shipment Delivery Risk Queue*, mengatur **Risk Threshold Slider (`20%–85%`, default operasional `50%`)**, memantau *SLA Value at Risk*, menjalankan **Live Carrier & Transit Mitigation Simulator** (`Shipping Mode`, `Scheduled Days`, `Market`), dan mengekspor antrean mitigasi CSV.
2. **Developer / Procurement Engineer:** Mengintegrasikan endpoint REST `/api/v1/score`, `/api/v1/batch-csv`, atau CLI `scripts/score_supplier_risk.py` ke sistem TMS/ERP tanpa GPU.
3. **Researcher / Reviewer:** Mengaudit penghapusan 4 kolom *post-shipment leakage*, *strict chronological split*, transparansi *trade-off* threshold validasi (`0.31`) vs threshold operasional (`0.50`), serta paritas ONNX CPU (`5.96e-8`).

### Objectives, Scope & Non-Goals
* **In-Scope:** Prediksi probabilitas risiko keterlambatan *pre-shipment* dari 14 atribut pesanan & logistik (`68` fitur pasca-`ColumnTransformer`), *4-tier Risk Banding* (`CRITICAL_DELAY / HIGH_RISK / WATCHLIST / LOW_RISK`), estimasi *SLA Value at Risk*, simulasi *carrier what-if*, dan *batch CSV scoring* hingga 1.000 pengiriman.
* **Non-Goals:** Bukan sistem pelacakan GPS/resi *real-time* pasca-pengiriman, tidak memesan *carrier* secara otomatis, dan tidak menyimpan data pesanan ke database.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Deteksi keterlambatan reaktif setelah barang telat; eksperimen di Kaggle membandingkan 5 model/baseline (`baseline_majority`, `logreg_balanced`, `rf_classifier`, `gb_classifier`, `mlp_pytorch`) secara ketat *pre-shipment* tanpa kolom bocor. |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`Test ROC-AUC 0.7418`, `PR-AUC 0.8150`, `F1 0.7110`), ONNX CPU tervalidasi (`0.0238 ms`), Backend FastAPI (`5/5 pytest passed`), Supply Chain Risk Radar Frontend (`npm run build` sukses + live UI teruji), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Kalibrasi probabilitas (*Temperature Scaling / Platt*), penambahan fitur historis *on-time performance* per pemasok/rute, integrasi webhook TMS, dan deployment container Docker. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU (`samples`, `score`, `batch-csv`), dukungan fleksibel nama kolom API & DataCo asli, `GET /health`, `GET /api/v1/metrics`, UI Sky/Cyan+Slate Risk Radar (Queue + SLA Value at Risk + Risk Threshold Slider + Carrier Mitigation Simulator + Export CSV), `pytest` (5/5), `vite build`, CLI `scripts/score_supplier_risk.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Kalibrasi pada data logistik domestik Indonesia, *load testing* puluhan ribu pesanan simultan, dan deployment cloud publik.
* 📋 **Direncanakan:** Autentikasi API, pencatatan hasil pengiriman aktual (*post-delivery feedback loop*), dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[Pre-Shipment Order & Logistics CSV] --> B[React + TS Supply Chain Risk Radar :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[ColumnTransformer: StandardScaler + OneHotEncoder -> 68 Features]
  D --> E[ONNX Runtime CPU: supplier_risk_score.onnx]
  E --> F[Late Delivery Risk Prob + SLA Value at Risk + Mitigation Queue]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit (Sumber Hulu Asli)

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diperoleh ulang langsung dari penyedia resminya:

| File Input | Peran | Sumber Hulu Asli | Lisensi | Volume |
| :--- | :--- | :--- | :--- | ---: |
| `DataCoSupplyChainDataset.csv` | **Korpus Utama** (Training / Validation / Test) | [Mendeley Data: DataCo Smart Supply Chain (v5)](https://data.mendeley.com/datasets/8gx2fvg2k6/5) · [Mirror Kaggle](https://www.kaggle.com/datasets/shashwatwork/dataco-smart-supply-chain-for-big-data-analysis) | **CC BY 4.0** | 180.519 pesanan |
| `ecommerce_shipping_delivery_risk.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [Kaggle: E-Commerce Shipping Data](https://www.kaggle.com/datasets/prachi13/customer-analytics) | Kaggle Public | 10.999 pengiriman |
| `supply_chain_leadtime_defect.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [GitHub: Supply Chain Data](https://raw.githubusercontent.com/AshaoluV/Supply-Chain-Project/main/supply_chain_data.csv) | Open Public | 100 profil supplier |

*Catatan: File tambahan bawaan bundel DataCo (`DescriptionDataCoSupplyChain.csv` 52 baris dan `tokenized_access_logs.csv` 469.977 baris) juga tercatat pada `reports/auxiliary_sources_audit.json` dan tidak digunakan dalam training.*

### Penghapusan Post-Shipment Leakage & Strict Chronological Split (70/15/15)
* **Kolom Leakage yang Dibuang:** `Days for shipping (real)`, `Delivery Status`, `shipping date (DateOrders)`, dan `Order Status`.
* **14 Fitur Pre-Shipment Asli (`68` fitur pasca-`ColumnTransformer`):**
  * Numerik (7): `Days for shipment (scheduled)`, `Order Item Quantity`, `Order Item Discount Rate`, `Order Item Product Price`, `Sales`, `order_month`, `order_dow`.
  * Kategorikal (7): `Type`, `Shipping Mode`, `Market`, `Order Region`, `Customer Segment`, `Department Name`, `Category Name` (Top-15 + `Other`).
* **Strict Chronological Split berdasarkan `order date (DateOrders)` (`180.519` pesanan):**
  * `train`: **126.363** pesanan (`69.427` terlambat, `54.94%`)
  * `val`: **27.077** pesanan (`14.652` terlambat, `54.11%`)
  * `test`: **27.079** pesanan (`14.898` terlambat, `55.02%`)
  * **`verified_chronological`: `true`** (`train_max_date <= val_min_date <= test_min_date` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Tingkat keterlambatan pengiriman (%) berdasarkan Shipping Mode (kiri) dan Market destinasi (kanan).*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan 5 Model & Baseline pada Validation Split (`n = 27.077` pesanan)
`ColumnTransformer` (`StandardScaler` + `OneHotEncoder(handle_unknown="ignore")`) di-`fit` **hanya pada split `train`**. Champion dikunci murni pada **Validation ROC-AUC tertinggi** (tie-breaker: `pr_auc`).

| Model | Trainable | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`mlp_pytorch`** | Ya | **0.7292** | **0.8030** | **0.7032** | **0.5503** | 0.9738 | **0.31** | **Champion (Locked on Val)** |
| `rf_classifier` | Ya | 0.7277 | 0.8029 | 0.7024 | 0.5414 | 0.9997 | 0.27 | Pembanding Tree |
| `gb_classifier` | Ya | 0.7262 | 0.8025 | 0.7029 | 0.5477 | 0.9808 | 0.33 | Pembanding Boosting |
| `logreg_balanced` | Ya | 0.7239 | 0.8004 | 0.7022 | 0.5419 | 0.9971 | 0.25 | Pembanding Linear |
| `baseline_majority` | Tidak | 0.5000 | 0.5411 | 0.7022 | 0.5411 | 1.0000 | 0.50 | Baseline Mayoritas |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` selama 16 epoch (kiri) dan perbandingan Validation ROC-AUC lintas 5 model/baseline khusus fitur pre-shipment (kanan).*

### Hasil Final Held-Out Test (`n = 27.079` pesanan, `thr = 0.31`, dievaluasi satu kali)
* **ROC-AUC:** **`0.7418`** (95% Bootstrap CI: `0.7358 – 0.7478`) — generalisasi meningkat dibanding validasi (`0.7292`).
* **PR-AUC:** **`0.8150`** | **F1 (`late_delivery_risk`):** **`0.7110`**
* **Per-Kelas (`reports/test_per_class_metrics.csv` pada `thr = 0.31`):**
  * `on_time_delivery` (`n = 12.181`): Precision `0.6621`, Recall `0.0793`, F1 `0.1416`
  * `late_delivery_risk` (`n = 14.898`): Precision `0.5623`, Recall `0.9669`, F1 `0.7110`
* **Catatan Audit Threshold (Transparansi Ilmiah):** Karena *base rate* keterlambatan di DataCo tinggi (`55%`), optimasi F1 memilih threshold agresif `0.31` sehingga *recall* keterlambatan sangat tinggi (`96.69%`) sementara *recall* tepat waktu rendah (`7.93%`). Probabilitas ONNX dan ROC-AUC (`0.7418`) tetap valid untuk pemeringkatan risiko; oleh karena itu aplikasi Risk Radar & CLI menyediakan **Risk Threshold Slider (`20%–85%`, default operasional `50%`)** dan **4-Tier Risk Banding** agar tim logistik dapat mengatur sensitivitas peringatan sesuai kapasitas mitigasi.

![Held-Out Test Confusion Matrix and Risk Drivers](assets/plots/03_test_evaluation.png)
*Confusion matrix held-out test pada threshold validasi `0.31` (kiri) dan Top-10 faktor pendorong risiko keterlambatan pre-shipment (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`24/24` artefak terverifikasi 100%**).

* **Model ONNX:** `models/supplier_risk_score.onnx` (`IR=10`, `Opset=17`, input `order_features` `float32[batch, 68]`, output `logits` → softmax di runtime).
* **Preprocessor & Metadata:** `models/preprocessor.joblib` (`ColumnTransformer`, memerlukan `scikit-learn==1.6.1`), `models/sample_orders.json` (6 pesanan sampel dari held-out test), `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 5.9605e-8` (`passed: true`), median latensi CPU **`0.0238 ms`**.

---

## 8. Struktur Repository Aktual

```text
supplierrisk-score/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day79_supplierrisk_score.ipynb
├── models/
│   ├── README.md
│   ├── supplier_risk_score.onnx
│   ├── preprocessor.joblib
│   ├── mlp_pytorch.pt
│   ├── gb_classifier.joblib
│   ├── rf_classifier.joblib
│   ├── logreg_balanced.joblib
│   ├── sample_orders.json
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── score_supplier_risk.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/supplierrisk-score.git
cd supplierrisk-score

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Skor Risiko Pengiriman via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_supplier_risk.py --threshold 0.50
python scripts/score_supplier_risk.py --csv shipments.csv --out mitigation_queue.csv --threshold 0.50
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Domain Rantai Pasok DataCo (2015–2018):** Model dilatih pada dataset publik DataCo Global (`180.519` pesanan). Pola keterlambatan spesifik *carrier* (seperti tingginya tingkat terlambat pada *First Class* di DataCo) mencerminkan dataset historis tersebut dan perlu pelatihan ulang untuk jaringan logistik baru.
* **Trade-off Threshold:** Threshold F1-optimal validasi (`0.31`) bersifat sangat sensitif karena *base rate* terlambat mencapai `55%`; gunakan slider threshold operasional (`50%–75%`) atau *Risk Banding* untuk mencegah *alert fatigue*.
* **Prototipe Penelitian & Privasi:** Prototipe siap demo lokal (belum ada autentikasi API atau database). CSV pengiriman diproses 100% di memori CPU lokal dan tidak disimpan ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Dataset hulu DataCo Smart Supply Chain berlisensi **CC BY 4.0**.
