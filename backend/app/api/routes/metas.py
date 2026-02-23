from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, Meta, Produto
from app.schemas.meta import MetaCreate, MetaUpdate, MetaResponse

router = APIRouter(prefix="/api/metas", tags=["Metas"])


@router.get("/", response_model=List[MetaResponse])
def listar_metas(
    produto_id: Optional[int] = Query(None),
    mes: Optional[int] = Query(None),
    ano: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Meta)
    if produto_id:
        query = query.filter(Meta.produto_id == produto_id)
    if mes:
        query = query.filter(Meta.mes == mes)
    if ano:
        query = query.filter(Meta.ano == ano)
    return query.all()


@router.post("/", response_model=MetaResponse, status_code=status.HTTP_201_CREATED)
def criar_meta(
    data: MetaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    produto = db.query(Produto).filter(Produto.id == data.produto_id).first()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto nao encontrado")

    meta = Meta(**data.model_dump())
    db.add(meta)
    db.commit()
    db.refresh(meta)
    return meta


@router.put("/{meta_id}", response_model=MetaResponse)
def atualizar_meta(
    meta_id: int,
    data: MetaUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    meta = db.query(Meta).filter(Meta.id == meta_id).first()
    if not meta:
        raise HTTPException(status_code=404, detail="Meta nao encontrada")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(meta, field, value)

    db.commit()
    db.refresh(meta)
    return meta


@router.delete("/{meta_id}")
def deletar_meta(
    meta_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    meta = db.query(Meta).filter(Meta.id == meta_id).first()
    if not meta:
        raise HTTPException(status_code=404, detail="Meta nao encontrada")

    db.delete(meta)
    db.commit()
    return {"detail": "Meta removida com sucesso"}
