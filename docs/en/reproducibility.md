# Reproducibility, Backup & Disaster Recovery

* **Reproducibility:** Global `SEED = 42` in `notebooks/day79_supplierrisk_score.ipynb` with SHA-256 verification via `reports/artifact_manifest.json` (`24/24` verified).
* **Fast Recovery (No Retraining):** Clone the repo, create a Python 3.11 venv in `backend/`, install `requirements.txt`, and run `uvicorn` + `npm run dev`.
* **Full Rebuild:** Re-download DataCo Smart Supply Chain from Mendeley Data in `dataset_provenance.md` and re-run the Kaggle notebook.
