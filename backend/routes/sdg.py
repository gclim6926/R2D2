import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.sdg import RetargetConfig, SynthDataGenRequest, URDFConvertRequest

router = APIRouter(prefix="/api/sdg", tags=["sdg"])

CONVERT_JOBS_FILE = os.path.join(DATA_DIR, "sdg_convert_jobs.json")
ASSETS_FILE = os.path.join(DATA_DIR, "sdg_assets.json")
RETARGET_FILE = os.path.join(DATA_DIR, "sdg_retarget_configs.json")
SYNTH_JOBS_FILE = os.path.join(DATA_DIR, "sdg_synth_jobs.json")
SYNTH_DATASETS_FILE = os.path.join(DATA_DIR, "sdg_datasets.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# --- URDF → USD Conversion ---

@router.post("/convert")
async def request_convert(data: URDFConvertRequest):
    jobs = _load_json(CONVERT_JOBS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    job = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "urdf_path": data.urdf_path,
        "include_materials": data.include_materials,
        "include_textures": data.include_textures,
        "status": "queued",
        "usd_path": None,
        "error": None,
        "created_at": now,
        "updated_at": now,
    }
    jobs.append(job)
    _save_json(CONVERT_JOBS_FILE, jobs)
    return job


@router.get("/convert/{job_id}/status")
async def get_convert_status(job_id: str):
    jobs = _load_json(CONVERT_JOBS_FILE)
    job = next((j for j in jobs if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Convert job not found")
    return job


# --- USD Assets ---

@router.get("/assets")
async def list_assets(robot_id: str = Query(None)):
    assets = _load_json(ASSETS_FILE)
    if robot_id:
        assets = [a for a in assets if a["robot_id"] == robot_id]
    return assets


# --- Retargeter & IK ---

@router.post("/retarget")
async def save_retarget_config(data: RetargetConfig):
    configs = _load_json(RETARGET_FILE)
    config = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "source_type": data.source_type,
        "ik_solver": data.ik_solver,
        "joint_mapping": data.joint_mapping,
        "constraints": data.constraints,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    configs.append(config)
    _save_json(RETARGET_FILE, configs)
    return config


# --- Synthetic Data Generation ---

@router.post("/generate")
async def request_synth_data(data: SynthDataGenRequest):
    jobs = _load_json(SYNTH_JOBS_FILE)
    now = datetime.now(timezone.utc).isoformat()
    job = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "dataset_name": data.dataset_name,
        "source_dataset_id": data.source_dataset_id,
        "num_variations": data.num_variations,
        "randomization": data.randomization,
        "mimic_config": data.mimic_config,
        "status": "queued",
        "progress": 0.0,
        "total_samples": data.num_variations,
        "generated_samples": 0,
        "output_dataset_id": None,
        "created_at": now,
        "updated_at": now,
    }
    jobs.append(job)
    _save_json(SYNTH_JOBS_FILE, jobs)
    return job


@router.get("/generate/{job_id}/status")
async def get_synth_status(job_id: str):
    jobs = _load_json(SYNTH_JOBS_FILE)
    job = next((j for j in jobs if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Synth job not found")
    return job


@router.get("/datasets")
async def list_synth_datasets(robot_id: str = Query(None)):
    datasets = _load_json(SYNTH_DATASETS_FILE)
    if robot_id:
        datasets = [d for d in datasets if d["robot_id"] == robot_id]
    return datasets
