import json
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort
import pandas as pd


def classify_supplier_risk(prob: float, threshold: float) -> tuple[str, str]:
    if prob >= max(0.75, threshold + 0.25):
        return "CRITICAL_DELAY", "P1 · Switch to Backup Carrier / Expedite Dispatch"
    if prob >= max(0.55, threshold + 0.12):
        return "HIGH_RISK", "P2 · Add Buffer Safety Stock + Alert Warehouse"
    if prob >= threshold:
        return "WATCHLIST", "P3 · Pre-Alert Consignee & Monitor Carrier SLA"
    return "LOW_RISK", "Standard Dispatch Schedule"


class SupplierRiskEngine:
    def __init__(self, models_dir: Path, default_threshold: float = 0.31) -> None:
        self.models_dir = models_dir
        self.default_threshold = default_threshold
        self.ready = False
        self.champion_model = "mlp_pytorch"
        self.input_name = "order_features"
        self.feature_cols: list[str] = []
        self.n_processed_features = 68
        self.preprocessor = None
        self.sample_orders: list[dict[str, Any]] = []
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        prep_path = self.models_dir / "preprocessor.joblib"
        onnx_path = self.models_dir / "supplier_risk_score.onnx"
        meta_path = self.models_dir / "model_metadata.json"
        samples_path = self.models_dir / "sample_orders.json"

        bundle = joblib.load(prep_path)
        self.preprocessor = bundle["preprocessor"]
        self.feature_cols = list(bundle["feature_cols"])
        if "optimal_threshold" in bundle:
            self.default_threshold = float(bundle["optimal_threshold"])

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "mlp_pytorch"))
            self.n_processed_features = int(meta.get("n_processed_features", 68))

        if samples_path.exists():
            self.sample_orders = json.loads(samples_path.read_text(encoding="utf-8"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.ready = True

    def _to_dataco_row(self, rec: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any]]:
        def _num(raw_key: str, alt_key: str, default: float) -> float:
            val = rec.get(raw_key, rec.get(alt_key, default))
            try:
                return float(val) if val not in (None, "") else float(default)
            except (TypeError, ValueError):
                return float(default)

        def _txt(raw_key: str, alt_key: str, default: str) -> str:
            val = rec.get(raw_key, rec.get(alt_key, default))
            s = str(val).strip() if val not in (None, "") else default
            return s or default

        sched = _num("Days for shipment (scheduled)", "scheduled_days", 4.0)
        qty = _num("Order Item Quantity", "quantity", 1.0)
        disc = _num("Order Item Discount Rate", "discount_rate", 0.05)
        price = _num("Order Item Product Price", "product_price", 200.0)
        sales = _num("Sales", "sales", round(price * qty, 2))
        month = int(max(1, min(12, round(_num("order_month", "order_month", 11.0)))))
        dow = int(max(0, min(6, round(_num("order_dow", "order_dow", 2.0)))))

        pay_type = _txt("Type", "payment_type", "DEBIT")
        ship_mode = _txt("Shipping Mode", "shipping_mode", "Standard Class")
        market = _txt("Market", "market", "Pacific Asia")
        region = _txt("Order Region", "order_region", "Southeast Asia")
        segment = _txt("Customer Segment", "customer_segment", "Consumer")
        dept = _txt("Department Name", "department_name", "Fan Shop")
        cat = _txt("Category Name", "category_name", "Other")

        dataco_row = {
            "Days for shipment (scheduled)": sched,
            "Order Item Quantity": qty,
            "Order Item Discount Rate": disc,
            "Order Item Product Price": price,
            "Sales": sales,
            "order_month": month,
            "order_dow": dow,
            "Type": pay_type,
            "Shipping Mode": ship_mode,
            "Market": market,
            "Order Region": region,
            "Customer Segment": segment,
            "Department Name": dept,
            "Category Name": cat,
        }
        api_row = {
            "scheduled_days": sched,
            "quantity": qty,
            "discount_rate": disc,
            "product_price": price,
            "sales": sales,
            "order_month": month,
            "order_dow": dow,
            "payment_type": pay_type,
            "shipping_mode": ship_mode,
            "market": market,
            "order_region": region,
            "customer_segment": segment,
            "department_name": dept,
            "category_name": cat,
        }
        return dataco_row, api_row

    def score_batch(
        self,
        records: list[dict[str, Any]],
        order_ids: list[str],
        threshold: float | None = None,
        true_labels: list[int | None] | None = None,
    ) -> list[dict[str, Any]]:
        assert self.ready and self.session is not None and self.preprocessor is not None
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)

        dataco_rows = []
        api_rows = []
        for r in records:
            dr, ar = self._to_dataco_row(r)
            dataco_rows.append(dr)
            api_rows.append(ar)

        df_in = pd.DataFrame(dataco_rows)[self.feature_cols]
        X_proc = self.preprocessor.transform(df_in).astype(np.float32)

        outs = self.session.run(None, {self.input_name: X_proc})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)[:, 1]
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = (e / e.sum(axis=1, keepdims=True))[:, 1]

        batch_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        per_ms = round(batch_ms / max(len(records), 1), 3)

        results: list[dict[str, Any]] = []
        for i, ar in enumerate(api_rows):
            prob = float(probs[i])
            band, action = classify_supplier_risk(prob, thr)
            decision = "late_delivery_risk" if prob >= thr else "on_time_delivery"
            sales_val = max(0.0, float(ar["sales"]))
            var_val = round(sales_val * prob, 2)

            ship_mode = str(ar["shipping_mode"])
            sched_days = float(ar["scheduled_days"])
            signals = [
                {
                    "label": "Shipping Mode SLA",
                    "value": ship_mode,
                    "severity": "high" if ship_mode in ("First Class", "Second Class") else "low",
                },
                {
                    "label": "Scheduled Transit",
                    "value": f"{int(sched_days)} days",
                    "severity": "high" if sched_days <= 2 else "medium" if sched_days <= 3 else "low",
                },
                {
                    "label": "Destination Market",
                    "value": f"{ar['market']} · {ar['order_region']}",
                    "severity": "medium",
                },
                {
                    "label": "Payment & Segment",
                    "value": f"{ar['payment_type']} · {ar['customer_segment']}",
                    "severity": "low",
                },
            ]

            results.append({
                "order_id": order_ids[i],
                "late_probability": round(prob, 6),
                "decision": decision,
                "risk_band": band,
                "mitigation_action": action,
                "order_value": round(sales_val, 2),
                "value_at_risk": var_val,
                "shipping_mode": ship_mode,
                "market": str(ar["market"]),
                "scheduled_days": sched_days,
                "threshold": round(thr, 4),
                "signals": signals,
                "normalized_order": ar,
                "true_label": true_labels[i] if true_labels else None,
                "latency_ms": per_ms,
            })
        return results
