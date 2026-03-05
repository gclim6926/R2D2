import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.training import ValidationRunRequest

router = APIRouter(prefix="/api/validation", tags=["validation"])

RESULTS_FILE = os.path.join(DATA_DIR, "validation_results.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


@router.post("/run")
async def run_validation(data: ValidationRunRequest):
    results = _load_json(RESULTS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    result = {
        "id": str(uuid.uuid4()),
        "model_id": data.model_id,
        "robot_id": data.robot_id,
        "scenario": data.scenario,
        "num_episodes": data.num_episodes,
        "task_configs": data.task_configs,
        "status": "running",
        "task_success_rate": 0.0,
        "avg_trajectory_error": 0.0,
        "episodes": [],
        "created_at": now,
    }
    results.append(result)
    _save_json(RESULTS_FILE, results)
    return result


@router.get("/results")
async def list_results(model_id: str = Query(None)):
    results = _load_json(RESULTS_FILE)
    if model_id:
        results = [r for r in results if r["model_id"] == model_id]
    return results


@router.get("/results/{result_id}")
async def get_result(result_id: str):
    results = _load_json(RESULTS_FILE)
    result = next((r for r in results if r["id"] == result_id), None)
    if not result:
        raise HTTPException(status_code=404, detail="Validation result not found")
    return result
