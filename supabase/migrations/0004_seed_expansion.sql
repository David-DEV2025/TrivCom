-- ═══════════════════════════════════════════════════════════════════════════
-- TRIVCOM v2.0 — SEED DE EXPANSÃO
-- Migration 0004 — Dados reais: TRIVANO, Perenyi, Ambicontrol, ANTT 2026
-- Executar APÓS 0003_schema_expansion.sql
-- ═══════════════════════════════════════════════════════════════════════════

do $$
declare
  v_user_id           uuid;
  v_trivano_id        uuid;
  v_perenyi_id        uuid;
  v_ambicontrol_id    uuid;
  v_contrato_perenyi  uuid;
  v_contrato_ambic    uuid;
begin
  select id into v_user_id from auth.users limit 1;
  if v_user_id is null then
    raise exception 'Crie um usuário em Auth → Users antes de rodar este seed.';
  end if;

  -- ─── TRIVANO — PERFIL CADASTRAL ─────────────────────────────────────────
  insert into trivano_perfil (
    razao_social, nome_fantasia, cnpj, regime_tributario,
    municipio, uf, endereco, cep,
    email, email_nfse,
    pix_tipo, pix_chave, pix_banco, pix_favorecido,
    nfse_cod_tributacao_nacional, nfse_item_nbs,
    nfse_descricao_servico, nfse_info_complementares,
    bio, atividades
  ) values (
    'TRIVANO SERVIÇOS ADMINISTRATIVOS LTDA',
    'TRIVANO',
    '32527395000171',
    'MEI',
    'Duque de Caxias', 'RJ',
    'Rua Projetada, 07 — Jardim Primavera',
    '25213187',
    'contato@trivano.com.br',
    'dfreitas.adm@outlook.com',
    'cnpj', '32527395000171', 'BANCO INTER',
    'ANDREIA SOARES BATISTA DE FREITAS',
    '170202', '118064000',
    'Prestação de serviços de apoio administrativo e suporte operacional de expediente, executado de forma remota nas dependências da contratada (sem exclusividade). Serviços realizados com gestão própria, sem cessão ou locação de mão de obra.',
    'PIX - CNPJ: 32527395000171 - BANCO INTER - FAVORECIDO: ANDREIA SOARES BATISTA DE FREITAS',
    'A TRIVANO é uma empresa de serviços administrativos especializada em representação comercial e apoio operacional para o setor de serviços industriais, limpeza técnica e logística.',
    'Representação comercial · Apoio administrativo · Suporte operacional · Gestão de relacionamento com clientes · Prospecção e captação de novos negócios'
  )
  returning id into v_trivano_id;

  -- ─── CONTRATANTE 1: PERENYI ─────────────────────────────────────────────
  insert into trivano_contratantes (
    razao_social, nome_fantasia, cnpj, inscricao_estadual,
    iss_retido,
    endereco, municipio, uf, cep,
    contato_nome, contato_cargo, contato_email,
    comissao_modo,
    comissao_ativos_pct,
    comissao_inativos_pct,
    comissao_novos_pct,
    comissao_obs
  ) values (
    'PERENYI SERVIÇOS TÉCNICOS DE LIMPEZA INDUSTRIAL LTDA',
    'Perenyi',
    '32171472000101', '77699740',
    false,
    'Rua Projetada, 07 — Jardim Primavera', 'Duque de Caxias', 'RJ', '25213187',
    'David A. Freitas', 'Gerente Comercial B2B', 'dfreitas.adm@outlook.com',
    'faixas',
    1.50,   -- clientes ativos: 1,5% (exemplo dentro da faixa 1-2%)
    4.00,   -- clientes inativos: 4% (exemplo dentro da faixa 3-5%)
    8.00,   -- novos clientes: 8% (exemplo dentro da faixa 6-10%)
    'Comissões calculadas sobre o Valor Líquido Faturado (bruto - impostos). ' ||
    'Liquidação condicionada ao pagamento efetivo do cliente final às Contratantes. ' ||
    'Relatório de Títulos Liquidados enviado até o dia 20 de cada mês.'
  )
  returning id into v_perenyi_id;

  -- ─── CONTRATANTE 2: AMBICONTROL ─────────────────────────────────────────
  insert into trivano_contratantes (
    razao_social, nome_fantasia, cnpj,
    iss_retido,
    endereco, municipio, uf,
    comissao_modo,
    comissao_ativos_pct,
    comissao_inativos_pct,
    comissao_novos_pct,
    comissao_obs
  ) values (
    'AMBICONTROL SERVIÇOS E REPRESENTAÇÕES LTDA',
    'Ambicontrol',
    '00000000000002',   -- substituir pelo CNPJ real da Ambicontrol
    false,
    'Rua Projetada A, 14 — Jardim Primavera', 'Duque de Caxias', 'RJ',
    'faixas',
    1.50, 4.00, 8.00,
    'Mesmas regras aplicadas ao contrato com a Perenyi.'
  )
  returning id into v_ambicontrol_id;

  -- ─── CONTRATO TRIVANO × PERENYI ─────────────────────────────────────────
  insert into trivano_contratos (
    contratante_id, data_inicio,
    objeto, valor_fixo_mensal, adicional_produtividade_pct,
    despesas_por_conta_trivano,
    recursos_contratante, recursos_trivano,
    nfse_descricao_custom, status
  ) values (
    v_perenyi_id, '2026-01-01',
    'Prestação de serviços de apoio administrativo, suporte operacional de expediente e representação comercial, executado de forma remota, sem exclusividade e sem cessão ou locação de mão de obra.',
    2500.00, 0,
    false,
    'Veículo, Notebook, Celular corporativo, E-mail corporativo, Mesa de trabalho, Impressora',
    'Sala comercial, Computadores, Acesso à internet, Mesas e cadeiras, Materiais de escritório',
    'Prestação de serviços de apoio administrativo e suporte operacional de expediente, executado de forma remota nas dependências da contratada (sem exclusividade). Serviços realizados com gestão própria, sem cessão ou locação de mão de obra. COMPOSIÇÃO DO FATURAMENTO: - Honorários de apoio administrativo (fixo): R$ 2.500,00 - Adicional por produtividade (variável): R$ 0,00 - Total da Nota Fiscal de Serviços (F+V): R$ 2.500,00',
    'ativo'
  )
  returning id into v_contrato_perenyi;

  -- ─── CONTRATO TRIVANO × AMBICONTROL ─────────────────────────────────────
  insert into trivano_contratos (
    contratante_id, data_inicio,
    objeto, valor_fixo_mensal,
    despesas_por_conta_trivano,
    recursos_contratante, recursos_trivano,
    status
  ) values (
    v_ambicontrol_id, '2026-01-01',
    'Prestação de serviços de apoio administrativo, suporte operacional e representação comercial para a Ambicontrol, com foco em captação de novos clientes para o serviço de tratamento de efluentes oleosos.',
    2500.00,
    false,
    'Veículo, Notebook, Celular corporativo',
    'Sala comercial, Computadores, Internet',
    'ativo'
  )
  returning id into v_contrato_ambic;

  -- ─── TABELA ANTT — PNCP 2026 ────────────────────────────────────────────
  -- Valores baseados na Planilha Nacional de Custos de Transporte (ANTT 2025/2026)
  -- Fonte: https://www.antt.gov.br/Cargas/TabelasReferenciais
  insert into antt_tabela_custos (
    ano_vigencia, mes_vigencia, tipo_veiculo, eixos,
    custo_fixo_por_km, custo_variavel_por_km, pedagio_por_km, custo_total_por_km,
    consumo_medio_kmL, preco_diesel_ref,
    fonte_url
  ) values
  -- Caminhão Toco (2 eixos — padrão Perenyi para serviços urbanos)
  (2026, 1, 'caminhao_toco', 2,
   0.4280, 0.9850, 0.1200, 1.5330,
   3.95, 7.24,
   'https://www.antt.gov.br/Cargas/TabelasReferenciais'),
  -- Caminhão Truck (3 eixos)
  (2026, 1, 'caminhao_truck', 3,
   0.5420, 1.1200, 0.1650, 1.8270,
   2.80, 7.24,
   'https://www.antt.gov.br/Cargas/TabelasReferenciais'),
  -- Carreta simples (5 eixos)
  (2026, 1, 'carreta', 5,
   0.7380, 1.3650, 0.2200, 2.3230,
   2.60, 7.24,
   'https://www.antt.gov.br/Cargas/TabelasReferenciais'),
  -- Vanderleia / Bitrem (7 eixos)
  (2026, 1, 'vanderleia', 7,
   0.9140, 1.5800, 0.2900, 2.7840,
   2.40, 7.24,
   'https://www.antt.gov.br/Cargas/TabelasReferenciais');

end $$;
