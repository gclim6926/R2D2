import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from ..config import ROBOTS_DIR
from ..models.robot import RobotCreate, RobotUpdate

router = APIRouter(prefix="/api/robots", tags=["robots"])

ROBOTS_FILE = os.path.join(ROBOTS_DIR, "robots.json")


def _load_robots():
    if not os.path.exists(ROBOTS_FILE):
        return []
    with open(ROBOTS_FILE, "r") as f:
        return json.load(f)


def _save_robots(robots):
    with open(ROBOTS_FILE, "w") as f:
        json.dump(robots, f, indent=2, ensure_ascii=False)


@router.get("")
async def list_robots():
    return _load_robots()


@router.post("")
async def create_robot(data: RobotCreate):
    robots = _load_robots()
    now = datetime.now(timezone.utc).isoformat()
    robot = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "type": data.type,
        "manufacturer": data.manufacturer,
        "location": data.location,
        "manager": data.manager,
        "description": data.description,
        "urdf_path": data.urdf_path,
        "usd_asset_id": None,
        "ip_address": data.ip_address,
        "port": data.port,
        "serial_number": data.serial_number,
        "model": data.model,
        "firmware_version": data.firmware_version,
        "status": data.status,
        "created_at": now,
        "updated_at": now,
    }
    robots.append(robot)
    _save_robots(robots)
    return robot


@router.get("/{robot_id}")
async def get_robot(robot_id: str):
    robots = _load_robots()
    robot = next((r for r in robots if r["id"] == robot_id), None)
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    return robot


@router.put("/{robot_id}")
async def update_robot(robot_id: str, data: RobotUpdate):
    robots = _load_robots()
    robot = next((r for r in robots if r["id"] == robot_id), None)
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    update_data = data.model_dump(exclude_none=True)
    robot.update(update_data)
    robot["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_robots(robots)
    return robot


@router.delete("/{robot_id}")
async def delete_robot(robot_id: str):
    robots = _load_robots()
    robots = [r for r in robots if r["id"] != robot_id]
    _save_robots(robots)
    return {"message": "Robot deleted"}


# ============================================================
# Hardware Configuration (Step 1: Task & Env)
# ============================================================

HW_CONFIGS_FILE = os.path.join(ROBOTS_DIR, "hw_configs.json")


def _load_hw_configs():
    if not os.path.exists(HW_CONFIGS_FILE):
        return []
    with open(HW_CONFIGS_FILE, "r") as f:
        return json.load(f)


def _save_hw_configs(configs):
    with open(HW_CONFIGS_FILE, "w") as f:
        json.dump(configs, f, indent=2, ensure_ascii=False)


@router.get("/{robot_id}/hardware-config")
async def get_hardware_config(robot_id: str):
    """Get hardware configuration for a robot."""
    configs = _load_hw_configs()
    config = next((c for c in configs if c.get("robot_id") == robot_id), None)
    if not config:
        return {
            "robot_id": robot_id,
            "leader_port": "",
            "follower_port": "",
            "motor_ids": [],
            "cameras": [],
            "calibration": {"status": "not_calibrated", "last_calibrated": None},
        }
    return config


@router.put("/{robot_id}/hardware-config")
async def save_hardware_config(robot_id: str, data: dict):
    """Save hardware configuration for a robot."""
    robots = _load_robots()
    robot = next((r for r in robots if r["id"] == robot_id), None)
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")

    configs = _load_hw_configs()
    now = datetime.now(timezone.utc).isoformat()

    existing = next((c for c in configs if c.get("robot_id") == robot_id), None)
    if existing:
        existing.update(data)
        existing["robot_id"] = robot_id
        existing["updated_at"] = now
    else:
        entry = {
            "robot_id": robot_id,
            "leader_port": data.get("leader_port", ""),
            "follower_port": data.get("follower_port", ""),
            "motor_ids": data.get("motor_ids", []),
            "cameras": data.get("cameras", []),
            "calibration": data.get("calibration", {"status": "not_calibrated", "last_calibrated": None}),
            "created_at": now,
            "updated_at": now,
        }
        configs.append(entry)

    _save_hw_configs(configs)
    return next(c for c in configs if c.get("robot_id") == robot_id)


@router.post("/{robot_id}/calibration/start")
async def start_calibration(robot_id: str):
    """Initiate robot calibration."""
    configs = _load_hw_configs()
    now = datetime.now(timezone.utc).isoformat()

    existing = next((c for c in configs if c.get("robot_id") == robot_id), None)
    if not existing:
        existing = {
            "robot_id": robot_id,
            "leader_port": "",
            "follower_port": "",
            "motor_ids": [],
            "cameras": [],
            "calibration": {},
            "created_at": now,
            "updated_at": now,
        }
        configs.append(existing)

    existing["calibration"] = {
        "status": "calibrated",
        "last_calibrated": now,
    }
    existing["updated_at"] = now
    _save_hw_configs(configs)
    return existing["calibration"]


@router.get("/{robot_id}/calibration/status")
async def get_calibration_status(robot_id: str):
    """Get calibration status."""
    configs = _load_hw_configs()
    existing = next((c for c in configs if c.get("robot_id") == robot_id), None)
    if not existing:
        return {"status": "not_calibrated", "last_calibrated": None}
    return existing.get("calibration", {"status": "not_calibrated", "last_calibrated": None})
