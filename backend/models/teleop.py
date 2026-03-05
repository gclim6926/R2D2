from __future__ import annotations

from pydantic import BaseModel


class TeleopSessionCreate(BaseModel):
    robot_id: str
    job_id: str = ""
    device_type: str = "hmd"  # "hmd", "vision_pro", "motion_glove"
    task_name: str
    description: str = ""


class TeleopSession(BaseModel):
    id: str
    robot_id: str
    job_id: str = ""
    device_type: str
    task_name: str
    description: str
    status: str = "recording"  # "recording", "completed", "failed"
    frame_count: int = 0
    duration_sec: float = 0.0
    created_at: str
    updated_at: str


class TeleopDatasetCreate(BaseModel):
    robot_id: str
    session_ids: list[str]
    name: str
    format: str = "parquet"  # "parquet", "hdf5"
    description: str = ""


class TeleopDataset(BaseModel):
    id: str
    robot_id: str
    session_ids: list[str]
    name: str
    format: str
    description: str
    total_frames: int = 0
    size_mb: float = 0.0
    status: str = "created"  # "created", "processing", "ready", "failed"
    created_at: str
