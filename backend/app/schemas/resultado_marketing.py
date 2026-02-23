from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ResultadoMarketingCreate(BaseModel):
    produto_id: int
    canal_id: int
    semana: int
    mes: int
    ano: int
    leads: Optional[int] = None
    investimento: Optional[float] = None
    cpl: Optional[float] = None
    sessoes: Optional[int] = None
    ctr: Optional[float] = None
    cpc: Optional[float] = None


class ResultadoMarketingUpdate(BaseModel):
    leads: Optional[int] = None
    investimento: Optional[float] = None
    cpl: Optional[float] = None
    sessoes: Optional[int] = None
    ctr: Optional[float] = None
    cpc: Optional[float] = None


class ResultadoMarketingResponse(BaseModel):
    id: int
    produto_id: int
    canal_id: int
    semana: int
    mes: int
    ano: int
    leads: Optional[int] = None
    investimento: Optional[float] = None
    cpl: Optional[float] = None
    sessoes: Optional[int] = None
    ctr: Optional[float] = None
    cpc: Optional[float] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
