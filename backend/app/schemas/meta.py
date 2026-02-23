from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MetaCreate(BaseModel):
    produto_id: int
    canal_id: Optional[int] = None
    mes: int
    ano: int
    meta_leads: Optional[int] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    meta_vendas: Optional[int] = None
    meta_receita: Optional[float] = None


class MetaUpdate(BaseModel):
    meta_leads: Optional[int] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    meta_vendas: Optional[int] = None
    meta_receita: Optional[float] = None


class MetaResponse(BaseModel):
    id: int
    produto_id: int
    canal_id: Optional[int] = None
    mes: int
    ano: int
    meta_leads: Optional[int] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    meta_vendas: Optional[int] = None
    meta_receita: Optional[float] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
