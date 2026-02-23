from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, Canal
from app.schemas.canal import CanalCreate, CanalUpdate, CanalResponse

router = APIRouter(prefix="/api/canais", tags=["Canais"])


@router.get("/", response_model=List[CanalResponse])
def listar_canais(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Canal).all()


@router.post("/", response_model=CanalResponse, status_code=status.HTTP_201_CREATED)
def criar_canal(
    data: CanalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    canal = Canal(nome=data.nome, percentual_conv=data.percentual_conv)
    db.add(canal)
    db.commit()
    db.refresh(canal)
    return canal


@router.put("/{canal_id}", response_model=CanalResponse)
def atualizar_canal(
    canal_id: int,
    data: CanalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    canal = db.query(Canal).filter(Canal.id == canal_id).first()
    if not canal:
        raise HTTPException(status_code=404, detail="Canal nao encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(canal, field, value)

    db.commit()
    db.refresh(canal)
    return canal


@router.delete("/{canal_id}")
def desativar_canal(
    canal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    canal = db.query(Canal).filter(Canal.id == canal_id).first()
    if not canal:
        raise HTTPException(status_code=404, detail="Canal nao encontrado")

    canal.ativo = False
    db.commit()
    return {"detail": "Canal desativado com sucesso"}
