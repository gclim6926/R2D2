from __future__ import annotations

from pydantic import BaseModel


class DeployPackageCreate(BaseModel):
    model_id: str
    robot_id: str
    target: str = "inference_server"  # "inference_server", "edge_device"
    optimization: str = "tensorrt"  # "tensorrt", "onnx", "none"
    description: str = ""


class DeployPackage(BaseModel):
    id: str
    model_id: str
    robot_id: str
    target: str
    optimization: str
    description: str
    status: str = "building"  # "building", "ready", "failed"
    package_path: str | None = None
    size_mb: float = 0.0
    created_at: str


class DeployHistory(BaseModel):
    id: str
    package_id: str
    robot_id: str
    target_device: str
    status: str = "deploying"  # "deploying", "deployed", "failed", "rolled_back"
    deployed_at: str
    notes: str = ""
