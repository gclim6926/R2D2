from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from ..config import DATA_DIR
from ..models.job import JobCreate, JobUpdate

router = APIRouter(prefix="/api/jobs", tags=["jobs"])

JOBS_FILE = os.path.join(DATA_DIR, "jobs.json")


def _load_jobs():
    if not os.path.exists(JOBS_FILE):
        return []
    with open(JOBS_FILE, "r") as f:
        return json.load(f)


def _save_jobs(jobs):
    with open(JOBS_FILE, "w") as f:
        json.dump(jobs, f, indent=2, ensure_ascii=False)


@router.get("")
async def list_jobs(robot_id: str | None = None, include_templates: bool = False):
    jobs = _load_jobs()
    if robot_id:
        jobs = [j for j in jobs if j["robot_id"] == robot_id]
    if not include_templates:
        jobs = [j for j in jobs if not j.get("is_template", False)]
    return jobs


@router.get("/templates")
async def list_templates(robot_id: str | None = None):
    jobs = _load_jobs()
    jobs = [j for j in jobs if j.get("is_template", False)]
    if robot_id:
        jobs = [j for j in jobs if j["robot_id"] == robot_id]
    return jobs


@router.post("")
async def create_job(data: JobCreate):
    jobs = _load_jobs()
    now = datetime.now(timezone.utc).isoformat()
    job = {
        "id": str(uuid.uuid4()),
        "robot_id": data.robot_id,
        "name": data.name,
        "job_type": data.job_type,
        "category": data.category,
        "description": data.description,
        "target_object": data.target_object,
        "workspace": data.workspace,
        "success_criteria": data.success_criteria,
        "environment_conditions": data.environment_conditions,
        "expected_duration": data.expected_duration,
        "reset_policy": data.reset_policy,
        "difficulty_level": data.difficulty_level,
        "priority": data.priority,
        "tags": data.tags,
        "additional_notes": data.additional_notes,
        "created_by": data.created_by,
        "is_template": data.is_template,
        "template_id": data.template_id,
        "status": "created",
        "progress": {
            "teleop": "pending",
            "sdg": "pending",
            "training": "pending",
            "deploy": "pending",
        },
        "teleop_session_count": 0,
        "dataset_count": 0,
        "experiment_count": 0,
        "created_at": now,
        "updated_at": now,
    }
    jobs.append(job)
    _save_jobs(jobs)
    return job


@router.get("/{job_id}")
async def get_job(job_id: str):
    jobs = _load_jobs()
    job = next((j for j in jobs if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.put("/{job_id}")
async def update_job(job_id: str, data: JobUpdate):
    jobs = _load_jobs()
    job = next((j for j in jobs if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    update_data = data.model_dump(exclude_none=True)
    job.update(update_data)
    job["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_jobs(jobs)
    return job


@router.post("/{job_id}/duplicate")
async def duplicate_job(job_id: str):
    """기존 Job을 복제하여 새 Job 생성 (템플릿에서 생성 포함)"""
    jobs = _load_jobs()
    source = next((j for j in jobs if j["id"] == job_id), None)
    if not source:
        raise HTTPException(status_code=404, detail="Job not found")
    now = datetime.now(timezone.utc).isoformat()
    new_job = {
        **source,
        "id": str(uuid.uuid4()),
        "name": f"{source['name']} (복제)",
        "status": "created",
        "is_template": False,
        "template_id": job_id if source.get("is_template") else source.get("template_id", ""),
        "progress": {
            "teleop": "pending",
            "sdg": "pending",
            "training": "pending",
            "deploy": "pending",
        },
        "teleop_session_count": 0,
        "dataset_count": 0,
        "experiment_count": 0,
        "created_at": now,
        "updated_at": now,
    }
    jobs.append(new_job)
    _save_jobs(jobs)
    return new_job


@router.delete("/{job_id}")
async def delete_job(job_id: str):
    jobs = _load_jobs()
    jobs = [j for j in jobs if j["id"] != job_id]
    _save_jobs(jobs)
    return {"message": "Job deleted"}


# ============================================================
# Observation / Action Schema (Step 1: Task & Env)
# ============================================================

OBS_ACTION_FILE = os.path.join(DATA_DIR, "obs_action_schemas.json")


def _load_schemas():
    if not os.path.exists(OBS_ACTION_FILE):
        return []
    with open(OBS_ACTION_FILE, "r") as f:
        return json.load(f)


def _save_schemas(schemas):
    with open(OBS_ACTION_FILE, "w") as f:
        json.dump(schemas, f, indent=2, ensure_ascii=False)


@router.get("/{job_id}/obs-action-schema")
async def get_obs_action_schema(job_id: str):
    """Get observation/action space schema for a job."""
    schemas = _load_schemas()
    schema = next((s for s in schemas if s.get("job_id") == job_id), None)
    if not schema:
        return {
            "job_id": job_id,
            "observation": {
                "images": [{"name": "top", "resolution": [640, 480], "type": "rgb"}],
                "state": {
                    "proprioception": True,
                    "ee_pos": True,
                    "ee_quat": True,
                    "gripper_pos": True,
                },
            },
            "action": {
                "type": "joint_position",
                "dim": 7,
                "includes_gripper": True,
            },
            "dataset": {
                "version": "v3.0",
                "fps": 30,
                "format": "lerobot",
            },
        }
    return schema


@router.put("/{job_id}/obs-action-schema")
async def save_obs_action_schema(job_id: str, data: dict):
    """Save observation/action space schema for a job."""
    schemas = _load_schemas()
    now = datetime.now(timezone.utc).isoformat()

    # Remove existing
    schemas = [s for s in schemas if s.get("job_id") != job_id]

    entry = {
        "job_id": job_id,
        "observation": data.get("observation", {}),
        "action": data.get("action", {}),
        "dataset": data.get("dataset", {}),
        "created_at": now,
        "updated_at": now,
    }
    schemas.append(entry)
    _save_schemas(schemas)
    return entry
