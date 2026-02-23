import csv
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))

from app.core.database import SessionLocal
from app.models.models import Canal, Produto, Meta, Evento, InscricaoEvento, ResultadoMarketing, FunilComercial

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')


def importar_canais(db):
    with open(os.path.join(DATA_DIR, '01_canais.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            existe = db.query(Canal).filter(Canal.nome == row['nome']).first()
            if not existe:
                db.add(Canal(nome=row['nome'], percentual_conv=float(row['percentual_conv']) if row['percentual_conv'] else 0))
                count += 1
        db.commit()
        print(f"Canais importados: {count}")


def importar_produtos(db):
    with open(os.path.join(DATA_DIR, '02_produtos.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            existe = db.query(Produto).filter(Produto.nome == row['nome']).first()
            if not existe:
                db.add(Produto(tipo=row['tipo'], nome=row['nome'], ativo=row['ativo'] == 'True'))
                count += 1
        db.commit()
        print(f"Produtos importados: {count}")


def importar_metas(db):
    with open(os.path.join(DATA_DIR, '03_metas.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            produto = db.query(Produto).filter(Produto.nome == row['sub_produto']).first()
            if not produto:
                continue
            db.add(Meta(
                produto_id=produto.id,
                mes=int(row['mes']),
                ano=int(row['ano']),
                meta_leads=int(row['meta_leads']) if row['meta_leads'] else None,
                meta_cpl=float(row['meta_cpl']) if row['meta_cpl'] else None,
                orcamento=float(row['orcamento']) if row['orcamento'] else None,
            ))
            count += 1
        db.commit()
        print(f"Metas importadas: {count}")


def importar_eventos(db):
    with open(os.path.join(DATA_DIR, '04_eventos.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            existe = db.query(Evento).filter(Evento.nome == row['nome']).first()
            if not existe:
                db.add(Evento(
                    nome=row['nome'],
                    meta_inscritos=int(row['meta_inscritos']) if row['meta_inscritos'] else None,
                    meta_receita=float(row['meta_receita']) if row['meta_receita'] else None,
                    valor_inscricao=float(row['valor_inscricao']) if row['valor_inscricao'] else None,
                    meta_cpl=float(row['meta_cpl']) if row['meta_cpl'] else None,
                    orcamento=float(row['orcamento']) if row['orcamento'] else None,
                    ativo=row['ativo'] != 'False',
                ))
                count += 1
        db.commit()
        print(f"Eventos importados: {count}")


def importar_inscricoes(db):
    with open(os.path.join(DATA_DIR, '05_inscricoes_eventos.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            evento = db.query(Evento).filter(Evento.nome == row['nome_evento']).first()
            if not evento:
                continue
            db.add(InscricaoEvento(
                evento_id=evento.id,
                data_registro=row['data_registro'] if row['data_registro'] else None,
                inscritos=int(row['inscritos']) if row['inscritos'] else None,
                receita=float(row['receita']) if row['receita'] else None,
            ))
            count += 1
        db.commit()
        print(f"Inscricoes importadas: {count}")


def importar_resultados_marketing(db):
    with open(os.path.join(DATA_DIR, '06_resultados_marketing.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            produto = db.query(Produto).filter(Produto.nome == row['sub_produto']).first()
            canal = db.query(Canal).filter(Canal.nome.ilike(f"%{row['canal']}%")).first()
            if not produto or not canal:
                continue
            db.add(ResultadoMarketing(
                produto_id=produto.id,
                canal_id=canal.id,
                semana=int(row['semana']),
                mes=int(row['mes']),
                ano=int(row['ano']),
                leads=int(row['leads']) if row['leads'] else None,
                investimento=float(row['investimento']) if row['investimento'] else None,
                cpl=float(row['cpl']) if row['cpl'] else None,
            ))
            count += 1
        db.commit()
        print(f"Resultados Marketing importados: {count}")


def importar_funil(db):
    with open(os.path.join(DATA_DIR, '07_funil_comercial.csv'), 'r') as f:
        reader = csv.DictReader(f)
        count = 0
        for row in reader:
            db.add(FunilComercial(
                produto_id=1,  # placeholder - mapear depois
                semana=1,
                mes=int(row['mes']),
                ano=int(row['ano']),
                leads_gerados=int(float(row['leads_resultado'])) if row['leads_resultado'] else None,
                ligacoes_qualif=int(float(row['qualif_resultado'])) if row['qualif_resultado'] else None,
                sql_reuniao_agendada=int(float(row['sql_resultado'])) if row['sql_resultado'] else None,
                reunioes_realizadas=int(float(row['reuniao_resultado'])) if row['reuniao_resultado'] else None,
                vendas=int(float(row['vendas_resultado'])) if row['vendas_resultado'] else None,
                receita=float(row['receita_resultado']) if row['receita_resultado'] else None,
            ))
            count += 1
        db.commit()
        print(f"Funil Comercial importado: {count}")


def main():
    db = SessionLocal()
    try:
        print("=== IMPORTACAO DE DADOS CENAT ===\n")
        importar_canais(db)
        importar_produtos(db)
        importar_metas(db)
        importar_eventos(db)
        importar_inscricoes(db)
        importar_resultados_marketing(db)
        importar_funil(db)
        print("\n=== IMPORTACAO CONCLUIDA ===")
    except Exception as e:
        db.rollback()
        print(f"ERRO: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
