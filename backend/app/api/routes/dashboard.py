from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import (
    User, ResultadoMarketing, FunilComercial, Meta,
    Evento, InscricaoEvento, Produto, Canal
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/estrategico")
def dashboard_estrategico(
    mes: Optional[int] = Query(None),
    ano: int = Query(2026),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Filtros base
    filt_mkt = [ResultadoMarketing.ano == ano]
    filt_funil = [FunilComercial.ano == ano]
    filt_meta = [Meta.ano == ano]
    if mes:
        filt_mkt.append(ResultadoMarketing.mes == mes)
        filt_funil.append(FunilComercial.mes == mes)
        filt_meta.append(Meta.mes == mes)

    # Receita total (funil)
    receita_total = db.query(func.sum(FunilComercial.receita)).filter(*filt_funil).scalar() or 0

    # Vendas totais
    vendas_total = db.query(func.sum(FunilComercial.vendas)).filter(*filt_funil).scalar() or 0

    # Investimento total (marketing)
    investimento_total = db.query(func.sum(ResultadoMarketing.investimento)).filter(*filt_mkt).scalar() or 0

    # Leads totais (marketing)
    leads_total = db.query(func.sum(ResultadoMarketing.leads)).filter(*filt_mkt).scalar() or 0

    # CAC
    cac = round(float(investimento_total) / vendas_total, 2) if vendas_total > 0 else 0

    # Ticket medio
    ticket_medio = round(float(receita_total) / vendas_total, 2) if vendas_total > 0 else 0

    # ROI
    roi = round(((float(receita_total) - float(investimento_total)) / float(investimento_total)) * 100, 2) if investimento_total > 0 else 0

    # CPL medio
    cpl_medio = round(float(investimento_total) / leads_total, 2) if leads_total > 0 else 0

    # Metas
    meta_receita = db.query(func.sum(Meta.meta_receita)).filter(*filt_meta).scalar() or 0
    meta_leads = db.query(func.sum(Meta.meta_leads)).filter(*filt_meta).scalar() or 0
    meta_vendas = db.query(func.sum(Meta.meta_vendas)).filter(*filt_meta).scalar() or 0

    # Receita por mes (para grafico)
    receita_por_mes = db.query(
        FunilComercial.mes,
        func.sum(FunilComercial.receita).label('receita'),
        func.sum(FunilComercial.vendas).label('vendas')
    ).filter(FunilComercial.ano == ano).group_by(FunilComercial.mes).order_by(FunilComercial.mes).all()

    meses_nome = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    grafico_receita = [{"mes": meses_nome[r.mes], "receita": float(r.receita or 0), "vendas": int(r.vendas or 0)} for r in receita_por_mes]

    # Investimento por mes
    invest_por_mes = db.query(
        ResultadoMarketing.mes,
        func.sum(ResultadoMarketing.investimento).label('investimento'),
        func.sum(ResultadoMarketing.leads).label('leads')
    ).filter(ResultadoMarketing.ano == ano).group_by(ResultadoMarketing.mes).order_by(ResultadoMarketing.mes).all()

    grafico_investimento = [{"mes": meses_nome[r.mes], "investimento": float(r.investimento or 0), "leads": int(r.leads or 0)} for r in invest_por_mes]

    return {
        "receita_total": float(receita_total),
        "vendas_total": int(vendas_total),
        "investimento_total": float(investimento_total),
        "leads_total": int(leads_total),
        "cac": cac,
        "ticket_medio": ticket_medio,
        "roi": roi,
        "cpl_medio": cpl_medio,
        "meta_receita": float(meta_receita),
        "meta_leads": int(meta_leads),
        "meta_vendas": int(meta_vendas),
        "grafico_receita": grafico_receita,
        "grafico_investimento": grafico_investimento,
    }


@router.get("/tatico")
def dashboard_tatico(
    mes: Optional[int] = Query(None),
    ano: int = Query(2026),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    filt = [ResultadoMarketing.ano == ano]
    if mes:
        filt.append(ResultadoMarketing.mes == mes)

    # Performance por canal
    por_canal = db.query(
        Canal.nome,
        func.sum(ResultadoMarketing.leads).label('leads'),
        func.sum(ResultadoMarketing.investimento).label('investimento'),
    ).join(Canal, ResultadoMarketing.canal_id == Canal.id).filter(*filt).group_by(Canal.nome).all()

    canais_data = [{
        "canal": r.nome,
        "leads": int(r.leads or 0),
        "investimento": float(r.investimento or 0),
        "cpl": round(float(r.investimento or 0) / int(r.leads), 2) if r.leads and r.leads > 0 else 0
    } for r in por_canal]

    # Performance por produto
    por_produto = db.query(
        Produto.nome,
        func.sum(ResultadoMarketing.leads).label('leads'),
        func.sum(ResultadoMarketing.investimento).label('investimento'),
    ).join(Produto, ResultadoMarketing.produto_id == Produto.id).filter(*filt).group_by(Produto.nome).all()

    produtos_data = [{
        "produto": r.nome,
        "leads": int(r.leads or 0),
        "investimento": float(r.investimento or 0),
        "cpl": round(float(r.investimento or 0) / int(r.leads), 2) if r.leads and r.leads > 0 else 0
    } for r in por_produto]

    # Funil consolidado
    filt_funil = [FunilComercial.ano == ano]
    if mes:
        filt_funil.append(FunilComercial.mes == mes)

    funil = db.query(
        func.sum(FunilComercial.leads_gerados).label('leads'),
        func.sum(FunilComercial.ligacoes_qualif).label('qualif'),
        func.sum(FunilComercial.sql_reuniao_agendada).label('agendadas'),
        func.sum(FunilComercial.reunioes_realizadas).label('realizadas'),
        func.sum(FunilComercial.vendas).label('vendas'),
    ).filter(*filt_funil).first()

    funil_data = {
        "leads": int(funil.leads or 0),
        "qualificacao": int(funil.qualif or 0),
        "agendadas": int(funil.agendadas or 0),
        "realizadas": int(funil.realizadas or 0),
        "vendas": int(funil.vendas or 0),
    }

    # Taxas de conversao
    taxas = {}
    if funil_data["leads"] > 0:
        taxas["lead_qualif"] = round(funil_data["qualificacao"] / funil_data["leads"] * 100, 1)
    if funil_data["qualificacao"] > 0:
        taxas["qualif_agendada"] = round(funil_data["agendadas"] / funil_data["qualificacao"] * 100, 1)
    if funil_data["agendadas"] > 0:
        taxas["agendada_realizada"] = round(funil_data["realizadas"] / funil_data["agendadas"] * 100, 1)
    if funil_data["realizadas"] > 0:
        taxas["realizada_venda"] = round(funil_data["vendas"] / funil_data["realizadas"] * 100, 1)
    if funil_data["leads"] > 0:
        taxas["lead_venda"] = round(funil_data["vendas"] / funil_data["leads"] * 100, 1)

    return {
        "canais": canais_data,
        "produtos": produtos_data,
        "funil": funil_data,
        "taxas_conversao": taxas,
    }


@router.get("/operacional")
def dashboard_operacional(
    mes: Optional[int] = Query(None),
    ano: int = Query(2026),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    filt = [FunilComercial.ano == ano]
    if mes:
        filt.append(FunilComercial.mes == mes)

    # Funil por produto
    por_produto = db.query(
        Produto.nome,
        func.sum(FunilComercial.leads_gerados).label('leads'),
        func.sum(FunilComercial.ligacoes_qualif).label('qualif'),
        func.sum(FunilComercial.sql_reuniao_agendada).label('agendadas'),
        func.sum(FunilComercial.reunioes_realizadas).label('realizadas'),
        func.sum(FunilComercial.vendas).label('vendas'),
        func.sum(FunilComercial.receita).label('receita'),
    ).join(Produto, FunilComercial.produto_id == Produto.id).filter(*filt).group_by(Produto.nome).all()

    produtos_funil = [{
        "produto": r.nome,
        "leads": int(r.leads or 0),
        "qualificacao": int(r.qualif or 0),
        "agendadas": int(r.agendadas or 0),
        "realizadas": int(r.realizadas or 0),
        "vendas": int(r.vendas or 0),
        "receita": float(r.receita or 0),
        "taxa_conversao": round(int(r.vendas or 0) / int(r.leads) * 100, 1) if r.leads and r.leads > 0 else 0
    } for r in por_produto]

    # Metas vs Resultado por produto
    filt_meta = [Meta.ano == ano]
    if mes:
        filt_meta.append(Meta.mes == mes)

    metas_prod = db.query(
        Produto.nome,
        func.sum(Meta.meta_leads).label('meta_leads'),
        func.sum(Meta.meta_vendas).label('meta_vendas'),
        func.sum(Meta.meta_receita).label('meta_receita'),
    ).join(Produto, Meta.produto_id == Produto.id).filter(*filt_meta).group_by(Produto.nome).all()

    metas_map = {m.nome: {"meta_leads": int(m.meta_leads or 0), "meta_vendas": int(m.meta_vendas or 0), "meta_receita": float(m.meta_receita or 0)} for m in metas_prod}

    for p in produtos_funil:
        meta = metas_map.get(p["produto"], {})
        p["meta_leads"] = meta.get("meta_leads", 0)
        p["meta_vendas"] = meta.get("meta_vendas", 0)
        p["meta_receita"] = meta.get("meta_receita", 0)

    return {
        "produtos_funil": produtos_funil,
    }
