from pydantic import BaseModel
from typing import Optional


class CanalCreate(BaseModel):
    nome: str
    percentual_conv: Optional[float] = None


class CanalUpdate(BaseModel):
    nome: Optional[str] = None
    percentual_conv: Optional[float] = None
    ativo: Optional[bool] = None


class CanalResponse(BaseModel):
    id: int
    nome: str
    percentual_conv: Optional[float] = None
    ativo: bool

    class Config:
        from_attributes = True
