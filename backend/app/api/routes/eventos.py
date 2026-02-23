from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, Evento, InscricaoEvento
from app.schemas.evento import (
    EventoCreate, EventoUpdate, EventoResponse,
    InscricaoEventoCreate, InscricaoEventoUpdate, InscricaoEventoResponse
)

router = APIRouter(prefix="/api/eventos", tags=["Eventos"])


@router.get("/", response_model=List[EventoResponse])
def listar_eventos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Evento).all()


@router.post("/", response_model=EventoResponse, status_code=status.HTTP_201_CREATED)
def criar_evento(
    data: EventoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    evento = Evento(**data.model_dump())
    db.add(evento)
    db.commit()
    db.refresh(evento)
    return evento


@router.put("/{evento_id}", response_model=EventoResponse)
def atualizar_evento(
    evento_id: int,
    data: EventoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    if not evento:
        raise HTTPException(status_code=404, detail="Evento nao encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(evento, field, value)

    db.commit()
    db.refresh(evento)
    return evento


@router.delete("/{evento_id}")
def desativar_evento(
    evento_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    evento = db.query(Evento).filter(Evento.id == evento_id).first()
    if not evento:
        raise HTTPException(status_code=404, detail="Evento nao encontrado")

    evento.ativo = False
    db.commit()
    return {"detail": "Evento desativado com sucesso"}


@router.get("/{evento_id}/inscricoes", response_model=List[InscricaoEventoResponse])
def listar_inscricoes(
    evento_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(InscricaoEvento).filter(InscricaoEvento.evento_id == evento_id).all()


@router.post("/inscricoes", response_model=InscricaoEventoResponse, status_code=status.HTTP_201_CREATED)
def criar_inscricao(
    data: InscricaoEventoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    evento = db.query(Evento).filter(Evento.id == data.evento_id).first()
    if not evento:
        raise HTTPException(status_code=404, detail="Evento nao encontrado")

    inscricao = InscricaoEvento(**data.model_dump())
    db.add(inscricao)
    db.commit()
    db.refresh(inscricao)
    return inscricao


@router.put("/inscricoes/{inscricao_id}", response_model=InscricaoEventoResponse)
def atualizar_inscricao(
    inscricao_id: int,
    data: InscricaoEventoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor", "operacional"))
):
    inscricao = db.query(InscricaoEvento).filter(InscricaoEvento.id == inscricao_id).first()
    if not inscricao:
        raise HTTPException(status_code=404, detail="Inscricao nao encontrada")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(inscricao, field, value)

    db.commit()
    db.refresh(inscricao)
    return inscricao
