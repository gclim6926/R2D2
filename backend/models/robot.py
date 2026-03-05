from __future__ import annotations

from pydantic import BaseModel


class RobotCreate(BaseModel):
    name: str
    type: str = "arm"  # "arm", "humanoid", "mobile"
    manufacturer: str = ""
    location: str = ""
    manager: str = ""
    description: str = ""
    urdf_path: str | None = None
    ip_address: str = ""
    port: int | None = None
    serial_number: str = ""
    model: str = ""
    firmware_version: str = ""
    status: str = "offline"


class RobotUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    manufacturer: str | None = None
    location: str | None = None
    manager: str | None = None
    description: str | None = None
    urdf_path: str | None = None
    ip_address: str | None = None
    port: int | None = None
    serial_number: str | None = None
    model: str | None = None
    firmware_version: str | None = None
    status: str | None = None


class Robot(BaseModel):
    id: str
    name: str
    type: str
    manufacturer: str
    location: str = ""
    manager: str = ""
    description: str
    urdf_path: str | None = None
    usd_asset_id: str | None = None
    ip_address: str = ""
    port: int | None = None
    serial_number: str = ""
    model: str = ""
    firmware_version: str = ""
    status: str = "offline"  # "online", "offline", "busy", "maintenance", "error"
    created_at: str
    updated_at: str
