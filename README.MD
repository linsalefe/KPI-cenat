# CENAT DASH — Painel de KPIs e Métricas

Sistema de dashboard para acompanhamento de métricas de marketing e comercial do CENAT, seguindo a metodologia V4 Company.

---

## Índice

1. [Visão Geral](#visão-geral)
2. [Tecnologias](#tecnologias)
3. [Estrutura do Projeto](#estrutura-do-projeto)
4. [Instalação e Setup](#instalação-e-setup)
5. [Banco de Dados](#banco-de-dados)
6. [API Backend](#api-backend)
7. [Frontend](#frontend)
8. [Autenticação e Permissões](#autenticação-e-permissões)
9. [Dashboards](#dashboards)
10. [Importação de Dados](#importação-de-dados)
11. [Comandos Úteis](#comandos-úteis)
12. [Troubleshooting](#troubleshooting)
13. [Deploy AWS](#deploy-aws)
14. [Checklist de Desenvolvimento](#checklist-de-desenvolvimento)

---

## Visão Geral

O CENAT DASH é uma plataforma web para gestão de KPIs integrados de marketing e comercial. O sistema permite:

- Cadastro e gestão de produtos (pós-graduações, cursos e eventos/congressos)
- Definição de metas por produto/mês
- Registro de resultados de marketing por canal de aquisição
- Acompanhamento do funil comercial completo
- Gestão de eventos e inscrições
- 3 níveis de dashboard: Estratégico, Tático e Operacional
- Alertas automáticos de metas não atingidas
- Controle de acesso por role (CEO, Gestor, Operacional)

---

## Tecnologias

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Backend | Python + FastAPI | 3.12 |
| Frontend | React + Vite | 18.3 |
| Banco de Dados | PostgreSQL | 16 |
| ORM | SQLAlchemy | 2.x |
| Autenticação | JWT (python-jose) | - |
| CSS | Tailwind CSS | 3.4 |
| Gráficos | Recharts | 2.12 |
| Ícones | Lucide React | 0.447 |
| HTTP Client | Axios | 1.7 |
| Containers | Docker + Docker Compose | - |

---

## Estrutura do Projeto

```
KPI-cenat/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── alertas.py          # API de alertas de metas
│   │   │       ├── auth.py             # Login e geração de JWT
│   │   │       ├── canais.py           # CRUD canais de aquisição
│   │   │       ├── dashboard.py        # APIs agregadas dos dashboards
│   │   │       ├── eventos.py          # CRUD eventos e inscrições
│   │   │       ├── funil_comercial.py  # CRUD funil + endpoint vendedores
│   │   │       ├── metas.py            # CRUD metas
│   │   │       ├── produtos.py         # CRUD produtos
│   │   │       ├── resultados_marketing.py  # CRUD resultados MKT
│   │   │       └── users.py            # CRUD usuários
│   │   ├── core/
│   │   │   ├── database.py             # Conexão PostgreSQL + SessionLocal
│   │   │   └── security.py             # JWT, hash senha, get_current_user
│   │   ├── models/
│   │   │   └── models.py               # Todos os modelos SQLAlchemy
│   │   ├── schemas/
│   │   │   ├── auth.py                 # LoginRequest, LoginResponse
│   │   │   ├── canal.py                # CanalCreate, CanalUpdate, CanalResponse
│   │   │   ├── evento.py               # EventoCreate, InscricaoEventoCreate, etc
│   │   │   ├── funil_comercial.py      # FunilComercialCreate, etc
│   │   │   ├── meta.py                 # MetaCreate, MetaUpdate, MetaResponse
│   │   │   ├── produto.py              # ProdutoCreate, ProdutoUpdate, ProdutoResponse
│   │   │   ├── resultado_marketing.py  # ResultadoMktCreate, etc
│   │   │   └── user.py                 # UserCreate, UserUpdate, UserResponse
│   │   ├── scripts/
│   │   │   ├── data/                   # CSVs tratados para importação
│   │   │   │   ├── 01_canais.csv
│   │   │   │   ├── 02_produtos.csv
│   │   │   │   ├── 03_metas.csv
│   │   │   │   ├── 04_eventos.csv
│   │   │   │   ├── 05_inscricoes_eventos.csv
│   │   │   │   ├── 06_resultados_marketing.csv
│   │   │   │   └── 07_funil_comercial.csv
│   │   │   └── importar_dados.py       # Script de importação
│   │   └── main.py                     # FastAPI app + routers
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AlertasMetas.jsx        # Componente de alertas
│   │   │   └── Layout.jsx              # Sidebar + layout principal
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx          # Context de autenticação
│   │   ├── pages/
│   │   │   ├── Canais.jsx              # Página CRUD canais
│   │   │   ├── DashEstrategico.jsx     # Dashboard estratégico
│   │   │   ├── DashOperacional.jsx     # Dashboard operacional
│   │   │   ├── DashTatico.jsx          # Dashboard tático
│   │   │   ├── Eventos.jsx             # Página CRUD eventos
│   │   │   ├── FunilComercial.jsx      # Página CRUD funil
│   │   │   ├── Login.jsx               # Tela de login
│   │   │   ├── Marketing.jsx           # Página CRUD resultados MKT
│   │   │   ├── Metas.jsx               # Página CRUD metas
│   │   │   ├── Produtos.jsx            # Página CRUD produtos
│   │   │   └── Usuarios.jsx            # Página CRUD usuários
│   │   ├── services/
│   │   │   └── api.js                  # Axios config + interceptors
│   │   ├── App.jsx                     # Rotas da aplicação
│   │   ├── index.css                   # Tailwind imports
│   │   └── main.jsx                    # Entry point React
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   └── MODELAGEM_DB.md                 # Documentação do schema do banco
├── docker-compose.yml
└── README.md
```

---

## Instalação e Setup

### Pré-requisitos

- Docker e Docker Compose instalados
- Git

### Passo a passo

```bash
# 1. Clonar o repositório
git clone <url-do-repo>
cd KPI-cenat

# 2. Subir todos os containers
docker-compose up -d --build

# 3. Aguardar o banco inicializar (10-15 segundos)
# As tabelas são criadas automaticamente pelo FastAPI no startup

# 4. Criar usuário admin inicial
docker exec cenat-backend python -c "
from app.core.database import SessionLocal
from app.models.models import User
from app.core.security import get_password_hash

db = SessionLocal()
if not db.query(User).filter(User.email == 'admin@cenat.com').first():
    admin = User(
        nome='Admin CENAT',
        email='admin@cenat.com',
        senha_hash=get_password_hash('admin123'),
        role='ceo',
        setor='direcao'
    )
    db.add(admin)
    db.commit()
    print('Admin criado!')
else:
    print('Admin ja existe')
db.close()
"

# 5. (Opcional) Importar dados históricos
docker exec cenat-backend python -m app.scripts.importar_dados
```

### Acessos

| Serviço | URL | Porta |
|---------|-----|-------|
| Frontend | http://localhost:3000 | 3000 |
| Backend API | http://localhost:8000 | 8000 |
| API Docs (Swagger) | http://localhost:8000/docs | 8000 |
| PostgreSQL | localhost:5432 | 5432 |

### Credenciais padrão

| Campo | Valor |
|-------|-------|
| Email | admin@cenat.com |
| Senha | admin123 |
| Role | ceo |

---

## Banco de Dados

### Variáveis de ambiente

```
DATABASE_URL=postgresql://cenat_user:cenat_pass_2026@db:5432/cenat_dash
SECRET_KEY=cenat-secret-key-2026-mudar-em-prod
```

### Tabelas

| Tabela | Descrição | Campos principais |
|--------|-----------|------------------|
| `users` | Usuários do sistema | nome, email, senha_hash, role, setor, ativo |
| `produtos` | Produtos (pós, cursos, eventos) | tipo, nome, valor, ativo |
| `canais` | Canais de aquisição | nome, percentual_conv, ativo |
| `metas` | Metas mensais por produto | produto_id, mes, ano, meta_leads, meta_cpl, orcamento |
| `resultados_marketing` | Resultados semanais de MKT | produto_id, canal_id, semana, mes, ano, leads, investimento, cpl |
| `funil_comercial` | Funil de vendas semanal | produto_id, semana, mes, ano, leads_gerados → vendas, receita |
| `eventos` | Eventos/congressos | nome, meta_inscritos, meta_receita, valor_inscricao |
| `inscricoes_eventos` | Inscrições diárias | evento_id, data_registro, inscritos, receita |

### Tipos ENUM

```python
# Roles de usuário
role: 'ceo' | 'gestor' | 'operacional'

# Setores
setor: 'marketing' | 'comercial' | 'direcao'

# Tipos de produto
tipo: 'pos_graduacao' | 'curso' | 'evento'
```

### Etapas do funil comercial

```
leads_gerados → ligacoes_qualif → sql_reuniao_agendada → reunioes_realizadas → vendas → receita
```

---

## API Backend

### Autenticação

Todas as rotas (exceto `/api/auth/login`) requerem header:
```
Authorization: Bearer <token_jwt>
```

O token expira em **8 horas** (configurável em `security.py`).

### Endpoints

#### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/login` | Login (retorna JWT) |

**Body:** `{ "email": "...", "senha": "..." }`

#### Usuários (CEO only)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/users/` | Listar todos |
| GET | `/api/users/me` | Usuário logado |
| POST | `/api/users/` | Criar usuário |
| PUT | `/api/users/{id}` | Atualizar |
| DELETE | `/api/users/{id}` | Remover |

#### Produtos (CEO, Gestor)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/produtos/` | Listar todos |
| POST | `/api/produtos/` | Criar |
| PUT | `/api/produtos/{id}` | Atualizar |
| DELETE | `/api/produtos/{id}` | Desativar |

#### Canais (CEO, Gestor)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/canais/` | Listar todos |
| POST | `/api/canais/` | Criar |
| PUT | `/api/canais/{id}` | Atualizar |
| DELETE | `/api/canais/{id}` | Desativar |

#### Metas (CEO, Gestor)
| Método | Rota | Filtros |
|--------|------|---------|
| GET | `/api/metas/` | `?produto_id&mes&ano` |
| POST | `/api/metas/` | - |
| PUT | `/api/metas/{id}` | - |
| DELETE | `/api/metas/{id}` | - |

#### Resultados Marketing (CEO, Gestor, Operacional)
| Método | Rota | Filtros |
|--------|------|---------|
| GET | `/api/resultados-marketing/` | `?produto_id&canal_id&mes&ano` |
| POST | `/api/resultados-marketing/` | - |
| PUT | `/api/resultados-marketing/{id}` | - |
| DELETE | `/api/resultados-marketing/{id}` | - |

#### Funil Comercial (CEO, Gestor, Operacional)
| Método | Rota | Filtros |
|--------|------|---------|
| GET | `/api/funil-comercial/` | `?produto_id&mes&ano&vendedor_id` |
| GET | `/api/funil-comercial/vendedores` | Lista vendedores (setor comercial) |
| POST | `/api/funil-comercial/` | - |
| PUT | `/api/funil-comercial/{id}` | - |
| DELETE | `/api/funil-comercial/{id}` | - |

#### Eventos (CEO, Gestor)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/eventos/` | Listar todos |
| POST | `/api/eventos/` | Criar evento |
| PUT | `/api/eventos/{id}` | Atualizar |
| DELETE | `/api/eventos/{id}` | Desativar |
| GET | `/api/eventos/{id}/inscricoes` | Inscrições do evento |
| POST | `/api/eventos/inscricoes` | Registrar inscrição |
| PUT | `/api/eventos/inscricoes/{id}` | Atualizar inscrição |

#### Dashboards (autenticado)
| Método | Rota | Filtros | Descrição |
|--------|------|---------|-----------|
| GET | `/api/dashboard/estrategico` | `?mes&ano` | KPIs gerais, receita, ROI |
| GET | `/api/dashboard/tatico` | `?mes&ano` | Funil, canais, taxas conversão |
| GET | `/api/dashboard/operacional` | `?mes&ano` | Funil por produto |

#### Alertas (autenticado)
| Método | Rota | Filtros | Descrição |
|--------|------|---------|-----------|
| GET | `/api/alertas/metas` | `?mes&ano` | Metas não atingidas |

---

## Frontend

### Páginas e rotas

| Rota | Componente | Descrição | Acesso |
|------|-----------|-----------|--------|
| `/login` | Login.jsx | Tela de login | Público |
| `/` | DashEstrategico.jsx | Dashboard estratégico | CEO |
| `/tatico` | DashTatico.jsx | Dashboard tático | CEO, Gestor |
| `/operacional` | DashOperacional.jsx | Dashboard operacional | Todos |
| `/produtos` | Produtos.jsx | CRUD produtos | CEO, Gestor |
| `/canais` | Canais.jsx | CRUD canais | CEO, Gestor |
| `/metas` | Metas.jsx | CRUD metas | CEO, Gestor |
| `/marketing` | Marketing.jsx | CRUD resultados MKT | Todos |
| `/funil` | FunilComercial.jsx | CRUD funil comercial | Todos |
| `/eventos` | Eventos.jsx | CRUD eventos | CEO, Gestor |
| `/usuarios` | Usuarios.jsx | CRUD usuários | CEO |

### Componentes compartilhados

| Componente | Arquivo | Descrição |
|-----------|---------|-----------|
| Layout | `components/Layout.jsx` | Sidebar com menu por role |
| AlertasMetas | `components/AlertasMetas.jsx` | Cards de alertas de metas |

### Serviços

| Arquivo | Descrição |
|---------|-----------|
| `services/api.js` | Axios com interceptor de JWT e redirect 401 |
| `contexts/AuthContext.jsx` | Context de auth com login/logout |

### Como adicionar uma nova página

1. Criar o componente em `frontend/src/pages/NovaPagina.jsx`
2. Importar no `App.jsx`
3. Adicionar a rota: `<Route path="/nova" element={<PrivateRoute><NovaPagina /></PrivateRoute>} />`
4. Adicionar item no menu em `components/Layout.jsx` no array `menuItems`

### Como adicionar um novo campo no formulário

1. Adicionar o campo no model SQLAlchemy (`backend/app/models/models.py`)
2. Adicionar no schema Pydantic (`backend/app/schemas/`)
3. Rodar `docker-compose restart backend` para recriar tabelas
4. Adicionar o input no formulário JSX da página correspondente

---

## Autenticação e Permissões

### Roles

| Role | Dashboards | CRUD Dados | CRUD Config | Usuários |
|------|-----------|------------|-------------|----------|
| ceo | Estratégico, Tático, Operacional | Todos | Todos | Sim |
| gestor | Tático, Operacional | Todos | Produtos, Canais, Metas | Não |
| operacional | Operacional | Marketing, Funil | Não | Não |

### Fluxo de autenticação

1. POST `/api/auth/login` com email + senha
2. Backend valida credenciais e retorna JWT
3. Frontend salva token no `localStorage`
4. Todas as requests incluem `Authorization: Bearer <token>`
5. Se token expira (401), redireciona para `/login`

### Arquivos-chave

- `backend/app/core/security.py` — Hash de senha (bcrypt), criação/validação JWT, `get_current_user`, `require_role`
- `frontend/src/contexts/AuthContext.jsx` — Estado global de auth
- `frontend/src/services/api.js` — Interceptor que injeta token

---

## Dashboards

### Estratégico (CEO)

KPIs exibidos:
- Receita Total, Vendas, Leads, Ticket Médio
- Investimento, CAC, CPL Médio, ROI
- Alertas de metas não atingidas

Gráficos:
- Receita por mês (barras)
- Vendas por mês (barras)
- Leads por mês (linha)

### Tático (CEO, Gestor)

KPIs exibidos:
- 5 taxas de conversão do funil (Lead→Qualif, Qualif→Agend, etc)

Gráficos:
- Funil de vendas consolidado (barras horizontais)
- Leads por canal (barras)
- Leads por produto (barras)
- Tabela detalhada por canal (leads, investimento, CPL)

### Operacional (Todos)

Gráficos:
- Receita por produto (barras)
- Tabela completa do funil por produto com taxa de conversão
- Totalizador geral

---

## Importação de Dados

### Planilhas fonte

| Planilha | Dados |
|----------|-------|
| `Sistema_Marketing___Inscricoes.xlsx` | Produtos, canais, metas, resultados MKT, eventos, inscrições |
| `DASH_Processo_Seletivo_2026.xlsx` | Funil comercial (Jan/Fev 2026 por produto) |

### CSVs tratados (em `backend/app/scripts/data/`)

| Arquivo | Registros | Descrição |
|---------|-----------|-----------|
| 01_canais.csv | 7 | Canais de aquisição |
| 02_produtos.csv | 16 | Produtos (pós-graduações) |
| 03_metas.csv | 77 | Metas por produto/mês |
| 04_eventos.csv | 17 | Eventos/congressos |
| 05_inscricoes_eventos.csv | 331 | Inscrições em eventos |
| 06_resultados_marketing.csv | 45 | Resultados MKT por canal |
| 07_funil_comercial.csv | 19 | Funil Jan+Fev 2026 |

### Mapeamento de nomes (funil → produto)

```python
FUNIL_MAP = {
    'DH': 'Pós DH',
    'Trabalho': 'Pós Trabalhador',
    'At Primaria': 'Psicologia na RAPS',
    'Pics': 'Pós PICS',
    'POS BP 5': 'Pós BP do Cuidar em Liberdade Turma 5',
    'Infanto T5': 'Pós Infantojuvenil no Território Turma 5',
    'Acompanhante Terapeutico T1': 'Pós acompanhante terapêutico',
    'Supervisão Clinica': 'Pós Supervisão clínico institucional',
    'Psicologia Hospitalar': 'Pós Psicologia Hospitalar',
    'Genero T2': 'Pós Gênero T2',
    'Psicologia Clinica T2': 'Psicoterapia Infantil',
}
```

### Como reimportar dados

```bash
# 1. Limpar dados existentes
docker exec cenat-backend python -c "
from app.core.database import SessionLocal
from app.models.models import *
db = SessionLocal()
db.query(InscricaoEvento).delete()
db.query(ResultadoMarketing).delete()
db.query(FunilComercial).delete()
db.query(Meta).delete()
db.query(Evento).delete()
db.query(Produto).delete()
db.query(Canal).delete()
db.commit()
db.close()
"

# 2. Rodar importação
docker exec cenat-backend python -m app.scripts.importar_dados
```

---

## Comandos Úteis

### Docker

```bash
# Subir tudo
docker-compose up -d --build

# Reiniciar backend (após alterações Python)
docker-compose restart backend

# Ver logs do backend
docker logs cenat-backend --tail 20

# Ver logs do frontend
docker logs cenat-frontend --tail 20

# Parar tudo
docker-compose down

# Parar e apagar volumes (reset total do banco)
docker-compose down -v
```

### Banco de dados

```bash
# Acessar PostgreSQL
docker exec -it cenat-db psql -U cenat_user -d cenat_dash

# Contar registros
docker exec cenat-backend python -c "
from app.core.database import SessionLocal
from app.models.models import *
db = SessionLocal()
print(f'Usuarios: {db.query(User).count()}')
print(f'Produtos: {db.query(Produto).count()}')
print(f'Canais: {db.query(Canal).count()}')
print(f'Metas: {db.query(Meta).count()}')
print(f'Resultados MKT: {db.query(ResultadoMarketing).count()}')
print(f'Funil: {db.query(FunilComercial).count()}')
print(f'Eventos: {db.query(Evento).count()}')
print(f'Inscricoes: {db.query(InscricaoEvento).count()}')
db.close()
"
```

### API

```bash
# Gerar token
curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@cenat.com", "senha": "admin123"}'

# Testar endpoint autenticado (substituir TOKEN)
curl -s http://localhost:8000/api/dashboard/estrategico?ano=2026 \
  -H "Authorization: Bearer TOKEN" | python3 -m json.tool
```

---

## Troubleshooting

### Backend não inicia

```bash
# Verificar logs
docker logs cenat-backend --tail 30

# Problemas comuns:
# - SyntaxError: arquivo corrompido → recriar o arquivo
# - ImportError: módulo faltando → verificar requirements.txt
# - Connection refused ao DB: banco ainda não subiu → docker-compose restart backend
```

### Frontend não carrega

```bash
# Verificar logs
docker logs cenat-frontend --tail 20

# Problemas comuns:
# - "Failed to resolve import": arquivo JSX não existe → verificar ls frontend/src/pages/
# - Tela branca: erro JS → abrir DevTools (F12) > Console
```

### Token inválido

```
# Causa: token expirou (8h) ou sub não é string
# Solução: fazer login novamente
# Arquivo: backend/app/core/security.py (sub deve ser str, não int)
```

### Erro 405 Method Not Allowed

```
# Causa: backend não recarregou nova rota
# Solução: docker-compose restart backend
```

### bcrypt incompatível

```
# Em requirements.txt, manter:
bcrypt==4.0.1
```

---

## Deploy AWS

### Pendente — Fase 7

Planejamento:
- EC2 ou ECS para containers
- RDS PostgreSQL
- ALB para load balancing
- Route 53 para DNS
- Certificado SSL via ACM
- Variáveis de ambiente via AWS Secrets Manager

### Variáveis que precisam mudar em produção

| Variável | Dev | Prod |
|----------|-----|------|
| SECRET_KEY | cenat-secret-key-2026-mudar-em-prod | Gerar chave forte |
| DATABASE_URL | postgresql://cenat_user:... | RDS endpoint |
| CORS origins | * | Domínio específico |
| Token expiration | 8h | Ajustar conforme necessidade |

---

## Checklist de Desenvolvimento

### Concluído

- [x] Fase 1.1: Modelagem do banco de dados (8 tabelas)
- [x] Fase 1.2: Docker setup (PostgreSQL + FastAPI + React)
- [x] Fase 1.3: Sistema de autenticação JWT
- [x] Fase 1.4: CRUD de usuários
- [x] Fase 2.1: API de produtos
- [x] Fase 2.2: API de metas
- [x] Fase 2.3: API de resultados de marketing
- [x] Fase 2.4: API de canais
- [x] Fase 2.5: API de funil comercial
- [x] Fase 2.6: API de eventos e inscrições
- [x] Fase 3.1: Tratamento das planilhas (7 CSVs)
- [x] Fase 3.2: Script de importação
- [x] Fase 3.3: Importação dos dados históricos
- [x] Fase 4.1: Setup frontend (React + Vite + Tailwind)
- [x] Fase 4.2: Página de login
- [x] Fase 4.3: Layout com sidebar por role
- [x] Fase 4.4: Página de produtos
- [x] Fase 4.5: Página de canais
- [x] Fase 4.6: Página de metas
- [x] Fase 4.7: Página de marketing
- [x] Fase 4.8: Página de funil comercial
- [x] Fase 4.9: Página de eventos
- [x] Fase 4.10: Página de usuários
- [x] Fase 5.1: API de dashboard agregado
- [x] Fase 5.2: Dashboard estratégico (KPIs + gráficos)
- [x] Fase 5.3: Dashboard tático (funil + canais + taxas)
- [x] Fase 5.4: Dashboard operacional (funil por produto)
- [x] Fase 6.1: Filtro por vendedor no funil
- [x] Fase 6.2: Alertas de metas não atingidas
- [x] Fase 6.3: Eventos como produtos

### Pendente

- [ ] Fase 7: Deploy AWS
- [ ] Exportação de relatórios Excel/PDF
- [ ] Dashboard específico de eventos
- [ ] Notificações por email
- [ ] Histórico de alterações (audit log)
- [ ] Testes automatizados
- [ ] CI/CD pipeline