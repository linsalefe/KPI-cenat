from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Meta, ResultadoMarketing, FunilComercial, Produto

router = APIRouter(prefix="/api/alertas", tags=["Alertas"])


@router.get("/metas")
def alertas_metas(
    mes: Optional[int] = Query(None),
    ano: int = Query(2026),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    filt_meta = [Meta.ano == ano]
    if mes:
        filt_meta.append(Meta.mes == mes)

    metas = db.query(
        Meta.produto_id,
        Meta.mes,
        Meta.ano,
        func.sum(Meta.meta_leads).label('meta_leads'),
        func.sum(Meta.meta_cpl).label('meta_cpl'),
        func.sum(Meta.orcamento).label('orcamento'),
    ).filter(*filt_meta).group_by(Meta.produto_id, Meta.mes, Meta.ano).all()

    alertas = []
    for m in metas:
        produto = db.query(Produto).filter(Produto.id == m.produto_id).first()
        if not produto:
            continue

        # Resultado marketing
        filt_mkt = [ResultadoMarketing.produto_id == m.produto_id, ResultadoMarketing.mes == m.mes, ResultadoMarketing.ano == m.ano]
        mkt = db.query(
            func.sum(ResultadoMarketing.leads).label('leads'),
            func.sum(ResultadoMarketing.investimento).label('investimento'),
        ).filter(*filt_mkt).first()

        leads_real = int(mkt.leads or 0)
        invest_real = float(mkt.investimento or 0)
        meta_leads = int(m.meta_leads or 0)
        meta_cpl = float(m.meta_cpl or 0)
        orcamento = float(m.orcamento or 0)
        cpl_real = round(invest_real / leads_real, 2) if leads_real > 0 else 0

        # Funil
        filt_funil = [FunilComercial.produto_id == m.produto_id, FunilComercial.mes == m.mes, FunilComercial.ano == m.ano]
        funil = db.query(
            func.sum(FunilComercial.leads_gerados).label('leads'),
            func.sum(FunilComercial.vendas).label('vendas'),
            func.sum(FunilComercial.receita).label('receita'),
        ).filter(*filt_funil).first()

        leads_funil = int(funil.leads or 0)
        vendas_real = int(funil.vendas or 0)
        receita_real = float(funil.receita or 0)

        problemas = []

        if meta_leads > 0 and leads_real < meta_leads:
            pct = round(leads_real / meta_leads * 100, 1)
            problemas.append({"tipo": "leads_abaixo", "msg": f"Leads ({leads_real}) abaixo da meta ({meta_leads}) - {pct}%", "gravidade": "alta" if pct < 50 else "media"})

        if meta_cpl > 0 and cpl_real > meta_cpl and leads_real > 0:
            problemas.append({"tipo": "cpl_acima", "msg": f"CPL (R$ {cpl_real}) acima da meta (R$ {meta_cpl})", "gravidade": "alta" if cpl_real > meta_cpl * 1.5 else "media"})

        if orcamento > 0 and invest_real > orcamento:
            problemas.append({"tipo": "orcamento_estourado", "msg": f"Investimento (R$ {invest_real:.2f}) acima do orcamento (R$ {orcamento:.2f})", "gravidade": "alta"})

        if problemas:
            alertas.append({
                "produto": produto.nome,
                "produto_id": produto.id,
                "mes": m.mes,
                "ano": m.ano,
                "problemas": problemas,
                "resumo": {
                    "meta_leads": meta_leads,
                    "leads_real": leads_real,
                    "meta_cpl": meta_cpl,
                    "cpl_real": cpl_real,
                    "orcamento": orcamento,
                    "investimento": invest_real,
                }
            })

    alertas.sort(key=lambda a: len(a["problemas"]), reverse=True)
    return {"total_alertas": len(alertas), "alertas": alertas}
