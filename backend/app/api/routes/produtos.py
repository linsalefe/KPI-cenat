from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.models import User, Produto
from app.schemas.produto import ProdutoCreate, ProdutoUpdate, ProdutoResponse

router = APIRouter(prefix="/api/produtos", tags=["Produtos"])


@router.get("/", response_model=List[ProdutoResponse])
def listar_produtos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Produto).all()


@router.post("/", response_model=ProdutoResponse, status_code=status.HTTP_201_CREATED)
def criar_produto(
    data: ProdutoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    produto = Produto(
        tipo=data.tipo,
        nome=data.nome,
        valor=data.valor,
    )
    db.add(produto)
    db.commit()
    db.refresh(produto)
    return produto


@router.put("/{produto_id}", response_model=ProdutoResponse)
def atualizar_produto(
    produto_id: int,
    data: ProdutoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto nao encontrado")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(produto, field, value)

    db.commit()
    db.refresh(produto)
    return produto


@router.delete("/{produto_id}")
def desativar_produto(
    produto_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("ceo", "gestor"))
):
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto nao encontrado")

    produto.ativo = False
    db.commit()
    return {"detail": "Produto desativado com sucesso"}
