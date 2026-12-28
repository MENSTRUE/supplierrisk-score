# Panduan Deployment & Readiness Checklist

* **Konfigurasi (`.env.example`):** `HOST`, `PORT`, `CORS_ORIGINS`, `MODELS_DIR`, `REPORTS_DIR`, `RISK_THRESHOLD=0.31`, `VITE_API_BASE_URL`.
* **Deployment Lokal:** `uvicorn app.main:app --host 0.0.0.0 --port 8000` (backend) dan `npm run build` → `frontend/dist/` (frontend).
* **Readiness Checklist Produksi (Belum Diimplementasikan):** Tambahkan HTTPS reverse proxy, autentikasi API/SSO, konektor TMS/ERP, dan pencatatan keterlambatan aktual.
