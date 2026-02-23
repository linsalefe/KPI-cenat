from sqlalchemy import Column, Integer, String, Boolean, Numeric, Date, Text, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    email = Column(String(150), unique=True, nullable=False, index=True)
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(150), nullable=False)
    senha_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # ceo, gestor, operacional
    setor = Column(String(50), nullable=False)  # marketing, comercial, direcao
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Produto(Base):
    __tablename__ = "produtos"

    id = Column(Integer, primary_key=True, index=True)
    tipo = Column(String(50), nullable=False)  # pos_graduacao, curso, evento
    nome = Column(String(200), nullable=False)
    valor = Column(Numeric(10, 2), nullable=True)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Canal(Base):
    __tablename__ = "canais"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    percentual_conv = Column(Numeric(5, 4), nullable=True)
    ativo = Column(Boolean, default=True)


class Meta(Base):
    __tablename__ = "metas"

    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    canal_id = Column(Integer, ForeignKey("canais.id"), nullable=True)
    mes = Column(Integer, nullable=False)
    ano = Column(Integer, nullable=False)
    meta_leads = Column(Integer, nullable=True)
    meta_cpl = Column(Numeric(10, 2), nullable=True)
    orcamento = Column(Numeric(12, 2), nullable=True)
    meta_vendas = Column(Integer, nullable=True)
    meta_receita = Column(Numeric(12, 2), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ResultadoMarketing(Base):
    __tablename__ = "resultados_marketing"

    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    canal_id = Column(Integer, ForeignKey("canais.id"), nullable=False)
    semana = Column(Integer, nullable=False)
    mes = Column(Integer, nullable=False)
    ano = Column(Integer, nullable=False)
    leads = Column(Integer, nullable=True)
    investimento = Column(Numeric(12, 2), nullable=True)
    cpl = Column(Numeric(10, 2), nullable=True)
    sessoes = Column(Integer, nullable=True)
    ctr = Column(Numeric(5, 4), nullable=True)
    cpc = Column(Numeric(10, 2), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class FunilComercial(Base):
    __tablename__ = "funil_comercial"

    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    semana = Column(Integer, nullable=False)
    mes = Column(Integer, nullable=False)
    ano = Column(Integer, nullable=False)
    leads_gerados = Column(Integer, nullable=True)
    ligacoes_qualif = Column(Integer, nullable=True)
    sql_reuniao_agendada = Column(Integer, nullable=True)
    reunioes_realizadas = Column(Integer, nullable=True)
    vendas = Column(Integer, nullable=True)
    receita = Column(Numeric(12, 2), nullable=True)
    perdas = Column(Integer, nullable=True)
    motivo_perda = Column(Text, nullable=True)
    vendedor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Evento(Base):
    __tablename__ = "eventos"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(300), nullable=False)
    meta_inscritos = Column(Integer, nullable=True)
    meta_receita = Column(Numeric(12, 2), nullable=True)
    valor_inscricao = Column(Numeric(10, 2), nullable=True)
    meta_cpl = Column(Numeric(10, 2), nullable=True)
    orcamento = Column(Numeric(12, 2), nullable=True)
    data_inicio = Column(Date, nullable=True)
    data_fim = Column(Date, nullable=True)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class InscricaoEvento(Base):
    __tablename__ = "inscricoes_eventos"

    id = Column(Integer, primary_key=True, index=True)
    evento_id = Column(Integer, ForeignKey("eventos.id"), nullable=False)
    data_registro = Column(Date, nullable=False)
    inscritos = Column(Integer, nullable=True)
    receita = Column(Numeric(12, 2), nullable=True)
    canal_id = Column(Integer, ForeignKey("canais.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
