import csv
import io
import json
import time
from pathlib import Path
from typing import Any

from app.inference.engine import SupplierRiskEngine


class SupplierService:
    def __init__(self, engine: SupplierRiskEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_features": self.engine.n_processed_features,
            "optimal_threshold": self.engine.default_threshold,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
        }

    def get_sample_queue(self, threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        samples = self.engine.sample_orders
        if not samples:
            raise ValueError("No sample orders available.")
        ids = [f"PO-SAMPLE-{i+1:03d}" for i in range(len(samples))]
        labels = [int(s["target"]) if "target" in s else None for s in samples]
        scored = self.engine.score_batch(samples, order_ids=ids, threshold=threshold, true_labels=labels)
        return self._summarize(scored, threshold, t0)

    def score_single(self, order_dict: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        oid = str(order_dict.get("order_id") or "PO-CUSTOM-001")
        return self.engine.score_batch([order_dict], order_ids=[oid], threshold=threshold)[0]

    def score_csv(self, csv_bytes: bytes, threshold: float | None = None, max_rows: int = 1000) -> dict[str, Any]:
        t0 = time.perf_counter()
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV must contain a header row.")

        records: list[dict[str, Any]] = []
        ids: list[str] = []
        labels: list[int | None] = []

        for idx, row in enumerate(reader, start=1):
            oid = str(row.get("order_id") or row.get("Order Id") or f"PO-CSV-{idx:04d}").strip()
            rec = dict(row)
            lbl = None
            raw_lbl = rec.get("target", rec.get("Late_delivery_risk"))
            if raw_lbl not in (None, ""):
                try:
                    lbl = int(float(raw_lbl))
                except ValueError:
                    lbl = None
            records.append(rec)
            ids.append(oid)
            labels.append(lbl)
            if len(records) >= max_rows:
                break

        if not records:
            raise ValueError("CSV contains no valid shipment rows.")

        scored = self.engine.score_batch(records, order_ids=ids, threshold=threshold, true_labels=labels)
        return self._summarize(scored, threshold, t0)

    def _summarize(self, scored: list[dict[str, Any]], threshold: float | None, t0: float) -> dict[str, Any]:
        thr = self.engine.default_threshold if threshold is None else float(threshold)
        scored.sort(key=lambda x: (x["late_probability"], x["value_at_risk"]), reverse=True)
        flagged = [x for x in scored if x["decision"] == "late_delivery_risk"]
        critical = [x for x in scored if x["risk_band"] == "CRITICAL_DELAY"]
        avg_p = sum(x["late_probability"] for x in scored) / max(len(scored), 1)
        return {
            "total_orders": len(scored),
            "flagged_orders": len(flagged),
            "critical_orders": len(critical),
            "total_order_value": round(sum(x["order_value"] for x in scored), 2),
            "total_value_at_risk": round(sum(x["value_at_risk"] for x in scored), 2),
            "avg_late_prob": round(avg_p, 6),
            "threshold": round(thr, 4),
            "queue": scored[:200],
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 3),
        }
