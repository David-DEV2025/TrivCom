-- ═══════════════════════════════════════════════════════════════════════════
-- SEED — Dados reais extraídos dos documentos comerciais da Perenyi
-- TPU-011/2026 (Wilson Sons), TPU-003/2025 (All Facilities)
-- ═══════════════════════════════════════════════════════════════════════════

-- NOTA: substitua 'SEU_USER_ID_AQUI' pelo UUID do usuário admin criado no
-- Supabase Auth antes de rodar este seed.
do $$
declare
  v_user_id uuid;
  v_cliente_wilson uuid;
  v_cliente_allfac uuid;
  v_cliente_tivit uuid;
  v_cliente_generoso uuid;
  v_tpu_2026 uuid;
  v_tpu_2025 uuid;
begin
  select id into v_user_id from auth.users limit 1;
  if v_user_id is null then
    raise exception 'Nenhum usuário encontrado em auth.users — crie um usuário antes de rodar o seed.';
  end if;

  -- ─── CLIENTES REAIS ──────────────────────────────────────────────────────
  insert into clientes (razao_social, nome_fantasia, cnpj, inscricao_estadual, iss_retido, cfop_lc116,
    endereco_logradouro, endereco_numero, endereco_bairro, endereco_municipio, endereco_uf, endereco_cep, ativo)
  values
    ('Wilson Sons Serviços Marítimos Ltda', 'Wilson Sons', '00000000000000', null, true, '7.10',
     'Processos Internos - Unidades', 'S/N', 'Centro', 'Niterói', 'RJ', '24000000', true)
  returning id into v_cliente_wilson;

  insert into clientes (razao_social, nome_fantasia, cnpj, iss_retido, cfop_lc116,
    endereco_logradouro, endereco_numero, endereco_bairro, endereco_municipio, endereco_uf, endereco_cep, ativo)
  values
    ('All Facilities Serviços Ltda', 'All Facilities', '00000000000001', true, '7.10',
     'Filial Porto do Rio', 'S/N', 'Porto', 'Rio de Janeiro', 'RJ', '20000000', true)
  returning id into v_cliente_allfac;

  insert into clientes (razao_social, nome_fantasia, cnpj, inscricao_estadual, iss_retido, cfop_lc116,
    endereco_logradouro, endereco_numero, endereco_bairro, endereco_municipio, endereco_uf, endereco_cep, ativo)
  values
    ('3845 - TIVIT Terceirização de Processos, Serviços e Tecnologia S/A', 'TIVIT', '07073027001044', 'ISENTO', false, '7.10',
     'Estrada dos Bandeirantes', '10916', 'Camorim', 'Rio de Janeiro', 'RJ', '22783115', true)
  returning id into v_cliente_tivit;

  insert into clientes (razao_social, nome_fantasia, cnpj, inscricao_estadual, iss_retido,
    endereco_logradouro, endereco_numero, endereco_bairro, endereco_municipio, endereco_uf, endereco_cep, ativo)
  values
    ('4797 - V.M. Ramos & Cia Ltda', 'Transporte Generoso', '00972696000703', '79229482', true,
     'Rod. RJ-157, Km 2,5', '3305', 'Centro', 'Barra Mansa', 'RJ', '27300000', true)
  returning id into v_cliente_generoso;

  -- ─── TPU-011/2026 — WILSON SONS ──────────────────────────────────────────
  insert into tpu (numero, revisao, cliente_id, descricao, vigencia_inicio, ativa, doc_fiscal_padrao, criado_por)
  values ('TPU-011/2026', 0, v_cliente_wilson,
    'Wilson Sons Serviços Marítimos — Serviços e Locação (Niterói/São Gonçalo/Caju-RJ)',
    '2026-01-22', true, 'NFS-e DANFE', v_user_id)
  returning id into v_tpu_2026;

  insert into tpu_itens (tpu_id, ordem, escopo, detalhes, mao_de_obra, unidade, faixa, faixa_min, faixa_max, preco_normal, preco_extra, cfop_lc116) values
  (v_tpu_2026, 1, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'ATÉ 500 BBL OU 80 m³', 0, 80, 4397.10, 5716.23, '7.10'),
  (v_tpu_2026, 2, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '501 ATÉ 1000 BBL OU 81 ATÉ 159 m³', 81, 159, 5185.24, 6740.81, '7.10'),
  (v_tpu_2026, 3, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '1001 ATÉ 1500 BBL OU 159,15 ATÉ 238,5 m³', 159.15, 238.5, 6955.90, 9042.67, '7.10'),
  (v_tpu_2026, 4, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '1501 ATÉ 2000 BBL OU 239 ATÉ 318 m³', 239, 318, 9274.81, 12057.25, '7.10'),
  (v_tpu_2026, 5, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO EM EMBARCAÇÃO — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'ATÉ 50 m³', 0, 50, 3889.77, 5056.70, '7.10'),
  (v_tpu_2026, 6, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO EM EMBARCAÇÃO — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'DE 51 ATÉ 100 m³', 51, 100, 4397.10, 5716.23, '7.10'),
  (v_tpu_2026, 7, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO EM EMBARCAÇÃO — adicional', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'M3', 'ACIMA DE 100 m³ (ADCL)', 100, null, 44.02, 57.22, '7.10'),
  (v_tpu_2026, 8, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE COMBUSTÍVEL — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'ATÉ 50 m³', 0, 50, 5834.53, 7584.89, '7.10'),
  (v_tpu_2026, 9, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE COMBUSTÍVEL — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'DE 51 ATÉ 100 m³', 51, 100, 6595.59, 8574.27, '7.10'),
  (v_tpu_2026, 10, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE COMBUSTÍVEL — adicional', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'M3', 'ACIMA DE 100 m³ (ADCL)', 100, null, 66.02, 85.83, '7.10'),
  (v_tpu_2026, 11, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'CAÇAMBAS ESTACIONÁRIAS, CUTTING BOX, CONTAINER, ISOTANQUE, CASA DE MÁQUINAS, FOSSA SÉPTICA, CAIXAS SEPARADORAS, ÁREAS DE TANCAGEM, PÁTIOS', 'PADRÃO — 01 motorista / 01 auxiliar', 'DIA', 'ATÉ 5 HORAS (mínimo p/ cobrança) — R$ 202,95/h N · R$ 263,84/h E', null, null, 1014.79, 1319.22, '7.10'),
  (v_tpu_2026, 12, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE CAMINHÃO / CARRETA / SISTEMA CAMINHÃO-VÁCUO (após armazenamento de lama e graneis - externo)', 'ER-1+4 / 01 supervisor / 04 auxiliares', 'DIA', 'ATÉ 8 HORAS (mínimo p/ cobrança) — R$ 202,95/h N · R$ 263,84/h E', null, null, 1623.63, 2110.71, '7.10'),
  -- Itens circunstanciais
  (v_tpu_2026, 13, 'ITENS CIRCUNSTANCIAIS', 'MOBILIZAÇÃO E DESMOBILIZAÇÃO — Caminhão e carreta. Serviço cancelado após apresentação na WS', 'MOT/EQUIPE', 'DIA', 'N.A', null, null, 2022.54, 2629.31, null),
  (v_tpu_2026, 14, 'ITENS CIRCUNSTANCIAIS', 'STAND-BY — Equipe na origem, aguardando autorização', 'MOT/EQUIPE', 'DIA', 'ATÉ 3 HORAS (mínimo) — R$ 202,95/h N · R$ 263,84/h E', null, null, 608.87, 791.53, null),
  (v_tpu_2026, 15, 'ITENS CIRCUNSTANCIAIS', 'EQUIPE DE SOBREAVISO — aguardando autorização para deslocamento', 'MOT/EQUIPE', 'DIA', 'N.A', null, null, 1758.79, 2286.43, null),
  (v_tpu_2026, 16, 'ITENS CIRCUNSTANCIAIS', 'MÃO DE OBRA ESPECIALIZADA — reforço durante limpeza em embarcação', '01 auxiliar operacional', 'DIA', 'ATÉ 8 HORAS (mínimo) — R$ 59,69/h N · R$ 77,59/h E', null, null, 477.49, 620.74, null),
  (v_tpu_2026, 17, 'ITENS CIRCUNSTANCIAIS', 'EQUIPE DE RESGATISTAS — prontidão durante serviços de limpeza em embarcação', 'EQUIPE 02 RESGATISTAS', 'DIA', 'ATÉ 8 HORAS (mínimo) — R$ 202,95/h N · R$ 263,84/h E', null, null, 1623.63, 2110.71, '7.09'),
  (v_tpu_2026, 18, 'ITENS CIRCUNSTANCIAIS', 'SUCÇÃO E/OU TRANSFERÊNCIA — caminhão-vácuo 8,5 a 15 m³', 'PADRÃO — motorista op. + 01 auxiliar', 'DIA', 'ATÉ 5 HORAS (mínimo) — R$ 202,95/h N · R$ 263,84/h E', null, null, 1014.79, 1319.22, null),
  (v_tpu_2026, 19, 'LOCAÇÃO DE EQUIPAMENTO', 'DIÁRIA DE EQUIPAMENTO A DISPOSIÇÃO — Caminhões em geral', null, 'DIA', 'N.A', null, null, 990.94, 1288.22, null),
  (v_tpu_2026, 20, 'LOCAÇÃO DE EQUIPAMENTO', 'DIÁRIA DE EQUIPAMENTO A DISPOSIÇÃO — Carretas em geral', null, 'DIA', 'N.A', null, null, 1382.70, 1797.51, null),
  (v_tpu_2026, 21, 'LOCAÇÃO DE EQUIPAMENTO', 'DIÁRIA DE EQUIPAMENTO — Martelete', 'OPERADOR', 'DIA', 'N.A', null, null, 3088.03, 4014.44, null);

  -- ─── TPU-003/2025 — ALL FACILITIES ───────────────────────────────────────
  insert into tpu (numero, revisao, cliente_id, descricao, vigencia_inicio, vigencia_fim, ativa, doc_fiscal_padrao, criado_por)
  values ('TPU-003/2025', 0, v_cliente_allfac,
    'All Facilities — Filial Porto do Rio, Operações no Porto do Rio de Janeiro',
    '2025-01-01', '2025-12-31', false, 'NFS-e DANFE', v_user_id)
  returning id into v_tpu_2025;

  insert into tpu_itens (tpu_id, ordem, escopo, detalhes, mao_de_obra, unidade, faixa, faixa_min, faixa_max, preco_normal, preco_extra, cfop_lc116) values
  (v_tpu_2025, 1, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — Tripé p/ resgate, medidor de gases, luminária, EPI', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', 'ATÉ 500 BBL OU 80 m³', 0, 80, 4562.88, 5931.74, '7.10'),
  (v_tpu_2025, 2, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — Tripé p/ resgate, medidor de gases, luminária, EPI', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '501 ATÉ 1000 BBL OU 81 ATÉ 159 m³', 81, 159, 5380.67, 6994.87, '7.10'),
  (v_tpu_2025, 3, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — Tripé p/ resgate, medidor de gases, luminária, EPI', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '1001 ATÉ 1500 BBL OU 159,15 ATÉ 238,5 m³', 159.15, 238.5, 7218.07, 9383.49, '7.10'),
  (v_tpu_2025, 4, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE INSTALADO NA PLANTA — Tripé p/ resgate, medidor de gases, luminária, EPI', 'ER-1+4 / 01 supervisor / 04 auxiliares / motorista op.', 'TQ', '1501 ATÉ 2000 BBL OU 239 ATÉ 318 m³', 239, 318, 9624.38, 12511.69, '7.10'),
  (v_tpu_2025, 5, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE COMBUSTÍVEL — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares + motorista op.', 'TQ', 'ATÉ 50 m³', 0, 50, 6054.46, 7870.79, '7.10'),
  (v_tpu_2025, 6, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE COMBUSTÍVEL — 01 conjugado, 01 utilitário, EPI/EPC', 'ER-1+4 / 01 supervisor / 04 auxiliares + motorista op.', 'TQ', 'DE 51 ATÉ 100 m³', 51, 100, 6844.21, 8897.47, '7.10'),
  (v_tpu_2025, 7, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'CAÇAMBAS, CUTTING BOX, CONTAINER, ISOTANQUE, CASA DE MÁQUINAS, FOSSA SÉPTICA, CAIXAS SEPARADORAS, TANCAGEM, PÁTIOS', 'PADRÃO — 01 motorista / 01 auxiliar', 'DIA', 'ATÉ 5 HORAS (mínimo) — R$ 210,62/h N · R$ 273,81/h E', null, null, 1053.11, 1369.04, '7.10'),
  (v_tpu_2025, 8, 'SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE', 'TANQUE DE CAMINHÃO / CARRETA / SISTEMA CAMINHÃO-VÁCUO (externo)', 'ER-1+4 / 01 supervisor / 04 auxiliares', 'DIA', 'ATÉ 4 HORAS (mínimo) — R$ 210,62/h N · R$ 273,81/h E', null, null, 842.49, 1095.23, '7.10');

  -- ─── PROPOSTAS HISTÓRICAS REAIS (snapshot imutável) ─────────────────────
  -- CT-201/2017 — TIVIT (Contrato de limpeza industrial com descarte)
  insert into propostas (numero, tipo, revisao, cliente_id, status, titulo, descricao_servico,
    data_emissao, data_validade, prazo_pagamento, forma_pagamento, valor_total,
    iss_percentual, ir_percentual, inss_percentual, pis_percentual, cofins_percentual, csll_percentual,
    observacoes, criado_por, aprovado_por, aprovado_em)
  values (
    'CT-201/2017', 'CT', 0, v_cliente_tivit, 'aprovada',
    'Serviços de Limpeza Industrial com Descarte de Resíduos Perigosos',
    'Limpeza de 02 tanques de óleo diesel (C/NR-33 espaço confinado), capacidade 115 m³ cada, com trapeamento e remoção dos resíduos para destinação final em empresa licenciada',
    '2017-11-21', '2017-12-31', '45 DIAS', 'Boleto CEF', 24501.60,
    0.05, 0.01, 0.11, 0.0065, 0.03, 0.0465,
    'Serviços realizados a partir das 18h, sábado, domingo ou feriado: acréscimo de 30% (serviços extraordinários). Cancelamento após apresentação na origem: 50% a título de mobilização/desmobilização.',
    v_user_id, v_user_id, '2017-11-21'
  );

  -- CPU-198/2017 — TIVIT (Limpeza de galeria de águas pluviais)
  insert into propostas (numero, tipo, revisao, cliente_id, status, titulo, descricao_servico,
    data_emissao, data_validade, prazo_pagamento, forma_pagamento, valor_total,
    iss_percentual, ir_percentual, inss_percentual, pis_percentual, cofins_percentual, csll_percentual,
    observacoes, criado_por, aprovado_por, aprovado_em)
  values (
    'CPU-198/2017', 'CPU', 0, v_cliente_tivit, 'aprovada',
    'Limpeza de Galeria de Águas Pluviais com Descarte Interno',
    'Limpeza de galeria de águas pluviais com descarte interno utilizando meios mecânicos. Período até 8h/dia, de segunda à sexta-feira.',
    '2017-11-21', '2017-12-31', '45 DIAS', 'Boleto CEF', 10497.80,
    0.05, 0.01, 0.11, 0.0065, 0.03, null,
    'Prazo de 2 dias para entrega do serviço. A contratante será responsável pela remoção dos bancos de areia e vegetação existente na galeria.',
    v_user_id, v_user_id, '2017-11-21'
  );

  -- CPU-045/2022 — Transporte Generoso (Locação de Isotanque)
  insert into propostas (numero, tipo, revisao, cliente_id, status, titulo, descricao_servico,
    data_emissao, data_validade, prazo_pagamento, forma_pagamento, valor_total,
    observacoes, criado_por, aprovado_por, aprovado_em)
  values (
    'CPU-045/2022', 'CPU', 0, v_cliente_generoso, 'aprovada',
    'Locação de Equipamentos — Período Mensal',
    'Isotanque em aço carbono 10m³ (padrão ISO 9001) para óleo diesel automotivo S10, locação mínima de 30 dias.',
    '2022-05-30', '2022-12-31', '30 DDL', 'Recibo Locação', 1500.00,
    'Medições realizadas de 01 até 30/31 do mês. Locatária responsável por custos de manutenção e danos estruturais no isotanque. É expressamente proibido armazenar substâncias corrosivas no isotanque locado.',
    v_user_id, v_user_id, '2022-05-30'
  );

end $$;
