from __future__ import annotations

from pydantic import BaseModel


# --- Fleet Management ---

class FleetDeployRequest(BaseModel):
    model_id: str
    robot_ids: list[str]
    strategy: str = "rolling"  # "rolling", "simultaneous", "canary"
    description: str = ""


class FleetDeployment(BaseModel):
    id: str
    model_id: str
    robot_ids: list[str]
    strategy: str
    description: str
    status: str = "pending"  # "pending", "deploying", "completed", "failed"
    device_statuses: dict = {}  # {robot_id: {"status": "...", "success_rate": ...}}
    created_at: str
    completed_at: str | None = None


class FleetStatus(BaseModel):
    robot_id: str
    robot_name: str
    status: str = "idle"  # "idle", "running", "error", "offline"
    current_model: str | None = None
    success_rate: float = 0.0
    total_runs: int = 0
    error_count: int = 0
    last_active: str | None = None


# --- Continuous Learning ---

class RetrainPolicy(BaseModel):
    job_id: str
    robot_id: str
    auto_retrain: bool = False
    success_threshold: float = 0.7
    min_failure_episodes: int = 50
    max_retrain_per_week: int = 3
    base_model_id: str | None = None


class RetrainTrigger(BaseModel):
    id: str
    job_id: str
    robot_id: str
    policy: dict = {}
    trigger_reason: str = ""
    failure_episode_count: int = 0
    current_success_rate: float = 0.0
    status: str = "pending"  # "pending", "approved", "training", "completed", "skipped"
    new_experiment_id: str | None = None
    created_at: str


# --- Feedback Loop ---

class FeedbackConfig(BaseModel):
    job_id: str
    robot_id: str
    auto_collect_failures: bool = True
    auto_collect_edge_cases: bool = True
    auto_collect_successes: bool = False
    edge_case_threshold: float = 0.6


class FeedbackEntry(BaseModel):
    id: str
    job_id: str
    robot_id: str
    episode_type: str = "failure"  # "failure", "edge_case", "success"
    episode_data: dict = {}
    auto_label: str = ""
    status: str = "pending"  # "pending", "reviewed", "sent_to_training", "discarded"
    created_at: str
