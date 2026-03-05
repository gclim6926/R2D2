from __future__ import annotations

from pydantic import BaseModel


class URDFConvertRequest(BaseModel):
    robot_id: str
    urdf_path: str
    include_materials: bool = True
    include_textures: bool = True


class URDFConvertJob(BaseModel):
    id: str
    robot_id: str
    urdf_path: str
    status: str = "queued"  # "queued", "converting", "completed", "failed"
    usd_path: str | None = None
    error: str | None = None
    created_at: str
    updated_at: str


class RetargetConfig(BaseModel):
    robot_id: str
    source_type: str = "human"  # "human", "robot"
    ik_solver: str = "ccd"  # "ccd", "fabrik", "analytical"
    joint_mapping: dict = {}
    constraints: dict = {}


class SynthDataGenRequest(BaseModel):
    robot_id: str
    dataset_name: str
    source_dataset_id: str
    num_variations: int = 100
    randomization: dict = {}  # {"lighting": True, "texture": True, "physics": True}
    mimic_config: dict = {}


class SynthDataGenJob(BaseModel):
    id: str
    robot_id: str
    dataset_name: str
    status: str = "queued"  # "queued", "generating", "completed", "failed"
    progress: float = 0.0
    total_samples: int = 0
    generated_samples: int = 0
    output_dataset_id: str | None = None
    created_at: str
    updated_at: str


class USDAsset(BaseModel):
    id: str
    robot_id: str
    name: str
    usd_path: str
    has_materials: bool = False
    has_textures: bool = False
    created_at: str
