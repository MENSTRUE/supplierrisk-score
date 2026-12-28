# Frontend — SupplierRisk Score Pre-Shipment Radar (React 18 + TypeScript + Tailwind CSS)

Antarmuka **Supply Chain Pre-Shipment Delivery Risk Radar & Carrier Mitigation Desk** (tema *Sky/Cyan + Slate*) yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Fitur Utama
* **LogisticsHeader (`src/components/LogisticsHeader.tsx`):** Status live `ONNX · mlp_pytorch`, badge `Pre-Shipment · Zero Post-Ship Leakage`, `ROC-AUC 0.7418`, `PR-AUC 0.8150`, dan `0.0238 ms` CPU.
* **Pre-Shipment Delivery Risk Queue (`src/pages/HomePage.tsx`):** Tabel antrean pengiriman terurut menurut probabilitas terlambat & *SLA Value at Risk*, slider *Risk Threshold* (`20%–85%`, default `50%`), tombol **Sample Orders**, **Upload Orders CSV**, dan **Export Mitigation CSV**.
* **ShipmentRiskCard (`src/components/ShipmentRiskCard.tsx`):** Ringkasan *Shipment Value* vs *SLA Value at Risk*, sinyal logistik *pre-shipment*, serta **Live Carrier & Transit Mitigation Simulator**.

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih dalam `3.41s`.
