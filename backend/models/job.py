from __future__ import annotations

from pydantic import BaseModel


class JobCreate(BaseModel):
    robot_id: str
    name: str
    job_type: str = ""  # Task Type label or custom name
    category: str = "dexterous"  # "dexterous", "deformable", "contact_rich", "long_horizon", "custom"
    description: str = ""
    target_object: str = ""  # 대상 객체 (컵, 서랍, 나사 등)
    workspace: str = ""  # 작업 공간 (예: 80x60cm 테이블)
    success_criteria: str = ""  # 성공 기준
    environment_conditions: str = ""  # 환경 조건
    expected_duration: str = "30"  # 에피소드 제한시간 (초)
    reset_policy: str = "manual"  # "manual", "auto", "semi"
    difficulty_level: str = "medium"  # legacy
    priority: str = "medium"  # "low", "medium", "high", "critical"
    tags: list[str] = []  # 검색/분류용 태그
    additional_notes: str = ""  # 추가 메모
    created_by: str = ""  # 생성자
    is_template: bool = False
    template_id: str = ""


class JobUpdate(BaseModel):
    name: str | None = None
    job_type: str | None = None
    category: str | None = None
    description: str | None = None
    status: str | None = None
    target_object: str | None = None
    workspace: str | None = None
    success_criteria: str | None = None
    environment_conditions: str | None = None
    expected_duration: str | None = None
    reset_policy: str | None = None
    difficulty_level: str | None = None
    priority: str | None = None
    tags: list[str] | None = None
    additional_notes: str | None = None
    is_template: bool | None = None


class Job(BaseModel):
    id: str
    robot_id: str
    name: str
    job_type: str = ""
    category: str = "dexterous"
    description: str = ""
    target_object: str = ""
    workspace: str = ""
    success_criteria: str = ""
    environment_conditions: str = ""
    expected_duration: str = "30"
    reset_policy: str = "manual"
    difficulty_level: str = "medium"
    priority: str = "medium"
    tags: list[str] = []
    additional_notes: str = ""
    created_by: str = ""
    is_template: bool = False
    template_id: str = ""
    status: str = "created"
    progress: dict = {}
    teleop_session_count: int = 0
    dataset_count: int = 0
    experiment_count: int = 0
    created_at: str = ""
    updated_at: str = ""
