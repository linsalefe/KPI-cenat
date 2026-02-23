from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    nome: str
    email: EmailStr
    senha: str
    role: str  # ceo, gestor, operacional
    setor: str  # marketing, comercial, direcao


class UserUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    setor: Optional[str] = None
    ativo: Optional[bool] = None


class UserResponse(BaseModel):
    id: int
    nome: str
    email: str
    role: str
    setor: str
    ativo: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
