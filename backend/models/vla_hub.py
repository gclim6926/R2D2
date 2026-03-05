from pydantic import BaseModel
from typing import Optional


class VLACatalogEntry(BaseModel):
    id: str
    name: str
    provider: str
    params: str
    license: str
    repo_id: str
    backbone: str
    action_type: str
    control_hz: str
    inference_latency: str
    gpu_inference: str
    gpu_training: str
    data_format: str
    features: list[str] = []


class VLADownloadRequest(BaseModel):
    model_id: str
    version: str = "latest"


class VLADownloadedModel(BaseModel):
    id: str
    model_id: str
    version: str
    status: str  # "downloading" | "ready" | "failed"
    progress: float = 0.0
    size_mb: float = 0.0
    local_path: str = ""
    downloaded_at: str = ""
