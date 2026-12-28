# Backend — SupplierRisk Score (FastAPI + ONNX Runtime CPU)

Backend modular berbasis **FastAPI** untuk menjalankan inferensi risiko keterlambatan pengiriman *pre-shipment* menggunakan `models/supplier_risk_score.onnx` (`CPUExecutionProvider`) dan `models/preprocessor.joblib`.

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `SupplierRiskEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Pemetaan fleksibel atribut API & DataCo asli, `ColumnTransformer` (`68` fitur), inferensi ONNX CPU + softmax, *4-tier Risk Banding*, dan perhitungan *SLA Value at Risk*.
* `app/services/supplier_service.py`: Parsing CSV pengiriman (hingga 1.000 baris), penilaian 6 pesanan sampel, dan pembacaan metrik laporan.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/supplier.py`: `GET /api/v1/samples`, `POST /api/v1/score`, dan `POST /api/v1/batch-csv`.
* `app/schemas/supplier.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`mlp_pytorch`), jumlah fitur (`68`), dan threshold validasi (`0.31`). |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` (`test_metrics`, `leakage_audit`, `onnx_validation`, dll.). |
| `GET` | `/api/v1/samples` | Menilai 6 pesanan sampel dari `models/sample_orders.json` dengan parameter `?threshold=`. |
| `POST` | `/api/v1/score` | Menilai 1 pengiriman (termasuk *Carrier Mitigation Simulator*) + *Risk Band* + *SLA Value at Risk*. |
| `POST` | `/api/v1/batch-csv` | Upload multipart `.csv` (maks. 5 MB, 1.000 baris) untuk menghasilkan antrean mitigasi logistik terurut. |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 12.27s` (Python 3.11.9, Windows).
