-- ═══════════════════════════════════════════════════════════════════════════
-- TRIVCOM — SCHEMA INICIAL
-- PostgreSQL 15+ (Supabase)
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;

-- ─── ENUMS ────────────────────────────────────────────────────────────────────
create type tipo_documento as enum ('CPU', 'PTC', 'CT');
create type status_proposta as enum ('rascunho', 'enviada', 'aprovada', 'reprovada', 'cancelada');
create type status_os as enum ('pendente', 'em_execucao', 'concluida', 'cancelada');
create type tipo_servico as enum ('limpeza_industrial', 'locacao_equipamento', 'transporte_residuos', 'destinacao_residuos');
create type unidade_medida as enum ('DIA', 'TQ', 'M3', 'TON', 'MES', 'HR', 'UN');
create type tipo_preco as enum ('NORMAL', 'EXTRA');

-- ─── CLIENTES (M1 - CRM) ───────────────────────────────────────────────────────
create table clientes (
  id uuid primary key default uuid_generate_v4(),
  razao_social text not null,
  nome_fantasia text,
  cnpj varchar(14) not null unique,
  inscricao_estadual text,
  inscricao_municipal text,
  iss_retido boolean not null default true,
  cfop_lc116 text,
  endereco_logradouro text not null,
  endereco_numero text not null,
  endereco_complemento text,
  endereco_bairro text not null,
  endereco_municipio text not null,
  endereco_uf varchar(2) not null,
  endereco_cep varchar(8) not null,
  ativo boolean not null default true,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_clientes_razao_social on clientes using gin (razao_social gin_trgm_ops);
create index idx_clientes_cnpj on clientes (cnpj);
create index idx_clientes_ativo on clientes (ativo) where ativo = true;

create table contatos (
  id uuid primary key default uuid_generate_v4(),
  cliente_id uuid not null references clientes(id) on delete cascade,
  nome text not null,
  cargo text,
  email text,
  telefone text,
  whatsapp text,
  principal boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_contatos_cliente on contatos (cliente_id);

-- ─── TPU - TABELA DE PREÇOS UNITÁRIOS (M2) ─────────────────────────────────────
create table tpu (
  id uuid primary key default uuid_generate_v4(),
  numero text not null,           -- ex: 'TPU-011/2026'
  revisao int not null default 0,
  cliente_id uuid references clientes(id),  -- null = tabela global
  descricao text not null,
  vigencia_inicio date not null,
  vigencia_fim date,
  ativa boolean not null default true,
  doc_fiscal_padrao text,
  observacoes_gerais text,
  criado_por uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (numero, revisao)
);

create index idx_tpu_cliente on tpu (cliente_id);
create index idx_tpu_ativa on tpu (ativa) where ativa = true;

-- TPU itens são IMUTÁVEIS após inserção em produção — alterações de preço
-- exigem nova revisão da TPU, nunca update direto nos itens existentes.
create table tpu_itens (
  id uuid primary key default uuid_generate_v4(),
  tpu_id uuid not null references tpu(id) on delete cascade,
  ordem int not null,
  escopo text not null,
  detalhes text not null,
  mao_de_obra text,
  unidade unidade_medida not null,
  faixa text,
  faixa_min numeric(12,2),
  faixa_max numeric(12,2),
  preco_normal numeric(12,2) not null check (preco_normal >= 0),
  preco_extra numeric(12,2) not null check (preco_extra >= 0),
  cfop_lc116 text,
  observacoes text
);

create index idx_tpu_itens_tpu on tpu_itens (tpu_id, ordem);

-- ─── PROPOSTAS - CPU/PTC/CT (M3) ───────────────────────────────────────────────
create table propostas (
  id uuid primary key default uuid_generate_v4(),
  numero text not null,
  tipo tipo_documento not null,
  revisao int not null default 0,
  cliente_id uuid not null references clientes(id),
  contato_id uuid references contatos(id),
  tpu_id uuid references tpu(id),
  status status_proposta not null default 'rascunho',
  titulo text not null,
  descricao_servico text,
  data_emissao date not null default current_date,
  data_validade date not null,
  prazo_execucao text,
  prazo_pagamento text,
  forma_pagamento text,
  valor_total numeric(14,2) not null default 0 check (valor_total >= 0),
  observacoes text,
  -- Snapshot de impostos (imutável)
  iss_percentual numeric(5,4),
  ir_percentual numeric(5,4),
  inss_percentual numeric(5,4),
  pis_percentual numeric(5,4),
  cofins_percentual numeric(5,4),
  csll_percentual numeric(5,4),
  criado_por uuid not null references auth.users(id),
  aprovado_por uuid references auth.users(id),
  aprovado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (numero, revisao)
);

create index idx_propostas_cliente on propostas (cliente_id);
create index idx_propostas_status on propostas (status);
create index idx_propostas_tipo on propostas (tipo);
create index idx_propostas_data_emissao on propostas (data_emissao);

-- Itens de proposta: preço gravado em SNAPSHOT — nunca recalculado a partir da TPU
create table proposta_itens (
  id uuid primary key default uuid_generate_v4(),
  proposta_id uuid not null references propostas(id) on delete cascade,
  ordem int not null,
  cod_servico text,
  cfop_lc116 text,
  descricao_escopo text not null,
  descricao_detalhes text,
  mao_de_obra text,
  equipamentos text,
  unidade unidade_medida not null,
  faixa text,
  tipo_preco tipo_preco not null default 'NORMAL',
  preco_unitario_snapshot numeric(12,2) not null check (preco_unitario_snapshot >= 0),
  quantidade numeric(10,2) not null default 1 check (quantidade > 0),
  valor_total numeric(14,2) not null check (valor_total >= 0),
  observacoes text,
  tpu_item_id uuid references tpu_itens(id)  -- rastreabilidade, não fonte de preço
);

create index idx_proposta_itens_proposta on proposta_itens (proposta_id, ordem);

-- ─── ORDENS DE SERVIÇO (M4) ────────────────────────────────────────────────────
create table equipamentos (
  id uuid primary key default uuid_generate_v4(),
  codigo text not null unique,
  descricao text not null,
  tipo text not null,
  placa text,
  capacidade text,
  ano_fabricacao int,
  ativo boolean not null default true,
  cert_inmetro_validade date,
  cert_antt_validade date,
  cert_ibama_validade date,
  cert_cipp_validade date,
  observacoes text,
  created_at timestamptz not null default now()
);

create table ordens_servico (
  id uuid primary key default uuid_generate_v4(),
  numero text not null unique,
  proposta_id uuid references propostas(id),
  cliente_id uuid not null references clientes(id),
  status status_os not null default 'pendente',
  tipo_servico tipo_servico not null,
  titulo text not null,
  descricao text,
  data_agendada timestamptz,
  data_inicio timestamptz,
  data_conclusao timestamptz,
  local_logradouro text,
  local_municipio text,
  local_uf varchar(2),
  equipe_ids uuid[] not null default '{}',
  equipamento_ids uuid[] not null default '{}',
  numero_cdf text,
  numero_manifesto text,
  residuo_tipo text,
  residuo_quantidade_ton numeric(10,3),
  residuo_destinatario text,
  observacoes text,
  criado_por uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_os_cliente on ordens_servico (cliente_id);
create index idx_os_status on ordens_servico (status);
create index idx_os_data_agendada on ordens_servico (data_agendada);
create index idx_os_proposta on ordens_servico (proposta_id);

-- ─── TRIGGERS DE updated_at ─────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_clientes_updated before update on clientes
  for each row execute function set_updated_at();
create trigger trg_propostas_updated before update on propostas
  for each row execute function set_updated_at();
create trigger trg_os_updated before update on ordens_servico
  for each row execute function set_updated_at();

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────────────────────
alter table clientes enable row level security;
alter table contatos enable row level security;
alter table tpu enable row level security;
alter table tpu_itens enable row level security;
alter table propostas enable row level security;
alter table proposta_itens enable row level security;
alter table ordens_servico enable row level security;
alter table equipamentos enable row level security;

-- Política padrão: todo usuário autenticado tem acesso total (single-tenant interno)
-- Em produção multi-empresa, refinar com claims de organização.
create policy "authenticated_full_access" on clientes for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on contatos for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on tpu for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on tpu_itens for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on propostas for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on proposta_itens for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on ordens_servico for all using (auth.role() = 'authenticated');
create policy "authenticated_full_access" on equipamentos for all using (auth.role() = 'authenticated');

-- Fim do schema
