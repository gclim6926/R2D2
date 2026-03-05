import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.teleop import TeleopDatasetCreate, TeleopSessionCreate

router = APIRouter(prefix="/api/teleop", tags=["teleoperation"])

SESSIONS_FILE = os.path.join(DATA_DIR, "teleop_sessions.json")
DATASETS_FILE = os.path.join(DATA_DIR, "teleop_datasets.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# --- Sessions ---

@router.get("/sessions")
async def list_sessions(robot_id: str = Query(None), job_id: str = Query(None)):
    sessions = _load_json(SESSIONS_FILE)
    if robot_id:
        sessions = [s for s in sessions if s["robot_id"] == robot_id]
    if job_id:
        sessions = [s for s in sessions if s.get("job_id") == job_id]
    return sessions


@router.post("/sessions")
async def create_session(data: TeleopSessionCreate):
    sessions = _load_json(SESSIONS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    session = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "job_id": data.job_id,
        "device_type": data.device_type,
        "task_name": data.task_name,
        "description": data.description,
        "status": "recording",
        "frame_count": 0,
        "duration_sec": 0.0,
        "created_at": now,
        "updated_at": now,
    }
    sessions.append(session)
    _save_json(SESSIONS_FILE, sessions)
    return session


@router.get("/sessions/{session_id}")
async def get_session(session_id: str):
    sessions = _load_json(SESSIONS_FILE)
    session = next((s for s in sessions if s["id"] == session_id), None)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    sessions = _load_json(SESSIONS_FILE)
    sessions = [s for s in sessions if s["id"] != session_id]
    _save_json(SESSIONS_FILE, sessions)
    return {"message": "Session deleted"}


# --- Datasets ---

@router.get("/datasets")
async def list_datasets(robot_id: str = Query(None)):
    datasets = _load_json(DATASETS_FILE)
    if robot_id:
        datasets = [d for d in datasets if d["robot_id"] == robot_id]
    return datasets


@router.post("/datasets")
async def create_dataset(data: TeleopDatasetCreate):
    datasets = _load_json(DATASETS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    dataset = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "session_ids": data.session_ids,
        "name": data.name,
        "format": data.format,
        "description": data.description,
        "total_frames": 0,
        "size_mb": 0.0,
        "status": "created",
        "created_at": now,
    }
    datasets.append(dataset)
    _save_json(DATASETS_FILE, datasets)
    return dataset


@router.get("/datasets/{dataset_id}")
async def get_dataset(dataset_id: str):
    datasets = _load_json(DATASETS_FILE)
    dataset = next((d for d in datasets if d["id"] == dataset_id), None)
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return dataset


@router.delete("/datasets/{dataset_id}")
async def delete_dataset(dataset_id: str):
    datasets = _load_json(DATASETS_FILE)
    datasets = [d for d in datasets if d["id"] != dataset_id]
    _save_json(DATASETS_FILE, datasets)
    return {"message": "Dataset deleted"}
