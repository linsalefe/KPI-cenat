from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import hash_password, get_current_user, require_role
from app.models.models import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse

router = APIRouter(prefix="/api/users", tags=["Usuários"])


@router.get("/", response_model=List[UserResponse])
def listar_usuarios(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo"))
):
    return db.query(User).all()


@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def criar_usuario(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo"))
):
    existe = db.query(User).filter(User.email == data.email).first()
    if existe:
        raise HTTPException(status_code=400, detail="Email já cadastrado")

    user = User(
        nome=data.nome,
        email=data.email,
        senha_hash=hash_password(data.senha),
        role=data.role,
        setor=data.setor,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}", response_model=UserResponse)
def atualizar_usuario(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo"))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}")
def desativar_usuario(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo"))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    user.ativo = False
    db.commit()
    return {"detail": "Usuário desativado com sucesso"}


@router.get("/me", response_model=UserResponse)
def meu_perfil(current_user: User = Depends(get_current_user)):
    return current_user
