from fastapi import APIRouter, File, Form, HTTPException, Query, Request, UploadFile
from app.schemas.supplier import OrderRiskScore, RiskQueueResponse, ScoreRequest

router = APIRouter(prefix="/api/v1", tags=["supplier-risk"])


@router.get("/samples", response_model=RiskQueueResponse)
def get_sample_queue(
    request: Request,
    threshold: float | None = Query(default=None, ge=0.15, le=0.90),
):
    try:
        return request.app.state.service.get_sample_queue(threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/score", response_model=OrderRiskScore)
def score_single_order(payload: ScoreRequest, request: Request):
    try:
        return request.app.state.service.score_single(
            order_dict=payload.order.model_dump(),
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/batch-csv", response_model=RiskQueueResponse)
async def batch_score_csv(
    request: Request,
    file: UploadFile = File(...),
    threshold: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV exceeds 5 MB limit.")
    try:
        return request.app.state.service.score_csv(raw, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
