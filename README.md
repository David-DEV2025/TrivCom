# TrivCom

Sistema ERP/CRM completo para **Perenyi Serviços Técnicos de Limpeza Industrial Ltda** — Duque de Caxias, RJ.

Gestão comercial integrada para os segmentos de limpeza industrial, destinação de resíduos, transporte rodoviário de cargas e locação de equipamentos.

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| Backend | Next.js Server Actions (sem Node.js separado) |
| Banco de Dados | Supabase (PostgreSQL + Auth + RLS) |
| PDF | @react-pdf/renderer |
| Gráficos | Recharts |
| Validação | Zod |
| Hospedagem | Vercel (frontend) |

---

## Módulos

- **Dashboard** — KPIs, propostas e OS recentes, receita do mês
- **Clientes (CRM)** — Cadastro fiscal completo, CFOP, ISS, contatos, histórico
- **TPU — Tabelas de Preço** — Itens com faixas BBL/m³, preço normal e extraordinário (+30%)
- **Propostas** — CPU / PTC / CT com snapshot imutável de preços, motor de impostos, geração de PDF
- **Operações (OS)** — Kanban pendente → em execução → concluída, rastreabilidade CDF/Manifesto
- **Equipamentos** — CRUD da frota com alertas de vencimento INMETRO/ANTT/IBAMA/CIPP
- **Relatórios** — KPIs anuais, gráfico mensal, funil por status, exportação CSV
- **Configurações** — Gestão de equipe e convite via Magic Link

---

## Configuração Local

### 1. Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com)

### 2. Instalar dependências

```bash
npm install --legacy-peer-deps
```

### 3. Variáveis de ambiente

Crie o arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://shikwjysudqviyevfsgw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
```

As chaves estão em: **Supabase → Settings → API**

### 4. Banco de dados

Execute as migrations no **SQL Editor** do Supabase, nesta ordem:

```
supabase/migrations/0001_schema.sql   ← schema, RLS, índices, triggers
supabase/migrations/0002_seed.sql     ← dados reais (TPU-011/2026, clientes, propostas históricas)
```

> **Atenção:** Crie ao menos um usuário em **Authentication → Users** antes de rodar o seed.

### 5. Rodar em desenvolvimento

```bash
npm run dev
# http://localhost:3000
```

---

## Deploy no Vercel

```bash
# 1. Commit e push para o GitHub
git add .
git commit -m "feat: TrivCom v1.0"
git push origin main

# 2. Importe o repositório em vercel.com
# 3. Configure as variáveis de ambiente no painel do Vercel
# 4. Deploy automático
```

**Após o deploy**, configure no Supabase → **Authentication → URL Configuration**:

```
Site URL:        https://seu-projeto.vercel.app
Redirect URLs:   https://seu-projeto.vercel.app/auth/callback
                 http://localhost:3000/auth/callback
```

---

## Estrutura de Rotas

```
/dashboard
/clientes              → /clientes/novo · /clientes/[id]
/tpu                   → /tpu/nova · /tpu/[id]
/propostas             → /propostas/nova · /propostas/[id]
/operacoes             → /operacoes/nova · /operacoes/[id]
/equipamentos          → /equipamentos/novo · /equipamentos/[id]
/relatorios
/configuracoes
/api/propostas/[id]/pdf
/api/equipe/convidar
```

---

## Empresa

**Perenyi Serviços Técnicos de Limpeza Industrial Ltda**  
CNPJ: 32.171.472/0001-01  
Rua Projetada, 07 — Jardim Primavera, Duque de Caxias/RJ  
