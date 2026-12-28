# Limitations & Claim Boundaries

1. **DataCo Historical Domain:** Carrier/shipping-mode delay patterns are specific to the 2015–2018 DataCo dataset and require retraining for new logistics networks.
2. **Validation Threshold Sensitivity:** F1-optimal threshold (`0.31`) maximizes late-delivery recall (`96.69%`) under a 55% base rate at the expense of on-time recall (`7.93%`); tune the operational threshold slider accordingly.
3. **Batch Scale:** Capped at 1,000 rows per CSV request (`5 MB`) in this local prototype.
4. **Scikit-Learn Pinning:** `models/preprocessor.joblib` requires `scikit-learn==1.6.1`.
