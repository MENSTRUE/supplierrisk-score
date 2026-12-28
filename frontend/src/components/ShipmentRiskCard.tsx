import { useEffect, useState } from "react";
import { RefreshCw, ShieldAlert, Sliders } from "lucide-react";
import type { OrderRiskScore } from "../types/supplier";

interface Props {
  order: OrderRiskScore | null;
  threshold: number;
  loading: boolean;
  onSimulate: (payload: Record<string, string | number>, threshold: number) => void;
}

const BAND_STYLE: Record<string, string> = {
  CRITICAL_DELAY: "bg-rose-100 text-rose-700",
  HIGH_RISK: "bg-amber-100 text-amber-800",
  WATCHLIST: "bg-sky-100 text-sky-700",
  LOW_RISK: "bg-emerald-100 text-emerald-700",
};

export function ShipmentRiskCard({ order, threshold, loading, onSimulate }: Props) {
  const [shipMode, setShipMode] = useState("Standard Class");
  const [schedDays, setSchedDays] = useState(4);
  const [market, setMarket] = useState("Pacific Asia");
  const [sales, setSales] = useState(350);

  useEffect(() => {
    if (order) {
      setShipMode(String(order.normalized_order.shipping_mode ?? "Standard Class"));
      setSchedDays(Math.round(Number(order.normalized_order.scheduled_days ?? 4)));
      setMarket(String(order.normalized_order.market ?? "Pacific Asia"));
      setSales(Math.round(Number(order.normalized_order.sales ?? 350)));
    }
  }, [order?.order_id]);

  if (!order) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-400">
        Select a shipment from the Pre-Shipment Risk Queue to inspect carrier SLA signals &amp; mitigation options.
      </div>
    );
  }

  function runWhatIf() {
    if (!order) return;
    const payload: Record<string, string | number> = {
      ...order.normalized_order,
      order_id: order.order_id,
      shipping_mode: shipMode,
      scheduled_days: schedDays,
      market,
      sales,
    };
    onSimulate(payload, threshold);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900">{order.order_id}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${BAND_STYLE[order.risk_band]}`}>
              {order.risk_band}
            </span>
          </div>
          <div className="mt-1 text-xs font-medium text-sky-700">{order.mitigation_action}</div>
        </div>
        <div className="text-right font-mono">
          <div className={`text-2xl font-extrabold ${order.decision === "late_delivery_risk" ? "text-rose-600" : "text-emerald-600"}`}>
            {(order.late_probability * 100).toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400">Late Risk · {order.latency_ms} ms</div>
        </div>
      </div>

      {/* Financial Exposure Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Shipment Value</div>
          <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
            ${order.order_value.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-500">SLA Value at Risk</div>
          <div className="mt-0.5 font-mono text-base font-bold text-rose-700">
            ${order.value_at_risk.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Pre-Shipment Signals */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <ShieldAlert className="h-3.5 w-3.5 text-sky-600" /> Pre-Shipment Logistics Signals
        </div>
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 px-3 text-xs">
          {order.signals.map((s) => (
            <div key={s.label} className="flex items-center justify-between py-2">
              <span className="font-medium text-slate-700">{s.label}</span>
              <span
                className={`font-mono font-semibold ${
                  s.severity === "high" ? "text-rose-600" : s.severity === "medium" ? "text-amber-700" : "text-slate-600"
                }`}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Carrier & Transit What-If Simulator */}
      <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-900">
          <Sliders className="h-3.5 w-3.5" /> Live Carrier &amp; Transit Mitigation Simulator
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Shipping Mode</span>
            <select
              value={shipMode}
              onChange={(e) => setShipMode(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            >
              <option value="First Class">First Class</option>
              <option value="Second Class">Second Class</option>
              <option value="Same Day">Same Day</option>
              <option value="Standard Class">Standard Class</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Scheduled Days</span>
            <input
              type="number"
              min={0}
              max={14}
              value={schedDays}
              onChange={(e) => setSchedDays(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Destination Market</span>
            <select
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            >
              <option value="Pacific Asia">Pacific Asia</option>
              <option value="Europe">Europe</option>
              <option value="LATAM">LATAM</option>
              <option value="USCA">USCA</option>
              <option value="Africa">Africa</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Order Value ($)</span>
            <input
              type="number"
              step={50}
              value={sales}
              onChange={(e) => setSales(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={runWhatIf}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-Score Pre-Shipment Risk (ONNX CPU)
        </button>
      </div>
    </div>
  );
}
