from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FunilComercialCreate(BaseModel):
    produto_id: int
    semana: int
    mes: int
    ano: int
    leads_gerados: Optional[int] = None
    ligacoes_qualif: Optional[int] = None
    sql_reuniao_agendada: Optional[int] = None
    reunioes_realizadas: Optional[int] = None
    vendas: Optional[int] = None
    receita: Optional[float] = None
    perdas: Optional[int] = None
    motivo_perda: Optional[str] = None
    vendedor_id: Optional[int] = None


class FunilComercialUpdate(BaseModel):
    leads_gerados: Optional[int] = None
    ligacoes_qualif: Optional[int] = None
    sql_reuniao_agendada: Optional[int] = None
    reunioes_realizadas: Optional[int] = None
    vendas: Optional[int] = None
    receita: Optional[float] = None
    perdas: Optional[int] = None
    motivo_perda: Optional[str] = None


class FunilComercialResponse(BaseModel):
    id: int
    produto_id: int
    semana: int
    mes: int
    ano: int
    leads_gerados: Optional[int] = None
    ligacoes_qualif: Optional[int] = None
    sql_reuniao_agendada: Optional[int] = None
    reunioes_realizadas: Optional[int] = None
    vendas: Optional[int] = None
    receita: Optional[float] = None
    perdas: Optional[int] = None
    motivo_perda: Optional[str] = None
    vendedor_id: Optional[int] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
