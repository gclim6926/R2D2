from __future__ import annotations

from pydantic import BaseModel


class PipelineStep(BaseModel):
    id: str
    type: str  # "teleop", "sdg", "training", "validation", "deploy"
    label: str = ""
    config: dict = {}
    depends_on: list[str] = []


class PipelineCreate(BaseModel):
    name: str
    robot_id: str
    steps: list[PipelineStep]
    auto_trigger: dict | None = None
    description: str = ""


class PipelineUpdate(BaseModel):
    name: str | None = None
    steps: list[PipelineStep] | None = None
    auto_trigger: dict | None = None
    description: str | None = None


class Pipeline(BaseModel):
    id: str
    robot_id: str
    name: str
    steps: list[PipelineStep]
    auto_trigger: dict | None = None
    description: str
    status: str = "draft"  # "draft", "active", "paused"
    created_at: str
    updated_at: str


class PipelineRun(BaseModel):
    id: str
    pipeline_id: str
    status: str = "running"  # "running", "completed", "failed", "cancelled"
    step_statuses: dict = {}  # {step_id: {"status": "...", "started_at": "...", "completed_at": "..."}}
    started_at: str
    completed_at: str | None = None


class GapAnalyzeRequest(BaseModel):
    robot_id: str
    model_id: str
    sim_results: dict = {}
    real_results: dict = {}
    description: str = ""


class GapReport(BaseModel):
    id: str
    robot_id: str
    model_id: str
    sim_task_success_rate: float = 0.0
    real_task_success_rate: float = 0.0
    gap_score: float = 0.0
    transfer_score: float = 0.0
    trajectory_gap: float = 0.0
    force_torque_gap: float = 0.0
    details: dict = {}
    recommendations: list[str] = []
    created_at: str
