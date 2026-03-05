import json
import os
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from ..config import DATA_DIR
from ..models.vla_hub import VLADownloadRequest

router = APIRouter(prefix="/api/vla-hub", tags=["vla_hub"])

VLA_MODELS_FILE = os.path.join(DATA_DIR, "vla_models.json")

# VLA Model Catalog (static data)
VLA_CATALOG = [
    {
        "id": "pi0",
        "name": "π₀ (Pi-Zero)",
        "provider": "Physical Intelligence",
        "params": "3B",
        "license": "Research",
        "repo_id": "physical-intelligence/pi0",
        "backbone": "PaliGemma VLM (2.3B)",
        "action_type": "Flow Matching",
        "control_hz": "50Hz",
        "inference_latency": "~30ms",
        "gpu_inference": "16GB+",
        "gpu_training": "48GB+",
        "data_format": "LeRobot RLDS",
        "features": ["언어 명령 이해", "멀티태스크 제로샷", "LoRA 파인튜닝 지원"],
        "benchmarks": {"simplerEnv": 82, "vlaBench": 78, "oxeEval": 85},
    },
    {
        "id": "pi05",
        "name": "π₀.5",
        "provider": "Physical Intelligence",
        "params": "3.3B",
        "license": "Research (Open-source)",
        "repo_id": "physical-intelligence/pi0.5",
        "backbone": "PaliGemma + Action Expert (300M)",
        "action_type": "Flow Matching",
        "control_hz": "50Hz",
        "inference_latency": "~30ms",
        "gpu_inference": "16GB+",
        "gpu_training": "48GB+",
        "data_format": "LeRobot RLDS",
        "features": ["오픈소스 공개", "Open-world 일반화", "이종 태스크 공동 학습", "Mobile Manipulator"],
        "benchmarks": {"simplerEnv": 87, "vlaBench": 83, "oxeEval": 89},
    },
    {
        "id": "openvla",
        "name": "OpenVLA",
        "provider": "Stanford / TRI",
        "params": "7B",
        "license": "MIT",
        "repo_id": "openvla/openvla-7b",
        "backbone": "Llama 2 + SigLIP + DINOv2",
        "action_type": "Token Classification (Discrete)",
        "control_hz": "5Hz",
        "inference_latency": "~200ms",
        "gpu_inference": "16GB+",
        "gpu_training": "48GB (LoRA batch 12)",
        "data_format": "Open X-Embodiment",
        "features": ["오픈소스", "다중 카메라 입력", "LoRA 파인튜닝 지원", "FAST 토크나이저"],
        "benchmarks": {"simplerEnv": 75, "vlaBench": 72, "oxeEval": 78},
    },
    {
        "id": "octo",
        "name": "Octo",
        "provider": "UC Berkeley",
        "params": "93M",
        "license": "MIT",
        "repo_id": "octo-models/octo-base",
        "backbone": "Transformer Encoder-Decoder",
        "action_type": "Diffusion Policy",
        "control_hz": "10Hz",
        "inference_latency": "~100ms",
        "gpu_inference": "8GB",
        "gpu_training": "16GB",
        "data_format": "Open X-Embodiment",
        "features": ["경량 모델", "교차 로봇 전이", "빠른 파인튜닝", "Consumer GPU"],
        "benchmarks": {"simplerEnv": 68, "vlaBench": 65, "oxeEval": 70},
    },
    {
        "id": "smolvla",
        "name": "SmolVLA",
        "provider": "HuggingFace",
        "params": "450M",
        "license": "Apache 2.0",
        "repo_id": "HuggingFaceTB/SmolVLA-base",
        "backbone": "Compact VLM",
        "action_type": "Flow Matching",
        "control_hz": "15Hz+",
        "inference_latency": "~60ms",
        "gpu_inference": "4GB",
        "gpu_training": "8GB",
        "data_format": "LeRobot RLDS",
        "features": ["초경량", "Edge 배포 가능", "4GB GPU 추론", "빠른 학습"],
        "benchmarks": {"simplerEnv": 62, "vlaBench": 58, "oxeEval": 64},
    },
    {
        "id": "groot-n1",
        "name": "GR00T N1",
        "provider": "NVIDIA",
        "params": "N/A",
        "license": "NVIDIA License",
        "repo_id": "nvidia/gr00t-n1",
        "backbone": "Custom Multi-modal Transformer",
        "action_type": "Humanoid Whole-body Control",
        "control_hz": "Real-time",
        "inference_latency": "Low-latency",
        "gpu_inference": "Jetson Thor / A100",
        "gpu_training": "Multi-GPU",
        "data_format": "NVIDIA Isaac",
        "features": ["휴머노이드 전용", "전신 제어", "Jetson Thor 최적화", "Isaac Sim 연동"],
        "benchmarks": {"simplerEnv": None, "vlaBench": None, "oxeEval": None},
    },
]


