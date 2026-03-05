from __future__ import annotations

from pydantic import BaseModel


class ExperimentCreate(BaseModel):
    robot_id: str
    name: str
    model_type: str = "act"  # "act", "diffusion_policy", "vla"
    dataset_ids: list[str] = []
    hyperparameters: dict = {}
    gpu_type: str = "A100"
    description: str = ""


class ExperimentUpdate(BaseModel):
    name: str | None = None
    model_type: str | None = None
    dataset_ids: list[str] | None = None
    hyperparameters: dict | None = None
    gpu_type: str | None = None
    description: str | None = None


class Experiment(BaseModel):
    id: str
    robot_id: str
    name: str
    model_type: str
    dataset_ids: list[str]
    hyperparameters: dict
    gpu_type: str
    description: str
    status: str = "created"  # "created", "queued", "training", "completed", "failed", "stopped"
    metrics: dict = {}  # {"loss": [...], "reward": [...], "success_rate": [...]}
    best_checkpoint: str | None = None
    epoch: int = 0
    total_epochs: int = 0
    created_at: str
    updated_at: str


class TrainedModel(BaseModel):
    id: str
    experiment_id: str
    robot_id: str
    name: str
    model_type: str
    checkpoint_path: str
    metrics: dict = {}
    version: str = "1.0"
    created_at: str


class ValidationRunRequest(BaseModel):
    model_id: str
    robot_id: str
    scenario: str = "default"
    num_episodes: int = 10
    task_configs: list[dict] = []


class ValidationResult(BaseModel):
    id: str
    model_id: str
    robot_id: str
    scenario: str
    status: str = "running"  # "running", "completed", "failed"
    task_success_rate: float = 0.0
    avg_trajectory_error: float = 0.0
    episodes: list[dict] = []
    created_at: str
