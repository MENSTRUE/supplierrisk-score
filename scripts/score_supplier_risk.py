import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import SupplierRiskEngine  # noqa: E402
from app.services.supplier_service import SupplierService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 79 — SupplierRisk Score Pre-Shipment CLI (ONNX CPU)")
    parser.add_argument("--csv", dest="csv_in", help="Optional orders CSV (if omitted, scores built-in sample orders)")
    parser.add_argument("--out", dest="csv_out", help="Optional output CSV path for risk mitigation queue")
    parser.add_argument("--threshold", type=float, default=0.50, help="Late delivery risk threshold (default: 0.50)")
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    args = parser.parse_args()

    engine = SupplierRiskEngine(models_dir=ROOT / "models", default_threshold=args.threshold)
    engine.load()
    service = SupplierService(engine=engine, reports_dir=ROOT / "reports")

    if args.csv_in:
        res = service.score_csv(Path(args.csv_in).read_bytes(), threshold=args.threshold)
    else:
        res = service.get_sample_queue(threshold=args.threshold)

    if args.csv_out and res["queue"]:
        cols = ["order_id", "risk_band", "late_probability", "shipping_mode", "market", "order_value", "value_at_risk", "mitigation_action"]
        with Path(args.csv_out).open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=cols)
            writer.writeheader()
            for item in res["queue"]:
                writer.writerow({k: item[k] for k in cols})

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Orders Scored    : {res['total_orders']} ({res['latency_ms']} ms)")
        print(f"Flagged At-Risk  : {res['flagged_orders']} (Critical: {res['critical_orders']})")
        print(f"Value at Risk    : ${res['total_value_at_risk']:,.2f} / ${res['total_order_value']:,.2f}")


if __name__ == "__main__":
    main()
