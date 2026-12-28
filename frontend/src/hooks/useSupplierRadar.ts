import { useEffect, useState } from "react";
import { fetchHealth, fetchMetrics, fetchSampleQueue, scoreOrderApi, uploadOrdersCsvApi } from "../services/api";
import type { HealthResponse, MetricsPayload, OrderRiskScore, RiskQueueResponse } from "../types/supplier";

export function useSupplierRadar() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [queueData, setQueueData] = useState<RiskQueueResponse | null>(null);
  const [selected, setSelected] = useState<OrderRiskScore | null>(null);
  const [threshold, setThreshold] = useState(0.50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
        return fetchSampleQueue(0.50);
      })
      .then((q) => {
        setQueueData(q);
        if (q.queue.length > 0) setSelected(q.queue[0]);
      })
      .catch(() => setHealth(null));
  }, []);

  async function reloadSamples(thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await fetchSampleQueue(thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelected(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load sample orders");
    } finally {
      setLoading(false);
    }
  }

  async function simulateOrder(order: Record<string, string | number>, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const res = await scoreOrderApi(order, thr);
      setSelected(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to score shipment");
    } finally {
      setLoading(false);
    }
  }

  async function uploadCsv(file: File, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await uploadOrdersCsvApi(file, thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelected(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSV upload failed");
    } finally {
      setLoading(false);
    }
  }

  return {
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
  };
}
