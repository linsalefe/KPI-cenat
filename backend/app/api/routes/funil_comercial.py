from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, FunilComercial
from app.schemas.funil_comercial import FunilComercialCreate, FunilComercialUpdate, FunilComercialResponse

router = APIRouter(prefix="/api/funil-comercial", tags=["Funil Comercial"])


@router.get("/", response_model=List[FunilComercialResponse])
def listar_funil(
    produto_id: Optional[int] = Query(None),
    mes: Optional[int] = Query(None),
    ano: Optional[int] = Query(None),
    vendedor_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(FunilComercial)
    if produto_id:
        query = query.filter(FunilComercial.produto_id == produto_id)
    if mes:
        query = query.filter(FunilComercial.mes == mes)
    if ano:
        query = query.filter(FunilComercial.ano == ano)
    if vendedor_id:
        query = query.filter(FunilComercial.vendedor_id == vendedor_id)
    return query.all()


@router.get("/vendedores")
def listar_vendedores(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vendedores = db.query(User).filter(User.setor == "comercial", User.ativo == True).all()
    return [{"id": v.id, "nome": v.nome} for v in vendedores]


@router.post("/", response_model=FunilComercialResponse, status_code=status.HTTP_201_CREATED)
def criar_funil(
    data: FunilComercialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    registro = FunilComercial(**data.model_dump(), created_by=current_user.id)
    db.add(registro)
    db.commit()
    db.refresh(registro)
    return registro


@router.put("/{registro_id}", response_model=FunilComercialResponse)
def atualizar_funil(
    registro_id: int,
    data: FunilComercialUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    registro = db.query(FunilComercial).filter(FunilComercial.id == registro_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Registro nao encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(registro, field, value)

    db.commit()
    db.refresh(registro)
    return registro


@router.delete("/{registro_id}")
def deletar_funil(
    registro_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    registro = db.query(FunilComercial).filter(FunilComercial.id == registro_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Registro nao encontrado")

    db.delete(registro)
    db.commit()
    return {"detail": "Registro removido com sucesso"}
