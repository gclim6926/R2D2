import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from ..config import DATA_DIR
from ..models.deploy import DeployPackageCreate

router = APIRouter(prefix="/api/deploy", tags=["deploy"])

PACKAGES_FILE = os.path.join(DATA_DIR, "deploy_packages.json")
HISTORY_FILE = os.path.join(DATA_DIR, "deploy_history.json")


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


# --- Deploy Packages ---

@router.post("/packages")
async def create_package(data: DeployPackageCreate):
    packages = _load_json(PACKAGES_FILE)
    now = datetime.now(timezone.utc).isoformat()
    package = {
        "id": str(uuid.uuid4()),
        "model_id": data.model_id,
        "robot_id": data.robot_id,
        "target": data.target,
        "optimization": data.optimization,
        "description": data.description,
        "status": "building",
        "package_path": None,
        "size_mb": 0.0,
        "created_at": now,
    }
    packages.append(package)
    _save_json(PACKAGES_FILE, packages)
    return package


@router.get("/packages")
async def list_packages(robot_id: str = Query(None)):
    packages = _load_json(PACKAGES_FILE)
    if robot_id:
        packages = [p for p in packages if p["robot_id"] == robot_id]
    return packages


@router.get("/packages/{package_id}")
async def get_package(package_id: str):
    packages = _load_json(PACKAGES_FILE)
    package = next((p for p in packages if p["id"] == package_id), None)
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    return package


@router.get("/packages/{package_id}/download")
async def download_package(package_id: str):
    packages = _load_json(PACKAGES_FILE)
    package = next((p for p in packages if p["id"] == package_id), None)
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    if package["status"] != "ready":
        raise HTTPException(status_code=400, detail="Package not ready for download")
    return {"download_url": f"/data/deployments/{package_id}.tar.gz"}


# --- Deploy History ---

@router.get("/history")
async def list_history(robot_id: str = Query(None)):
    history = _load_json(HISTORY_FILE)
    if robot_id:
        history = [h for h in history if h["robot_id"] == robot_id]
    return history
