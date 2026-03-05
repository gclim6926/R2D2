import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.training import ExperimentCreate, ExperimentUpdate

router = APIRouter(prefix="/api/training", tags=["training"])

EXPERIMENTS_FILE = os.path.join(DATA_DIR, "training_experiments.json")
MODELS_FILE = os.path.join(DATA_DIR, "training_models.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# --- Experiments ---

@router.get("/experiments")
async def list_experiments(robot_id: str = Query(None)):
    experiments = _load_json(EXPERIMENTS_FILE)
    if robot_id:
        experiments = [e for e in experiments if e["robot_id"] == robot_id]
    return experiments


@router.post("/experiments")
async def create_experiment(data: ExperimentCreate):
    experiments = _load_json(EXPERIMENTS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    experiment = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "name": data.name,
        "model_type": data.model_type,
        "dataset_ids": data.dataset_ids,
        "hyperparameters": data.hyperparameters,
        "gpu_type": data.gpu_type,
        "description": data.description,
        "status": "created",
        "metrics": {},
        "best_checkpoint": None,
        "epoch": 0,
        "total_epochs": data.hyperparameters.get("epochs", 100),
        "created_at": now,
        "updated_at": now,
    }
    experiments.append(experiment)
    _save_json(EXPERIMENTS_FILE, experiments)
    return experiment


@router.get("/experiments/{exp_id}")
async def get_experiment(exp_id: str):
    experiments = _load_json(EXPERIMENTS_FILE)
    exp = next((e for e in experiments if e["id"] == exp_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return exp


@router.put("/experiments/{exp_id}")
async def update_experiment(exp_id: str, data: ExperimentUpdate):
    experiments = _load_json(EXPERIMENTS_FILE)
    exp = next((e for e in experiments if e["id"] == exp_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    update_data = data.model_dump(exclude_none=True)
    exp.update(update_data)
    exp["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_json(EXPERIMENTS_FILE, experiments)
    return exp


@router.delete("/experiments/{exp_id}")
async def delete_experiment(exp_id: str):
    experiments = _load_json(EXPERIMENTS_FILE)
    experiments = [e for e in experiments if e["id"] != exp_id]
    _save_json(EXPERIMENTS_FILE, experiments)
    return {"message": "Experiment deleted"}


@router.post("/experiments/{exp_id}/start")
async def start_training(exp_id: str):
    experiments = _load_json(EXPERIMENTS_FILE)
    exp = next((e for e in experiments if e["id"] == exp_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    if exp["status"] in ["training", "queued"]:
        raise HTTPException(status_code=400, detail="Experiment already running")
    exp["status"] = "queued"
    exp["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_json(EXPERIMENTS_FILE, experiments)
    return exp


@router.post("/experiments/{exp_id}/stop")
async def stop_training(exp_id: str):
    experiments = _load_json(EXPERIMENTS_FILE)
    exp = next((e for e in experiments if e["id"] == exp_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    exp["status"] = "stopped"
    exp["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_json(EXPERIMENTS_FILE, experiments)
    return exp


# --- Trained Models ---

@router.get("/models")
async def list_models(robot_id: str = Query(None)):
    models = _load_json(MODELS_FILE)
    if robot_id:
        models = [m for m in models if m["robot_id"] == robot_id]
    return models


@router.get("/models/{model_id}")
async def get_model(model_id: str):
    models = _load_json(MODELS_FILE)
    model = next((m for m in models if m["id"] == model_id), None)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return model
