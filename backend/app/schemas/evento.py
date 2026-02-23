from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class EventoCreate(BaseModel):
    nome: str
    meta_inscritos: Optional[int] = None
    meta_receita: Optional[float] = None
    valor_inscricao: Optional[float] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    data_inicio: Optional[date] = None
    data_fim: Optional[date] = None


class EventoUpdate(BaseModel):
    nome: Optional[str] = None
    meta_inscritos: Optional[int] = None
    meta_receita: Optional[float] = None
    valor_inscricao: Optional[float] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    data_inicio: Optional[date] = None
    data_fim: Optional[date] = None
    ativo: Optional[bool] = None


class EventoResponse(BaseModel):
    id: int
    nome: str
    meta_inscritos: Optional[int] = None
    meta_receita: Optional[float] = None
    valor_inscricao: Optional[float] = None
    meta_cpl: Optional[float] = None
    orcamento: Optional[float] = None
    data_inicio: Optional[date] = None
    data_fim: Optional[date] = None
    ativo: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class InscricaoEventoCreate(BaseModel):
    evento_id: int
    data_registro: date
    inscritos: Optional[int] = None
    receita: Optional[float] = None
    canal_id: Optional[int] = None


class InscricaoEventoUpdate(BaseModel):
    inscritos: Optional[int] = None
    receita: Optional[float] = None
    canal_id: Optional[int] = None


class InscricaoEventoResponse(BaseModel):
    id: int
    evento_id: int
    data_registro: date
    inscritos: Optional[int] = None
    receita: Optional[float] = None
    canal_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
