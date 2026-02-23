from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ProdutoCreate(BaseModel):
    tipo: str  # pos_graduacao, curso, evento
    nome: str
    valor: Optional[float] = None


class ProdutoUpdate(BaseModel):
    tipo: Optional[str] = None
    nome: Optional[str] = None
    valor: Optional[float] = None
    ativo: Optional[bool] = None


class ProdutoResponse(BaseModel):
    id: int
    tipo: str
    nome: str
    valor: Optional[float] = None
    ativo: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
