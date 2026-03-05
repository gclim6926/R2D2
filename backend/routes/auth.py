from fastapi import APIRouter, Depends

from ..auth import get_current_user, login_user, register_user
from ..models.user import UserLogin, UserRegister

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register")
async def register(data: UserRegister):
    user = register_user(data.email, data.password, data.name)
    return user


@router.post("/login")
async def login(data: UserLogin):
    result = login_user(data.email, data.password)
    return result


@router.get("/me")
async def me(user=Depends(get_current_user)):
    return {k: v for k, v in user.items() if k != "password"}
