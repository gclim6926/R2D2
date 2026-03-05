from __future__ import annotations

from pydantic import BaseModel


# --- Data Cleaning ---

class CleaningConfig(BaseModel):
    remove_outliers: bool = True
    outlier_threshold: float = 3.0  # standard deviations
    remove_duplicates: bool = True
    duplicate_threshold: float = 0.95
    fix_missing: bool = True
    interpolation_method: str = "linear"  # "linear", "nearest", "cubic"
    remove_short_episodes: bool = True
    min_episode_length: int = 10


class CleaningRequest(BaseModel):
    job_id: str
    robot_id: str
    dataset_ids: list[str] = []
    config: CleaningConfig = CleaningConfig()


class CleaningResult(BaseModel):
    id: str
    job_id: str
    robot_id: str
    status: str = "pending"  # "pending", "processing", "completed", "failed"
    config: dict = {}
    original_episodes: int = 0
    cleaned_episodes: int = 0
    removed_episodes: int = 0
    issues_found: dict = {}  # {"joint_anomaly": 12, "frame_drop": 5, ...}
    created_at: str
    completed_at: str | None = None


# --- Image Normalization ---

class NormalizationConfig(BaseModel):
    preset: str = "imagenet"  # "imagenet", "clip", "custom"
    resolution: list[int] = [224, 224]
    color_space: str = "rgb"  # "rgb", "bgr", "gray"
    augmentation: dict = {
        "random_crop": False,
        "color_jitter": False,
        "random_rotation": False,
        "intensity": 0.5,
    }
    custom_mean: list[float] | None = None
    custom_std: list[float] | None = None


class NormalizationRequest(BaseModel):
    job_id: str
    robot_id: str
    config: NormalizationConfig = NormalizationConfig()


class NormalizationResult(BaseModel):
    id: str
    job_id: str
    robot_id: str
    status: str = "pending"
    config: dict = {}
    processed_images: int = 0
    total_images: int = 0
    created_at: str
    completed_at: str | None = None


# --- Action Chunking ---

class ChunkingConfig(BaseModel):
    chunk_size: int = 100
    prediction_horizon: int = 16
    observation_window: int = 2
    temporal_ensemble: bool = True
    smoothing_factor: float = 0.01
    action_dim: int = 7


class ChunkingRequest(BaseModel):
    job_id: str
    robot_id: str
    config: ChunkingConfig = ChunkingConfig()


class ChunkingResult(BaseModel):
    id: str
    job_id: str
    robot_id: str
    status: str = "pending"
    config: dict = {}
    original_steps: int = 0
    chunked_sequences: int = 0
    created_at: str
    completed_at: str | None = None