def _load_json(path):
    if not os.path.exists(path):
        return []
    with open(path, "r") as f:
        return json.load(f)


def _save_json(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


@router.get("/catalog")
async def get_catalog():
    """Return the VLA model catalog."""
    return VLA_CATALOG


@router.get("/models")
async def list_downloaded_models():
    """List all downloaded VLA models."""
    return _load_json(VLA_MODELS_FILE)


@router.post("/models/download")
async def download_model(request: VLADownloadRequest):
    """Start downloading a VLA model."""
    catalog_entry = next((m for m in VLA_CATALOG if m["id"] == request.model_id), None)
    if not catalog_entry:
        raise HTTPException(status_code=404, detail=f"Model {request.model_id} not found in catalog")

    models = _load_json(VLA_MODELS_FILE)

    # Check if already downloaded
    existing = next((m for m in models if m["model_id"] == request.model_id and m["version"] == request.version), None)
    if existing and existing["status"] == "ready":
        return existing

    download_entry = {
        "id": str(uuid.uuid4()),
        "model_id": request.model_id,
        "name": catalog_entry["name"],
        "version": request.version,
        "status": "downloading",
        "progress": 0.0,
        "size_mb": 0.0,
        "local_path": f"models/vla/{request.model_id}/{request.version}",
        "downloaded_at": datetime.now(timezone.utc).isoformat(),
    }

    # Remove old entry if exists
    models = [m for m in models if not (m["model_id"] == request.model_id and m["version"] == request.version)]
    models.append(download_entry)
    _save_json(VLA_MODELS_FILE, models)

    # Simulate download completion (in production, this would be async)
    download_entry["status"] = "ready"
    download_entry["progress"] = 1.0
    download_entry["size_mb"] = {"pi0": 6400, "pi05": 6800, "openvla": 14000, "octo": 380, "smolvla": 920, "groot-n1": 0}.get(request.model_id, 0)
    _save_json(VLA_MODELS_FILE, models)

    return download_entry


@router.get("/models/{model_id}/status")
async def get_download_status(model_id: str):
    """Get download status of a VLA model."""
    models = _load_json(VLA_MODELS_FILE)
    model = next((m for m in models if m["model_id"] == model_id), None)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model {model_id} not found")
    return model


@router.delete("/models/{model_id}")
async def delete_model(model_id: str):
    """Delete a downloaded VLA model."""
    models = _load_json(VLA_MODELS_FILE)
    models = [m for m in models if m["model_id"] != model_id]
    _save_json(VLA_MODELS_FILE, models)
    return {"status": "deleted", "model_id": model_id}


@router.get("/benchmarks")
async def get_benchmarks():
    """Return benchmark data for all VLA models."""
    return [
        {
            "model_id": m["id"],
            "name": m["name"],
            "params": m["params"],
            "benchmarks": m["benchmarks"],
            "control_hz": m["control_hz"],
            "gpu_inference": m["gpu_inference"],
        }
        for m in VLA_CATALOG
        if m["benchmarks"]["simplerEnv"] is not None
    ]
