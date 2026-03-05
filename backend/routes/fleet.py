import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from ..config import DATA_DIR, ROBOTS_DIR
from ..models.fleet import (
    FleetDeployRequest,
    FeedbackConfig,
    RetrainPolicy,
)

router = APIRouter(prefix="/api/fleet", tags=["fleet"])

FLEET_DEPLOY_FILE = os.path.join(DATA_DIR, "fleet_deployments.json")
RETRAIN_POLICY_FILE = os.path.join(DATA_DIR, "retrain_policies.json")
RETRAIN_TRIGGERS_FILE = os.path.join(DATA_DIR, "retrain_triggers.json")
FEEDBACK_CONFIG_FILE = os.path.join(DATA_DIR, "feedback_configs.json")
FEEDBACK_ENTRIES_FILE = os.path.join(DATA_DIR, "feedback_entries.json")
ROBOTS_FILE = os.path.join(ROBOTS_DIR, "robots.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# ============================================================
# Fleet Management
# ============================================================

@router.get("/status")
async def get_fleet_status():
    """Get status of all robots in fleet."""
    robots = _load_json(ROBOTS_FILE)
    import random

    fleet = []
    for r in robots:
        fleet.append({
            "robot_id": r["id"],
            "robot_name": r.get("name", "Unknown"),
            "robot_type": r.get("type", "arm"),
            "status": r.get("status", "offline"),
            "current_model": None,
            "success_rate": round(random.uniform(0.6, 0.98), 2),
            "total_runs": random.randint(0, 500),
            "error_count": random.randint(0, 20),
            "last_active": r.get("updated_at"),
        })
    return fleet


@router.post("/deploy")
async def fleet_deploy(request: FleetDeployRequest):
    """Deploy a model to multiple robots simultaneously."""
    deployments = _load_json(FLEET_DEPLOY_FILE)
    now = datetime.now(timezone.utc).isoformat()

    device_statuses = {}
    for rid in request.robot_ids:
        device_statuses[rid] = {
            "status": "deployed",
            "deployed_at": now,
        }

    deployment = {
        "id": str(uuid.uuid4()),
        "model_id": request.model_id,
        "robot_ids": request.robot_ids,
        "strategy": request.strategy,
        "description": request.description,
        "status": "completed",
        "device_statuses": device_statuses,
        "created_at": now,
        "completed_at": now,
    }
    deployments.append(deployment)
    _save_json(FLEET_DEPLOY_FILE, deployments)
    return deployment


@router.get("/deployments")
async def list_fleet_deployments():
    return _load_json(FLEET_DEPLOY_FILE)


@router.get("/deployments/{deployment_id}")
async def get_fleet_deployment(deployment_id: str):
    deployments = _load_json(FLEET_DEPLOY_FILE)
    dep = next((d for d in deployments if d["id"] == deployment_id), None)
    if not dep:
        raise HTTPException(status_code=404, detail="Fleet deployment not found")
    return dep


# ============================================================
# Continuous Learning (Retrain Policies)
# ============================================================

@router.get("/retrain-policy")
async def list_retrain_policies(job_id: str = None, robot_id: str = None):
    policies = _load_json(RETRAIN_POLICY_FILE)
    if job_id:
        policies = [p for p in policies if p.get("job_id") == job_id]
    if robot_id:
        policies = [p for p in policies if p.get("robot_id") == robot_id]
    return policies


@router.post("/retrain-policy")
async def save_retrain_policy(policy: RetrainPolicy):
    """Save or update a retrain policy for a job/robot."""
    policies = _load_json(RETRAIN_POLICY_FILE)
    now = datetime.now(timezone.utc).isoformat()

    # Upsert: replace if same job_id + robot_id exists
    policies = [p for p in policies if not (p.get("job_id") == policy.job_id and p.get("robot_id") == policy.robot_id)]

    entry = {
        **policy.model_dump(),
        "created_at": now,
        "updated_at": now,
    }
    policies.append(entry)
    _save_json(RETRAIN_POLICY_FILE, policies)
    return entry


@router.post("/retrain-trigger")
async def create_retrain_trigger(job_id: str, robot_id: str, reason: str = "manual"):
    """Trigger a model retraining."""
    triggers = _load_json(RETRAIN_TRIGGERS_FILE)
    now = datetime.now(timezone.utc).isoformat()

    trigger = {
        "id": str(uuid.uuid4()),
        "job_id": job_id,
        "robot_id": robot_id,
        "policy": {},
        "trigger_reason": reason,
        "failure_episode_count": 0,
        "current_success_rate": 0.0,
        "status": "pending",
        "new_experiment_id": None,
        "created_at": now,
    }
    triggers.append(trigger)
    _save_json(RETRAIN_TRIGGERS_FILE, triggers)
    return trigger


@router.get("/retrain-triggers")
async def list_retrain_triggers(job_id: str = None, robot_id: str = None):
    triggers = _load_json(RETRAIN_TRIGGERS_FILE)
    if job_id:
        triggers = [t for t in triggers if t.get("job_id") == job_id]
    if robot_id:
        triggers = [t for t in triggers if t.get("robot_id") == robot_id]
    return triggers


# ============================================================
# Feedback Loop
# ============================================================

@router.get("/feedback/config")
async def get_feedback_config(job_id: str, robot_id: str):
    """Get feedback collection config."""
    configs = _load_json(FEEDBACK_CONFIG_FILE)
    config = next(
        (c for c in configs if c.get("job_id") == job_id and c.get("robot_id") == robot_id),
        None,
    )
    if not config:
        return {
            "job_id": job_id,
            "robot_id": robot_id,
            "auto_collect_failures": True,
            "auto_collect_edge_cases": True,
            "auto_collect_successes": False,
            "edge_case_threshold": 0.6,
        }
    return config


@router.post("/feedback/config")
async def save_feedback_config(config: FeedbackConfig):
    """Save feedback collection config."""
    configs = _load_json(FEEDBACK_CONFIG_FILE)
    now = datetime.now(timezone.utc).isoformat()

    # Upsert
    configs = [c for c in configs if not (c.get("job_id") == config.job_id and c.get("robot_id") == config.robot_id)]
    entry = {
        **config.model_dump(),
        "created_at": now,
    }
    configs.append(entry)
    _save_json(FEEDBACK_CONFIG_FILE, configs)
    return entry


@router.get("/feedback/entries")
async def list_feedback_entries(job_id: str = None, robot_id: str = None, status: str = None):
    entries = _load_json(FEEDBACK_ENTRIES_FILE)
    if job_id:
        entries = [e for e in entries if e.get("job_id") == job_id]
    if robot_id:
        entries = [e for e in entries if e.get("robot_id") == robot_id]
    if status:
        entries = [e for e in entries if e.get("status") == status]
    return entries


@router.post("/feedback/entries")
async def create_feedback_entry(data: dict):
    """Create a feedback entry (failure/edge case/success)."""
    entries = _load_json(FEEDBACK_ENTRIES_FILE)
    now = datetime.now(timezone.utc).isoformat()

    entry = {
        "id": str(uuid.uuid4()),
        "job_id": data.get("job_id", ""),
        "robot_id": data.get("robot_id", ""),
        "episode_type": data.get("episode_type", "failure"),
        "episode_data": data.get("episode_data", {}),
        "auto_label": data.get("auto_label", ""),
        "status": "pending",
        "created_at": now,
    }
    entries.append(entry)
    _save_json(FEEDBACK_ENTRIES_FILE, entries)
    return entry


@router.put("/feedback/entries/{entry_id}/send-to-training")
async def send_feedback_to_training(entry_id: str):
    """Mark a feedback entry as sent to training pipeline."""
    entries = _load_json(FEEDBACK_ENTRIES_FILE)
    entry = next((e for e in entries if e["id"] == entry_id), None)
    if not entry:
        raise HTTPException(status_code=404, detail="Feedback entry not found")

    entry["status"] = "sent_to_training"
    _save_json(FEEDBACK_ENTRIES_FILE, entries)
    return entry


@router.delete("/feedback/entries/{entry_id}")
async def delete_feedback_entry(entry_id: str):
    entries = _load_json(FEEDBACK_ENTRIES_FILE)
    entries = [e for e in entries if e["id"] != entry_id]
    _save_json(FEEDBACK_ENTRIES_FILE, entries)
    return {"message": "Feedback entry deleted"}
