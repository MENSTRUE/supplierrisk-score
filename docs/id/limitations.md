# Limitasi & Batasan Klaim

1. **Domain DataCo Global:** Pola *Shipping Mode* tertentu (mis. *First Class* berisiko tinggi pada DataCo) spesifik pada dataset sumber dan memerlukan pelatihan ulang untuk jaringan logistik baru.
2. **Sensitivitas Threshold Validasi:** Threshold `0.31` memaksimalkan F1 pada *base rate* `55%` namun menghasilkan *recall* kelas tepat waktu rendah (`7.93%`); sesuaikan threshold operasional di UI/CLI.
3. **Kapasitas Batch Lokal:** Dibatasi 1.000 pesanan per permintaan CSV (`5 MB`) demi responsivitas lokal.
4. **Versi Scikit-Learn:** `models/preprocessor.joblib` mensyaratkan `scikit-learn==1.6.1`.
