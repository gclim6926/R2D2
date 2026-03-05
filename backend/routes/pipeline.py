from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.pipeline import GapAnalyzeRequest, PipelineCreate, PipelineUpdate

router = APIRouter(tags=["pipeline & gap"])

PIPELINES_FILE = os.path.join(DATA_DIR, "pipelines.json")
PIPELINE_RUNS_FILE = os.path.join(DATA_DIR, "pipeline_runs.json")
GAP_REPORTS_FILE = os.path.join(DATA_DIR, "gap_reports.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# ==================== Pipeline Orchestrator ====================

@router.get("/api/pipelines")
async def list_pipelines():
    return _load_json(PIPELINES_FILE)


@router.post("/api/pipelines")
async def create_pipeline(data: PipelineCreate):
    pipelines = _load_json(PIPELINES_FILE)
    now = datetime.now(timezone.utc).isoformat()
    pipeline = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "name": data.name,
        "steps": [s.model_dump() for s in data.steps],
        "auto_trigger": data.auto_trigger,
        "description": data.description,
        "status": "draft",
        "created_at": now,
        "updated_at": now,
    }
    pipelines.append(pipeline)
    _save_json(PIPELINES_FILE, pipelines)
    return pipeline


@router.get("/api/pipelines/{pipeline_id}")
async def get_pipeline(pipeline_id: str):
    pipelines = _load_json(PIPELINES_FILE)
    pipeline = next((p for p in pipelines if p["id"] == pipeline_id), None)
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    return pipeline


@router.put("/api/pipelines/{pipeline_id}")
async def update_pipeline(pipeline_id: str, data: PipelineUpdate):
    pipelines = _load_json(PIPELINES_FILE)
    pipeline = next((p for p in pipelines if p["id"] == pipeline_id), None)
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    update_data = data.model_dump(exclude_none=True)
    if "steps" in update_data:
        update_data["steps"] = [s.model_dump() if hasattr(s, 'model_dump') else s for s in update_data["steps"]]
    pipeline.update(update_data)
    pipeline["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_json(PIPELINES_FILE, pipelines)
    return pipeline


@router.delete("/api/pipelines/{pipeline_id}")
async def delete_pipeline(pipeline_id: str):
    pipelines = _load_json(PIPELINES_FILE)
    pipelines = [p for p in pipelines if p["id"] != pipeline_id]
    _save_json(PIPELINES_FILE, pipelines)
    return {"message": "Pipeline deleted"}


@router.post("/api/pipelines/{pipeline_id}/run")
async def run_pipeline(pipeline_id: str):
    pipelines = _load_json(PIPELINES_FILE)
    pipeline = next((p for p in pipelines if p["id"] == pipeline_id), None)
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    runs = _load_json(PIPELINE_RUNS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    step_statuses = {}
    for step in pipeline["steps"]:
        step_statuses[step["id"]] = {"status": "pending", "started_at": None, "completed_at": None}
    run = {
        "id": str(uuid.uuid4()),
        "pipeline_id": pipeline_id,
        "status": "running",
        "step_statuses": step_statuses,
        "started_at": now,
        "completed_at": None,
    }
    runs.append(run)
    _save_json(PIPELINE_RUNS_FILE, runs)
    return run


@router.get("/api/pipelines/{pipeline_id}/runs")
async def list_runs(pipeline_id: str):
    runs = _load_json(PIPELINE_RUNS_FILE)
    return [r for r in runs if r["pipeline_id"] == pipeline_id]


@router.get("/api/pipelines/{pipeline_id}/runs/{run_id}")
async def get_run(pipeline_id: str, run_id: str):
    runs = _load_json(PIPELINE_RUNS_FILE)
    run = next((r for r in runs if r["id"] == run_id and r["pipeline_id"] == pipeline_id), None)
    if not run:
        raise HTTPException(status_code=404, detail="Pipeline run not found")
    return run


# ==================== Sim-to-Real Gap Analyzer ====================

@router.post("/api/gap/analyze")
async def analyze_gap(data: GapAnalyzeRequest):
    reports = _load_json(GAP_REPORTS_FILE)
    now = datetime.now(timezone.utc).isoformat()

    sim_success = data.sim_results.get("task_success_rate", 0.0)
    real_success = data.real_results.get("task_success_rate", 0.0)
    gap = abs(sim_success - real_success)
    transfer = (real_success / sim_success * 100) if sim_success > 0 else 0.0

    report = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "model_id": data.model_id,
        "sim_task_success_rate": sim_success,
        "real_task_success_rate": real_success,
        "gap_score": round(gap, 4),
        "transfer_score": round(transfer, 2),
        "trajectory_gap": data.sim_results.get("trajectory_error", 0.0) - data.real_results.get("trajectory_error", 0.0),
        "force_torque_gap": 0.0,
        "details": {
            "sim_results": data.sim_results,
            "real_results": data.real_results,
        },
        "recommendations": _generate_recommendations(gap, transfer),
        "description": data.description,
        "created_at": now,
    }
    reports.append(report)
    _save_json(GAP_REPORTS_FILE, reports)
    return report


@router.get("/api/gap/reports")
async def list_gap_reports(robot_id: str = Query(None)):
    reports = _load_json(GAP_REPORTS_FILE)
    if robot_id:
        reports = [r for r in reports if r["robot_id"] == robot_id]
    return reports


@router.get("/api/gap/reports/{report_id}")
async def get_gap_report(report_id: str):
    reports = _load_json(GAP_REPORTS_FILE)
    report = next((r for r in reports if r["id"] == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Gap report not found")
    return report


@router.get("/api/gap/transfer-score/{model_id}")
async def get_transfer_score(model_id: str):
    reports = _load_json(GAP_REPORTS_FILE)
    model_reports = [r for r in reports if r["model_id"] == model_id]
    if not model_reports:
        return {"model_id": model_id, "transfer_score": None, "message": "No gap analysis found"}
    latest = max(model_reports, key=lambda r: r["created_at"])
    return {
        "model_id": model_id,
        "transfer_score": latest["transfer_score"],
        "gap_score": latest["gap_score"],
        "report_id": latest["id"],
    }


def _generate_recommendations(gap: float, transfer: float) -> list[str]:
    recs = []
    if gap > 0.3:
        recs.append("Sim-to-Real Gap이 큽니다. Domain Randomization 범위를 확대하세요.")
    if transfer < 50:
        recs.append("Transfer Score가 낮습니다. 실환경 데이터를 추가 수집하여 Fine-tuning을 고려하세요.")
    if gap > 0.1:
        recs.append("물리 파라미터(마찰, 질량) 보정을 확인하세요.")
    if not recs:
        recs.append("Sim-to-Real 전이 성능이 양호합니다.")
    return recs
