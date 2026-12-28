import { AlertCircle, Download, RotateCcw, Upload } from "lucide-react";
import { LogisticsHeader } from "../components/LogisticsHeader";
import { ShipmentRiskCard } from "../components/ShipmentRiskCard";
import { useSupplierRadar } from "../hooks/useSupplierRadar";

const BAND_BADGE: Record<string, string> = {
  CRITICAL_DELAY: "bg-rose-100 text-rose-700",
  HIGH_RISK: "bg-amber-100 text-amber-800",
  WATCHLIST: "bg-sky-100 text-sky-700",
  LOW_RISK: "bg-emerald-100 text-emerald-700",
};

export function HomePage() {
  const {
    health,
    metrics,
    queueData,
    selected,
    setSelected,
    threshold,
    setThreshold,
    loading,
    error,
    reloadSamples,
    simulateOrder,
    uploadCsv,
  } = useSupplierRadar();

  function exportQueueCsv() {
    if (!queueData) return;
    const header = "order_id,risk_band,late_probability,shipping_mode,market,order_value,value_at_risk,mitigation_action";
    const rows = queueData.queue.map(
      (r) => `"${r.order_id}",${r.risk_band},${r.late_probability},"${r.shipping_mode}","${r.market}",${r.order_value},${r.value_at_risk},"${r.mitigation_action}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "supplier_risk_mitigation_day79.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <LogisticsHeader health={health} metrics={metrics} />

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* KPI & Controls Strip */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span className="text-slate-400">Shipments: </span>
              <strong className="font-mono text-slate-900">{queueData?.total_orders ?? 0}</strong>
            </div>
            <div>
              <span className="text-slate-400">Flagged At-Risk: </span>
              <strong className="font-mono text-rose-600">{queueData?.flagged_orders ?? 0}</strong>
            </div>
            <div>
              <span className="text-slate-400">SLA Value at Risk: </span>
              <strong className="font-mono text-sky-700">
                ${(queueData?.total_value_at_risk ?? 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span className="text-slate-500">Risk Threshold:</span>
              <input
                type="range"
                min={0.20}
                max={0.85}
                step={0.05}
                value={threshold}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setThreshold(next);
                  reloadSamples(next);
                }}
                className="w-24 accent-sky-600"
              />
              <span className="w-10 font-mono font-bold text-sky-700">{(threshold * 100).toFixed(0)}%</span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => reloadSamples(threshold)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sample Orders
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-sky-700">
              <Upload className="h-3.5 w-3.5" /> Upload Orders CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCsv(f, threshold);
                }}
              />
            </label>

            <button
              type="button"
              disabled={!queueData}
              onClick={exportQueueCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Export Mitigation CSV
            </button>
          </div>
        </section>

        {/* Split-Pane Pre-Shipment Risk Radar */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Pre-Shipment Delivery Risk Queue
              </span>
              <span className="font-mono text-[11px] text-slate-400">{queueData?.latency_ms ?? 0} ms</span>
            </div>
            <div className="max-h-[560px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-slate-100 bg-slate-50 text-[11px] text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Order ID</th>
                    <th className="px-4 py-2.5 text-right">Late Prob</th>
                    <th className="px-4 py-2.5">Shipping Mode</th>
                    <th className="px-4 py-2.5">Market</th>
                    <th className="px-4 py-2.5 text-right">Value at Risk</th>
                    <th className="px-4 py-2.5">Risk Band</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {queueData?.queue.map((item) => {
                    const active = selected?.order_id === item.order_id;
                    return (
                      <tr
                        key={item.order_id}
                        onClick={() => setSelected(item)}
                        className={`cursor-pointer transition ${active ? "bg-sky-50/70" : "hover:bg-slate-50"}`}
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900">{item.order_id}</td>
                        <td className={`px-4 py-3 text-right font-bold ${item.decision === "late_delivery_risk" ? "text-rose-600" : "text-emerald-600"}`}>
                          {(item.late_probability * 100).toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-slate-600">{item.shipping_mode}</td>
                        <td className="px-4 py-3 text-slate-600">{item.market}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          ${item.value_at_risk.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${BAND_BADGE[item.risk_band]}`}>
                            {item.risk_band}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ShipmentRiskCard order={selected} threshold={threshold} loading={loading} onSimulate={simulateOrder} />
          </div>
        </section>
      </main>
    </div>
  );
}
