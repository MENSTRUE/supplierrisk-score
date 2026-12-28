export interface LogisticsSignal {
  label: string;
  value: string;
  severity: "high" | "medium" | "low";
}

export interface OrderRiskScore {
  order_id: string;
  late_probability: number;
  decision: "late_delivery_risk" | "on_time_delivery";
  risk_band: "CRITICAL_DELAY" | "HIGH_RISK" | "WATCHLIST" | "LOW_RISK";
  mitigation_action: string;
  order_value: number;
  value_at_risk: number;
  shipping_mode: string;
  market: string;
  scheduled_days: number;
  threshold: number;
  signals: LogisticsSignal[];
  normalized_order: Record<string, string | number>;
  true_label?: number | null;
  latency_ms: number;
}

export interface RiskQueueResponse {
  total_orders: number;
  flagged_orders: number;
  critical_orders: number;
  total_order_value: number;
  total_value_at_risk: number;
  avg_late_prob: number;
  threshold: number;
  queue: OrderRiskScore[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_features: number;
  optimal_threshold: number;
}

export interface MetricsPayload {
  test_metrics?: {
    test_metrics?: { roc_auc?: number; pr_auc?: number; f1?: number };
  };
  onnx_validation?: {
    median_ms_cpu?: number;
  };
}
