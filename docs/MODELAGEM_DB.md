# CENAT DASH — Modelagem do Banco de Dados

## Tabelas

### 1. users (autenticação e permissões)
| Coluna       | Tipo         | Descrição                          |
|--------------|--------------|------------------------------------|
| id           | SERIAL PK    | ID único                           |
| nome         | VARCHAR(150) | Nome completo                      |
| email        | VARCHAR(150) | Email (único)                      |
| senha_hash   | VARCHAR(255) | Senha criptografada                |
| role         | VARCHAR(20)  | ceo / gestor / operacional         |
| setor        | VARCHAR(50)  | marketing / comercial / direcao    |
| ativo        | BOOLEAN      | Ativo ou desativado                |
| created_at   | TIMESTAMP    | Data de criação                    |
| updated_at   | TIMESTAMP    | Última atualização                 |

### 2. produtos (pós-graduações, cursos, eventos)
| Coluna         | Tipo         | Descrição                        |
|----------------|--------------|----------------------------------|
| id             | SERIAL PK    | ID único                         |
| tipo           | VARCHAR(50)  | pos_graduacao / curso / evento   |
| nome           | VARCHAR(200) | Nome do produto                  |
| valor          | DECIMAL(10,2)| Valor de venda/inscrição         |
| ativo          | BOOLEAN      | Ativo ou não                     |
| created_at     | TIMESTAMP    | Data de criação                  |

### 3. canais (canais de aquisição)
| Coluna         | Tipo         | Descrição                        |
|----------------|--------------|----------------------------------|
| id             | SERIAL PK    | ID único                         |
| nome           | VARCHAR(100) | Ex: Tráfego Pago, Orgânico...   |
| percentual_conv| DECIMAL(5,4) | Taxa de conversão do canal       |
| ativo          | BOOLEAN      | Ativo ou não                     |

### 4. metas (metas por produto/mês)
| Coluna            | Tipo         | Descrição                     |
|-------------------|--------------|-------------------------------|
| id                | SERIAL PK    | ID único                      |
| produto_id        | INT FK       | Ref. produtos                 |
| canal_id          | INT FK       | Ref. canais (nullable)        |
| mes               | INT          | Mês (1-12)                    |
| ano               | INT          | Ano                           |
| meta_leads        | INT          | Meta de leads                 |
| meta_cpl          | DECIMAL(10,2)| Meta de CPL                   |
| orcamento         | DECIMAL(12,2)| Orçamento planejado           |
| meta_vendas       | INT          | Meta de vendas                |
| meta_receita      | DECIMAL(12,2)| Meta de receita               |
| created_at        | TIMESTAMP    | Data de criação               |

### 5. resultados_marketing (dados semanais de marketing)
| Coluna            | Tipo         | Descrição                     |
|-------------------|--------------|-------------------------------|
| id                | SERIAL PK    | ID único                      |
| produto_id        | INT FK       | Ref. produtos                 |
| canal_id          | INT FK       | Ref. canais                   |
| semana            | INT          | Número da semana              |
| mes               | INT          | Mês                           |
| ano               | INT          | Ano                           |
| leads             | INT          | Leads gerados                 |
| investimento      | DECIMAL(12,2)| Valor investido               |
| cpl               | DECIMAL(10,2)| Custo por lead                |
| sessoes           | INT          | Sessões no site               |
| ctr               | DECIMAL(5,4) | Taxa de cliques               |
| cpc               | DECIMAL(10,2)| Custo por clique              |
| created_by        | INT FK       | Quem registrou (users)        |
| created_at        | TIMESTAMP    | Data de registro              |

### 6. funil_comercial (dados semanais do funil de vendas)
| Coluna              | Tipo         | Descrição                   |
|---------------------|--------------|-----------------------------|
| id                  | SERIAL PK    | ID único                    |
| produto_id          | INT FK       | Ref. produtos               |
| semana              | INT          | Número da semana            |
| mes                 | INT          | Mês                         |
| ano                 | INT          | Ano                         |
| leads_gerados       | INT          | Leads gerados               |
| ligacoes_qualif     | INT          | Ligações de qualificação    |
| sql_reuniao_agendada| INT          | Reuniões agendadas          |
| reunioes_realizadas | INT          | Reuniões realizadas         |
| vendas              | INT          | Vendas fechadas             |
| receita             | DECIMAL(12,2)| Receita gerada              |
| perdas              | INT          | Oportunidades perdidas      |
| motivo_perda        | TEXT         | Motivo da perda             |
| vendedor_id         | INT FK       | Ref. users (vendedor)       |
| created_by          | INT FK       | Quem registrou              |
| created_at          | TIMESTAMP    | Data de registro            |

### 7. eventos (eventos e congressos)
| Coluna          | Tipo         | Descrição                      |
|-----------------|--------------|--------------------------------|
| id              | SERIAL PK    | ID único                       |
| nome            | VARCHAR(300) | Nome do evento                 |
| meta_inscritos  | INT          | Meta de inscrições             |
| meta_receita    | DECIMAL(12,2)| Meta de receita                |
| valor_inscricao | DECIMAL(10,2)| Valor da inscrição             |
| meta_cpl        | DECIMAL(10,2)| Meta de CPL                    |
| orcamento       | DECIMAL(12,2)| Orçamento                      |
| data_inicio     | DATE         | Data início                    |
| data_fim        | DATE         | Data fim                       |
| ativo           | BOOLEAN      | Ativo ou finalizado            |
| created_at      | TIMESTAMP    | Data de criação                |

### 8. inscricoes_eventos (inscrições por evento)
| Coluna          | Tipo         | Descrição                      |
|-----------------|--------------|--------------------------------|
| id              | SERIAL PK    | ID único                       |
| evento_id       | INT FK       | Ref. eventos                   |
| data_registro   | DATE         | Data do registro               |
| inscritos       | INT          | Quantidade de inscritos no dia |
| receita         | DECIMAL(12,2)| Receita gerada no dia          |
| canal_id        | INT FK       | Canal de origem (nullable)     |
| created_at      | TIMESTAMP    | Data de criação                |

## Relacionamentos
- metas → produtos, canais
- resultados_marketing → produtos, canais, users
- funil_comercial → produtos, users (vendedor), users (criador)
- inscricoes_eventos → eventos, canais
