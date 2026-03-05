import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from ..config import DATA_DIR
from ..models.data_eng import (
    CleaningRequest,
    NormalizationRequest,
    ChunkingRequest,
)

router = APIRouter(prefix="/api/data-eng", tags=["data_eng"])

CLEANING_FILE = os.path.join(DATA_DIR, "cleaning_results.json")
NORMALIZATION_FILE = os.path.join(DATA_DIR, "normalization_results.json")
CHUNKING_FILE = os.path.join(DATA_DIR, "chunking_results.json")
CONFIGS_FILE = os.path.join(DATA_DIR, "data_eng_configs.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# ============================================================
# Data Cleaning
# ============================================================

@router.post("/cleaning")
async def run_cleaning(request: CleaningRequest):
    """Start a data cleaning job."""
    results = _load_json(CLEANING_FILE)
    now = datetime.now(timezone.utc).isoformat()

    import random
    original = random.randint(80, 500)
    removed = random.randint(2, int(original * 0.15))

    result = {
        "id": str(uuid.uuid4()),
        "job_id": request.job_id,
        "robot_id": request.robot_id,
        "status": "completed",
        "config": request.config.model_dump(),
        "original_episodes": original,
        "cleaned_episodes": original - removed,
        "removed_episodes": removed,
        "issues_found": {
            "joint_anomaly": random.randint(0, 15),
            "frame_drop": random.randint(0, 10),
            "duplicate_frame": random.randint(0, 8),
            "short_episode": random.randint(0, 5),
            "action_discontinuity": random.randint(0, 7),
        },
        "created_at": now,
        "completed_at": now,
    }
    results.append(result)
    _save_json(CLEANING_FILE, results)
    return result


@router.get("/cleaning")
async def list_cleaning_results(job_id: str = None, robot_id: str = None):
    """List cleaning results, optionally filtered."""
    results = _load_json(CLEANING_FILE)
    if job_id:
        results = [r for r in results if r.get("job_id") == job_id]
    if robot_id:
        results = [r for r in results if r.get("robot_id") == robot_id]
    return results


@router.get("/cleaning/{result_id}")
async def get_cleaning_result(result_id: str):
    results = _load_json(CLEANING_FILE)
    result = next((r for r in results if r["id"] == result_id), None)
    if not result:
        raise HTTPException(status_code=404, detail="Cleaning result not found")
    return result


@router.delete("/cleaning/{result_id}")
async def delete_cleaning_result(result_id: str):
    results = _load_json(CLEANING_FILE)
    results = [r for r in results if r["id"] != result_id]
    _save_json(CLEANING_FILE, results)
    return {"message": "Cleaning result deleted"}


# ============================================================
# Image Normalization
# ============================================================

@router.post("/normalization")
async def run_normalization(request: NormalizationRequest):
    """Start image normalization processing."""
    results = _load_json(NORMALIZATION_FILE)
    now = datetime.now(timezone.utc).isoformat()

    import random
    total = random.randint(1000, 50000)

    result = {
        "id": str(uuid.uuid4()),
        "job_id": request.job_id,
        "robot_id": request.robot_id,
        "status": "completed",
        "config": request.config.model_dump(),
        "processed_images": total,
        "total_images": total,
        "created_at": now,
        "completed_at": now,
    }
    results.append(result)
    _save_json(NORMALIZATION_FILE, results)
    return result


@router.get("/normalization")
async def list_normalization_results(job_id: str = None, robot_id: str = None):
    results = _load_json(NORMALIZATION_FILE)
    if job_id:
        results = [r for r in results if r.get("job_id") == job_id]
    if robot_id:
        results = [r for r in results if r.get("robot_id") == robot_id]
    return results


@router.delete("/normalization/{result_id}")
async def delete_normalization_result(result_id: str):
    results = _load_json(NORMALIZATION_FILE)
    results = [r for r in results if r["id"] != result_id]
    _save_json(NORMALIZATION_FILE, results)
    return {"message": "Normalization result deleted"}


# ============================================================
# Action Chunking
# ============================================================

@router.post("/chunking")
async def run_chunking(request: ChunkingRequest):
    """Configure and run action chunking."""
    results = _load_json(CHUNKING_FILE)
    now = datetime.now(timezone.utc).isoformat()

    import random
    original = random.randint(5000, 100000)
    chunk_size = request.config.chunk_size
    chunked = original // chunk_size

    result = {
        "id": str(uuid.uuid4()),
        "job_id": request.job_id,
        "robot_id": request.robot_id,
        "status": "completed",
        "config": request.config.model_dump(),
        "original_steps": original,
        "chunked_sequences": chunked,
        "created_at": now,
        "completed_at": now,
    }
    results.append(result)
    _save_json(CHUNKING_FILE, results)
    return result


@router.get("/chunking")
async def list_chunking_results(job_id: str = None, robot_id: str = None):
    results = _load_json(CHUNKING_FILE)
    if job_id:
        results = [r for r in results if r.get("job_id") == job_id]
    if robot_id:
        results = [r for r in results if r.get("robot_id") == robot_id]
    return results


@router.delete("/chunking/{result_id}")
async def delete_chunking_result(result_id: str):
    results = _load_json(CHUNKING_FILE)
    results = [r for r in results if r["id"] != result_id]
    _save_json(CHUNKING_FILE, results)
    return {"message": "Chunking result deleted"}


# ============================================================
# Saved Configs (per job: normalization, chunking presets)
# ============================================================

@router.get("/configs/{job_id}")
async def get_configs(job_id: str):
    """Get saved data engineering configs for a job."""
    configs = _load_json(CONFIGS_FILE)
    config = next((c for c in configs if c.get("job_id") == job_id), None)
    if not config:
        return {"job_id": job_id, "normalization": {}, "chunking": {}, "cleaning": {}}
    return config


@router.put("/configs/{job_id}")
async def save_configs(job_id: str, data: dict):
    """Save data engineering configs for a job."""
    configs = _load_json(CONFIGS_FILE)
    existing = next((c for c in configs if c.get("job_id") == job_id), None)
    now = datetime.now(timezone.utc).isoformat()

    if existing:
        existing.update(data)
        existing["updated_at"] = now
    else:
        entry = {
            "job_id": job_id,
            "normalization": data.get("normalization", {}),
            "chunking": data.get("chunking", {}),
            "cleaning": data.get("cleaning", {}),
            "created_at": now,
            "updated_at": now,
        }
        configs.append(entry)
    _save_json(CONFIGS_FILE, configs)
    return next(c for c in configs if c.get("job_id") == job_id)
