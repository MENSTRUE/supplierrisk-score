# Deployment Guide & Readiness Checklist

* **Configuration:** Copy `.env.example` to `.env` to set `HOST`, `PORT`, `CORS_ORIGINS`, `RISK_THRESHOLD=0.31`, and `VITE_API_BASE_URL`.
* **Production Readiness (Planned):** Add HTTPS reverse proxy, API/SSO authentication, TMS/ERP connectors, and post-delivery outcome logging.
