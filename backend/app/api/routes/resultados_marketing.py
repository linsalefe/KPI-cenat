from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, ResultadoMarketing, Produto, Canal
from app.schemas.resultado_marketing import ResultadoMarketingCreate, ResultadoMarketingUpdate, ResultadoMarketingResponse

router = APIRouter(prefix="/api/resultados-marketing", tags=["Resultados Marketing"])


@router.get("/", response_model=List[ResultadoMarketingResponse])
def listar_resultados(
    produto_id: Optional[int] = Query(None),
    canal_id: Optional[int] = Query(None),
    mes: Optional[int] = Query(None),
    ano: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(ResultadoMarketing)
    if produto_id:
        query = query.filter(ResultadoMarketing.produto_id == produto_id)
    if canal_id:
        query = query.filter(ResultadoMarketing.canal_id == canal_id)
    if mes:
        query = query.filter(ResultadoMarketing.mes == mes)
    if ano:
        query = query.filter(ResultadoMarketing.ano == ano)
    return query.all()


@router.post("/", response_model=ResultadoMarketingResponse, status_code=status.HTTP_201_CREATED)
def criar_resultado(
    data: ResultadoMarketingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    produto = db.query(Produto).filter(Produto.id == data.produto_id).first()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto nao encontrado")

    canal = db.query(Canal).filter(Canal.id == data.canal_id).first()
    if not canal:
        raise HTTPException(status_code=404, detail="Canal nao encontrado")

    resultado = ResultadoMarketing(**data.model_dump(), created_by=current_user.id)
    db.add(resultado)
    db.commit()
    db.refresh(resultado)
    return resultado


@router.put("/{resultado_id}", response_model=ResultadoMarketingResponse)
def atualizar_resultado(
    resultado_id: int,
    data: ResultadoMarketingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    resultado = db.query(ResultadoMarketing).filter(ResultadoMarketing.id == resultado_id).first()
    if not resultado:
        raise HTTPException(status_code=404, detail="Resultado nao encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(resultado, field, value)

    db.commit()
    db.refresh(resultado)
    return resultado


@router.delete("/{resultado_id}")
def deletar_resultado(
    resultado_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    resultado = db.query(ResultadoMarketing).filter(ResultadoMarketing.id == resultado_id).first()
    if not resultado:
        raise HTTPException(status_code=404, detail="Resultado nao encontrado")

    db.delete(resultado)
    db.commit()
    return {"detail": "Resultado removido com sucesso"}
