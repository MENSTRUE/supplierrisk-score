# Troubleshooting

* **Joblib version mismatch:** Ensure `scikit-learn==1.6.1` is installed in `backend/.venv`.
* **Header shows `Offline`:** Verify FastAPI is running on `http://127.0.0.1:8000/health` and CORS allows `http://localhost:5173`.
* **HTTP 422 on CSV upload:** Ensure the CSV includes valid order columns (API snake_case or original DataCo column names) and at least 1 order row.
