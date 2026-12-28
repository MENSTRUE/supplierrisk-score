from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_features"] == 68


def test_metrics_and_sample_queue():
    with TestClient(app) as client:
        m = client.get("/api/v1/metrics")
        assert m.status_code == 200
        assert "test_metrics" in m.json()

        s = client.get("/api/v1/samples?threshold=0.50")
        assert s.status_code == 200
        data = s.json()
        assert data["total_orders"] == 6
        assert data["queue"][0]["late_probability"] >= data["queue"][-1]["late_probability"]


def test_first_class_higher_risk_than_standard():
    with TestClient(app) as client:
        r_first = client.post(
            "/api/v1/score",
            json={
                "order": {
                    "order_id": "PO-FIRST-01",
                    "scheduled_days": 1,
                    "shipping_mode": "First Class",
                    "market": "Pacific Asia",
                    "sales": 500,
                },
                "threshold": 0.50,
            },
        )
        r_std = client.post(
            "/api/v1/score",
            json={
                "order": {
                    "order_id": "PO-STD-01",
                    "scheduled_days": 4,
                    "shipping_mode": "Standard Class",
                    "market": "Pacific Asia",
                    "sales": 500,
                },
                "threshold": 0.50,
            },
        )
        assert r_first.status_code == 200 and r_std.status_code == 200
        assert r_first.json()["late_probability"] > r_std.json()["late_probability"]


def test_threshold_control():
    with TestClient(app) as client:
        low = client.get("/api/v1/samples?threshold=0.20").json()
        high = client.get("/api/v1/samples?threshold=0.88").json()
        assert low["flagged_orders"] >= high["flagged_orders"]


def test_batch_csv_scoring():
    csv_body = (
        "order_id,scheduled_days,quantity,discount_rate,product_price,sales,order_month,order_dow,payment_type,shipping_mode,market,order_region,customer_segment,department_name,category_name\n"
        "PO-STD,4,1,0.05,200,200,11,2,DEBIT,Standard Class,Europe,Western Europe,Consumer,Fan Shop,Sporting Goods\n"
        "PO-URG,1,2,0.02,350,700,12,4,TRANSFER,First Class,Pacific Asia,Southeast Asia,Corporate,Fan Shop,Sporting Goods\n"
    )
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/batch-csv",
            files={"file": ("shipments.csv", csv_body.encode("utf-8"), "text/csv")},
            data={"threshold": "0.50"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_orders"] == 2
        assert data["queue"][0]["order_id"] == "PO-URG"
