# Troubleshooting

* **Error saat load `preprocessor.joblib`:** Pastikan menggunakan `scikit-learn==1.6.1` di `backend/.venv`.
* **Status `Offline` di Header Frontend:** Pastikan backend aktif di `http://127.0.0.1:8000/health` dan `CORS_ORIGINS` mengizinkan `http://localhost:5173`.
* **Error `422` saat upload CSV:** Pastikan CSV memiliki header valid (format *snake_case* API maupun kolom DataCo asli) dan minimal 1 baris pesanan.
