# Scripts — Local CLI Utilities

* **`score_supplier_risk.py`**: Utilitas CLI untuk menilai CSV pesanan *pre-shipment* (atau sampel bawaan) dan mengekspor antrean mitigasi *carrier* terurut menggunakan ONNX CPU.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_supplier_risk.py --threshold 0.50
python scripts/score_supplier_risk.py --csv shipments.csv --out mitigation_queue.csv --json
```
