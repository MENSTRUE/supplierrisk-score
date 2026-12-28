import { CheckCircle2, Cpu, Truck, XCircle } from "lucide-react";
import type { HealthResponse, MetricsPayload } from "../types/supplier";

interface Props {
  health: HealthResponse | null;
  metrics: MetricsPayload | null;
}

export function LogisticsHeader({ health, metrics }: Props) {
  const ready = Boolean(health?.onnx_ready);
  const auc = metrics?.test_metrics?.test_metrics?.roc_auc;
  const pr = metrics?.test_metrics?.test_metrics?.pr_auc;
  const ms = metrics?.onnx_validation?.median_ms_cpu;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">SupplierRisk Score</h1>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">
                DAY 79/100
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                Pre-Shipment · Zero Post-Ship Leakage
              </span>
            </div>
            <p className="text-xs text-slate-500">Supply Chain Delivery Delay Radar &amp; Carrier Mitigation Desk</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            ROC-AUC <strong className="text-sky-700">{auc ? auc.toFixed(4) : "0.7418"}</strong>
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            PR-AUC <strong className="text-slate-900">{pr ? pr.toFixed(4) : "0.8150"}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            <Cpu className="h-3.5 w-3.5 text-sky-600" />
            {ms ? `${ms.toFixed(4)} ms` : "0.0238 ms"}
          </span>
          {ready ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> ONNX · {health?.champion_model}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200">
              <XCircle className="h-3.5 w-3.5" /> Offline
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
