-- ═══════════════════════════════════════════════════════════════════════════
-- TRIVCOM v2.0 — SCHEMA DE EXPANSÃO
-- Migration 0003 — Novos módulos: TRIVANO, Comissões, Mala Direta, DRE,
--                  Faturamento NFS-e/Boleto, Contratos TRIVANO×Perenyi
-- Executar APÓS 0001_schema.sql
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── TRIVANO — DADOS CADASTRAIS DA EMPRESA ────────────────────────────────
-- Perfil único da TRIVANO Serviços Administrativos LTDA (emitente das NFS-e)
create table if not exists trivano_perfil (
  id              uuid primary key default uuid_generate_v4(),
  razao_social    text not null,
  nome_fantasia   text,
  cnpj            varchar(14) not null unique,
  inscricao_municipal text,
  regime_tributario text not null default 'MEI',     -- MEI | Simples | Lucro Presumido
  codigo_municipio  text,
  municipio       text not null,
  uf              varchar(2) not null,
  endereco        text not null,
  cep             varchar(8),
  telefone        text,
  email           text,
  email_nfse      text,          -- e-mail usado no portal GovBr / EmissorNacional
  site            text,
  logo_url        text,          -- Supabase Storage
  bio             text,          -- Apresentação/história da empresa
  atividades      text,          -- Descrição das atividades prestadas
  -- Dados bancários para PIX (exibidos nas NFS-e)
  pix_tipo        text default 'cnpj',   -- cpf | cnpj | email | telefone | aleatoria
  pix_chave       text,
  pix_banco       text,
  pix_favorecido  text,
  -- Configurações de emissão NFS-e
  nfse_cod_tributacao_nacional text default '170202',
  nfse_item_nbs               text default '118064000',
  nfse_descricao_servico      text,
  nfse_info_complementares    text,
  -- Metadados
  ativa           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

-- ─── TRIVANO — CONTRATANTES (empresas do Grupo Perenyi) ───────────────────
-- Perenyi e Ambicontrol — quem contrata a TRIVANO e recebe as NFS-e
create table if not exists trivano_contratantes (
  id              uuid primary key default uuid_generate_v4(),
  razao_social    text not null,
  nome_fantasia   text,
  cnpj            varchar(14) not null unique,
  inscricao_estadual text,
  inscricao_municipal text,
  iss_retido      boolean not null default false,     -- MEI é isento de ISS em geral
  endereco        text not null,
  municipio       text not null,
  uf              varchar(2) not null,
  cep             varchar(8),
  -- Contato principal
  contato_nome    text,
  contato_cargo   text,
  contato_email   text,
  contato_telefone text,
  -- Regras de comissão (Anexo I do contrato TRIVANO)
  -- Faixas: clientes_ativos | clientes_inativos | novos_clientes | sem_comissao
  comissao_modo           text not null default 'faixas',  -- 'faixas' | 'sem_comissao'
  comissao_ativos_pct     numeric(5,2),   -- % clientes ativos
  comissao_inativos_pct   numeric(5,2),   -- % clientes inativos (resgate)
  comissao_novos_pct      numeric(5,2),   -- % novos clientes
  -- Observações sobre o contrato de comissão
  comissao_obs    text,
  ativa           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

-- ─── TRIVANO — CONTRATOS (objeto, valores, recursos) ─────────────────────
-- Registra o contrato formal entre TRIVANO e cada Contratante
create table if not exists trivano_contratos (
  id                  uuid primary key default uuid_generate_v4(),
  contratante_id      uuid not null references trivano_contratantes(id),
  numero_contrato     text,
  data_inicio         date not null,
  data_fim            date,
  -- Objeto do contrato
  objeto              text not null,
  -- Valores acordados
  valor_fixo_mensal   numeric(12,2) not null default 0,
  adicional_produtividade_pct numeric(5,2) default 0,  -- % variável
  -- Despesas por conta da TRIVANO?
  despesas_por_conta_trivano  boolean not null default false,
  -- Recursos
  recursos_contratante  text,    -- ex: "Veículo, Notebook, Celular, E-mail"
  recursos_trivano      text,    -- ex: "Sala comercial, Computadores, Internet"
  -- NFS-e — descrição customizada para este contratante (sobrepõe o padrão)
  nfse_descricao_custom text,
  -- Status
  status              text not null default 'ativo',   -- ativo | encerrado | suspenso
  documento_url       text,      -- Supabase Storage — PDF do contrato assinado
  observacoes         text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

-- ─── TRIVANO — POSTOS DE COMBUSTÍVEL ─────────────────────────────────────
-- Clientes finais dos serviços do Grupo Perenyi captados pela TRIVANO
create table if not exists trivano_postos (
  id              uuid primary key default uuid_generate_v4(),
  contratante_id  uuid not null references trivano_contratantes(id),
  -- Identificação do posto
  razao_social    text not null,
  nome_fantasia   text,
  cnpj            varchar(14),
  bandeira        text,      -- Shell, Ipiranga, Raízen, Petrobras, Branco...
  rede            text,      -- Raízen, Vibra, Ipiranga Distribuidora...
  -- Localização
  endereco        text,
  municipio       text not null,
  uf              varchar(2) not null,
  cep             varchar(8),
  -- Contato no posto
  responsavel_nome  text,
  responsavel_cargo text,
  responsavel_tel   text,
  responsavel_email text,
  -- Classificação comercial
  tipo            text not null default 'lead',   -- 'lead' | 'cliente'
  data_conversao  date,          -- quando virou cliente
  -- Mídias (Supabase Storage)
  logo_bandeira_url text,
  logo_rede_url     text,
  foto_posto_url    text,
  -- Mala direta
  aceita_mala_direta boolean not null default true,
  email_contato      text,
  -- Observações comerciais
  observacoes     text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create index if not exists idx_postos_contratante on trivano_postos(contratante_id);
create index if not exists idx_postos_tipo on trivano_postos(tipo);
create index if not exists idx_postos_municipio on trivano_postos(municipio, uf);

-- ─── COMISSÕES ────────────────────────────────────────────────────────────
-- Registro mensal de comissões a receber pela TRIVANO
create table if not exists trivano_comissoes (
  id                  uuid primary key default uuid_generate_v4(),
  contratante_id      uuid not null references trivano_contratantes(id),
  -- Referência à proposta/OS que originou a comissão
  proposta_id         uuid references propostas(id),
  posto_id            uuid references trivano_postos(id),
  -- Classificação da comissão (determina o % aplicado)
  categoria_cliente   text not null,   -- 'ativo' | 'inativo' | 'novo'
  -- Valores
  valor_bruto_fatura  numeric(12,2) not null,  -- valor da NFS-e emitida pelo Grupo Perenyi
  impostos_fatura     numeric(12,2) not null default 0,
  valor_liquido_base  numeric(12,2) not null,  -- bruto - impostos (base de cálculo)
  percentual_aplicado numeric(5,2) not null,
  valor_comissao      numeric(12,2) not null,  -- valor_liquido_base × percentual / 100
  -- Controle de liquidação
  -- REGRA: comissão só é devida após pagamento efetivo pelo cliente final
  status              text not null default 'pendente', -- pendente | liquidado | cancelado
  data_liquidacao     date,          -- data em que o cliente pagou ao Grupo Perenyi
  data_prevista_nfse  date,          -- data prevista para inclusão na NFS-e da TRIVANO
  data_pagamento_trivano date,        -- data em que a TRIVANO recebeu
  -- Competência
  mes_referencia      varchar(7) not null,   -- 'AAAA-MM'
  -- Relatório de títulos liquidados (enviado pelas Contratantes até dia 20)
  relatorio_url       text,
  observacoes         text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index if not exists idx_comissoes_contratante on trivano_comissoes(contratante_id);
create index if not exists idx_comissoes_mes on trivano_comissoes(mes_referencia);
create index if not exists idx_comissoes_status on trivano_comissoes(status);

-- ─── DESPESAS DE REPRESENTAÇÃO ────────────────────────────────────────────
-- Abastecimentos, hospedagens, refeições, pedágios, etc.
create table if not exists trivano_despesas (
  id              uuid primary key default uuid_generate_v4(),
  -- De quem é a despesa?
  responsavel     text not null,   -- 'trivano' | uuid de trivano_contratantes
  contratante_id  uuid references trivano_contratantes(id),  -- null se responsavel='trivano'
  -- Classificação
  categoria       text not null,   -- 'abastecimento' | 'hospedagem' | 'refeicao' | 'pedagio' | 'outro'
  descricao       text not null,
  data_despesa    date not null,
  valor           numeric(12,2) not null,
  -- Comprovante
  comprovante_url text,    -- Supabase Storage
  -- Faturável? (se contratante_id preenchido e faturavel=true, entra na NFS-e)
  faturavel       boolean not null default true,
  faturado        boolean not null default false,
  faturamento_id  uuid,    -- preenchido quando incluído em NFS-e
  -- Controle
  mes_referencia  varchar(7) not null,   -- 'AAAA-MM'
  observacoes     text,
  criado_em       timestamptz not null default now()
);

create index if not exists idx_despesas_contratante on trivano_despesas(contratante_id);
create index if not exists idx_despesas_mes on trivano_despesas(mes_referencia);
create index if not exists idx_despesas_faturavel on trivano_despesas(faturavel, faturado) where faturavel = true;

-- ─── MALA DIRETA ─────────────────────────────────────────────────────────
create table if not exists mala_direta_campanhas (
  id              uuid primary key default uuid_generate_v4(),
  titulo          text not null,
  assunto_email   text not null,
  template_html   text not null,    -- HTML completo do e-mail
  status          text not null default 'rascunho',  -- rascunho | agendada | enviando | concluida | cancelada
  agendada_para   timestamptz,
  enviada_em      timestamptz,
  -- Métricas (atualizadas via webhook Resend)
  total_destinatarios int not null default 0,
  total_enviados      int not null default 0,
  total_abertos       int not null default 0,
  total_clicados      int not null default 0,
  total_optout        int not null default 0,
  total_erros         int not null default 0,
  -- Configuração
  criado_por      uuid references auth.users(id),
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create table if not exists mala_direta_envios (
  id              uuid primary key default uuid_generate_v4(),
  campanha_id     uuid not null references mala_direta_campanhas(id) on delete cascade,
  posto_id        uuid references trivano_postos(id),
  email           text not null,
  nome            text,
  -- Status do envio
  status          text not null default 'pendente',  -- pendente | enviado | aberto | clicado | erro | optout
  resend_email_id text,       -- ID retornado pela API Resend
  enviado_em      timestamptz,
  aberto_em       timestamptz,
  clicado_em      timestamptz,
  erro_msg        text,
  -- Opt-out
  optout          boolean not null default false,
  optout_em       timestamptz,
  optout_token    text unique,   -- token para link de descadastro
  criado_em       timestamptz not null default now()
);

create index if not exists idx_envios_campanha on mala_direta_envios(campanha_id);
create index if not exists idx_envios_optout on mala_direta_envios(optout_token);

-- ─── DRE — DEMONSTRATIVO DE RESULTADO ────────────────────────────────────
-- Snapshot de DRE calculado por proposta ou período
create table if not exists dre_snapshots (
  id              uuid primary key default uuid_generate_v4(),
  -- Pode ser ligado a uma proposta específica ou a um período
  proposta_id     uuid references propostas(id),
  periodo_inicio  date,
  periodo_fim     date,
  descricao       text,
  -- Receitas
  receita_operacional     numeric(14,2) not null default 0,  -- limpeza + frete + locação
  receita_residuos        numeric(14,2) not null default 0,  -- destinação (bitributada)
  receita_total           numeric(14,2) not null default 0,
  -- Custos diretos
  custo_mao_obra          numeric(14,2) not null default 0,
  custo_combustivel       numeric(14,2) not null default 0,
  custo_pedagio           numeric(14,2) not null default 0,
  custo_equipamento       numeric(14,2) not null default 0,
  custo_repasse_residuos  numeric(14,2) not null default 0,  -- repasse Ambicontrol/Orizon
  custo_direto_total      numeric(14,2) not null default 0,
  -- Overhead
  taxa_administrativa_pct numeric(5,2) not null default 10,
  taxa_administrativa_val numeric(14,2) not null default 0,
  tributos_pct            numeric(5,2) not null default 21.93,
  tributos_val            numeric(14,2) not null default 0,
  -- Resultados
  lucro_operacional_bruto numeric(14,2) not null default 0,
  margem_residuos         numeric(14,2) not null default 0,
  lucro_liquido_real      numeric(14,2) not null default 0,
  margem_pct              numeric(5,2),
  -- Configuração do cálculo
  config_json             jsonb,    -- parâmetros usados no cálculo (snapshot)
  criado_em               timestamptz not null default now()
);

create index if not exists idx_dre_proposta on dre_snapshots(proposta_id);
create index if not exists idx_dre_periodo on dre_snapshots(periodo_inicio, periodo_fim);

-- ─── FATURAMENTO TRIVANO — NFS-e ──────────────────────────────────────────
-- NFS-e emitidas pela TRIVANO para Perenyi/Ambicontrol
-- NÃO confundir com faturamento do Grupo Perenyi para seus clientes
create table if not exists trivano_nfse (
  id                  uuid primary key default uuid_generate_v4(),
  contratante_id      uuid not null references trivano_contratantes(id),
  contrato_id         uuid references trivano_contratos(id),
  -- Competência
  mes_referencia      varchar(7) not null,    -- 'AAAA-MM'
  -- Composição do faturamento
  valor_fixo          numeric(12,2) not null default 0,   -- honorários fixos
  valor_variavel      numeric(12,2) not null default 0,   -- adicional produtividade
  valor_comissoes     numeric(12,2) not null default 0,   -- comissões do mês
  valor_despesas      numeric(12,2) not null default 0,   -- despesas faturáveis
  valor_total         numeric(12,2) not null default 0,   -- total da NFS-e
  -- Dados da NFS-e emitida no EmissorNacional
  -- Emissão feita manualmente via portal GovBr — campos preenchidos após emissão
  numero_nfse         text,
  codigo_verificacao  text,
  data_emissao        date,
  xml_url             text,        -- Supabase Storage
  pdf_url             text,        -- Supabase Storage
  -- Status
  status              text not null default 'rascunho',
  -- rascunho | emitida | cancelada
  -- Cobrança
  data_vencimento     date,
  data_pagamento      date,
  status_pagamento    text not null default 'pendente',  -- pendente | pago | vencido
  -- Boleto Banco Inter
  boleto_numero       text,
  boleto_url          text,
  boleto_linha_digitavel text,
  boleto_pix_copia_cola text,
  boleto_valor        numeric(12,2),
  boleto_vencimento   date,
  boleto_status       text,        -- aberto | pago | vencido | cancelado
  -- Referências de comissões e despesas incluídas
  comissoes_ids       uuid[],      -- IDs de trivano_comissoes incluídas
  despesas_ids        uuid[],      -- IDs de trivano_despesas incluídas
  -- Descrição completa do serviço (snapshot do que foi enviado ao EmissorNacional)
  descricao_servico   text,
  info_complementares text,
  observacoes         text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index if not exists idx_nfse_contratante on trivano_nfse(contratante_id);
create index if not exists idx_nfse_mes on trivano_nfse(mes_referencia);
create index if not exists idx_nfse_status on trivano_nfse(status);

-- ─── TABELA ANTT — PNCP (Planilha Nacional de Custos de Transporte) ──────
-- Valores oficiais ANTT para cálculo de frete rodoviário
-- Mais robusto que scraping — atualizado manualmente quando ANTT publica nova tabela
create table if not exists antt_tabela_custos (
  id              uuid primary key default uuid_generate_v4(),
  ano_vigencia    int not null,
  mes_vigencia    int not null,
  -- Tipo de veículo (nomenclatura ANTT)
  tipo_veiculo    text not null,   -- 'caminhao_toco' | 'caminhao_truck' | 'carreta' | 'vanderleia'
  eixos           int not null,
  -- Custos por km (R$/km)
  custo_fixo_por_km       numeric(10,4) not null,
  custo_variavel_por_km   numeric(10,4) not null,
  pedagio_por_km          numeric(10,4) not null,
  custo_total_por_km      numeric(10,4) not null,
  -- Consumo médio oficial ANTT (km/litro)
  consumo_medio_kmL       numeric(6,3) not null,
  -- Preço diesel referência ANTT vigente
  preco_diesel_ref        numeric(8,3) not null,
  -- Metadados
  fonte_url       text,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  unique(ano_vigencia, mes_vigencia, tipo_veiculo)
);

-- ─── CACHE GOOGLE MAPS ────────────────────────────────────────────────────
-- Evita chamar a API a cada visualização — cache por par origem/destino
create table if not exists maps_rotas_cache (
  id              uuid primary key default uuid_generate_v4(),
  origem          text not null,
  destino         text not null,
  -- Dados retornados pela API
  distancia_km    numeric(10,2) not null,
  duracao_min     int not null,
  rotas_json      jsonb not null,   -- todas as rotas alternativas retornadas
  criado_em       timestamptz not null default now(),
  -- Cache válido por 30 dias
  expira_em       timestamptz not null default (now() + interval '30 days'),
  unique(origem, destino)
);

-- ─── TRIGGERS updated_at ──────────────────────────────────────────────────
create trigger trg_trivano_perfil_updated before update on trivano_perfil
  for each row execute function set_updated_at();
create trigger trg_trivano_contratantes_updated before update on trivano_contratantes
  for each row execute function set_updated_at();
create trigger trg_trivano_contratos_updated before update on trivano_contratos
  for each row execute function set_updated_at();
create trigger trg_trivano_postos_updated before update on trivano_postos
  for each row execute function set_updated_at();
create trigger trg_trivano_comissoes_updated before update on trivano_comissoes
  for each row execute function set_updated_at();
create trigger trg_campanha_updated before update on mala_direta_campanhas
  for each row execute function set_updated_at();
create trigger trg_nfse_updated before update on trivano_nfse
  for each row execute function set_updated_at();
create trigger trg_trivano_contratos_v2_updated before update on trivano_contratos
  for each row execute function set_updated_at();

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────────────────
alter table trivano_perfil enable row level security;
alter table trivano_contratantes enable row level security;
alter table trivano_contratos enable row level security;
alter table trivano_postos enable row level security;
alter table trivano_comissoes enable row level security;
alter table trivano_despesas enable row level security;
alter table mala_direta_campanhas enable row level security;
alter table mala_direta_envios enable row level security;
alter table dre_snapshots enable row level security;
alter table trivano_nfse enable row level security;
alter table antt_tabela_custos enable row level security;
alter table maps_rotas_cache enable row level security;

create policy "auth_full" on trivano_perfil for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_contratantes for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_contratos for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_postos for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_comissoes for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_despesas for all using (auth.role()='authenticated');
create policy "auth_full" on mala_direta_campanhas for all using (auth.role()='authenticated');
create policy "auth_full" on mala_direta_envios for all using (auth.role()='authenticated');
create policy "auth_full" on dre_snapshots for all using (auth.role()='authenticated');
create policy "auth_full" on trivano_nfse for all using (auth.role()='authenticated');
create policy "auth_full" on antt_tabela_custos for all using (auth.role()='authenticated');
create policy "auth_full" on maps_rotas_cache for all using (auth.role()='authenticated');

-- Opt-out de mala direta é público (link sem autenticação)
create policy "public_optout_read" on mala_direta_envios
  for select using (true);
create policy "public_optout_update" on mala_direta_envios
  for update using (true) with check (true);
