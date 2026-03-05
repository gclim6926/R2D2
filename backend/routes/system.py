import json
import os
import glob as glob_module
from datetime import datetime, timezone

from fastapi import APIRouter

from ..config import DATA_DIR

router = APIRouter(prefix="/api", tags=["system"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "R2D2",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/backup")
async def backup():
    backup_data = {}
    json_files = glob_module.glob(os.path.join(DATA_DIR, "*.json"))
    for filepath in json_files:
        filename = os.path.basename(filepath)
        with open(filepath, "r") as f:
            backup_data[filename] = json.load(f)
    return {
        "backup_at": datetime.now(timezone.utc).isoformat(),
        "data": backup_data,
    }


@router.post("/restore")
async def restore(data: dict):
    backup_data = data.get("data", {})
    for filename, content in backup_data.items():
        filepath = os.path.join(DATA_DIR, filename)
        with open(filepath, "w") as f:
            json.dump(content, f, indent=2, ensure_ascii=False)
    return {"message": "Data restored", "files": list(backup_data.keys())}


@router.delete("/reset")
async def reset():
    json_files = glob_module.glob(os.path.join(DATA_DIR, "*.json"))
    for filepath in json_files:
        os.remove(filepath)
    return {"message": "All data reset"}
