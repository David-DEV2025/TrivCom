// ─── TRIVANO v2.0 — Tipos TypeScript ─────────────────────────────────────────
// Complementa src/types/database.ts com os novos módulos

export type ComissaoCategoria = 'ativo' | 'inativo' | 'novo'
export type ComissaoModo = 'faixas' | 'sem_comissao'
export type ComissaoStatus = 'pendente' | 'liquidado' | 'cancelado'
export type PostoTipo = 'lead' | 'cliente'
export type NfseStatus = 'rascunho' | 'emitida' | 'cancelada'
export type CampanhaStatus = 'rascunho' | 'agendada' | 'enviando' | 'concluida' | 'cancelada'
export type DespesaCategoria = 'abastecimento' | 'hospedagem' | 'refeicao' | 'pedagio' | 'outro'
export type DespesaResponsavel = 'trivano' | string  // 'trivano' ou UUID de contratante

// ─── TRIVANO PERFIL ──────────────────────────────────────────────────────────
export interface TrivanoPeril {
  id: string
  razao_social: string
  nome_fantasia: string | null
  cnpj: string
  inscricao_municipal: string | null
  regime_tributario: string
  codigo_municipio: string | null
  municipio: string
  uf: string
  endereco: string
  cep: string | null
  telefone: string | null
  email: string | null
  email_nfse: string | null
  site: string | null
  logo_url: string | null
  bio: string | null
  atividades: string | null
  pix_tipo: string | null
  pix_chave: string | null
  pix_banco: string | null
  pix_favorecido: string | null
  nfse_cod_tributacao_nacional: string | null
  nfse_item_nbs: string | null
  nfse_descricao_servico: string | null
  nfse_info_complementares: string | null
  ativa: boolean
  criado_em: string
  atualizado_em: string
}

export type TrivanoPerfilUpdate = Partial<Omit<TrivanoPeril, 'id' | 'criado_em' | 'atualizado_em'>>

// ─── TRIVANO CONTRATANTES ────────────────────────────────────────────────────
export interface TrivanoContratante {
  id: string
  razao_social: string
  nome_fantasia: string | null
  cnpj: string
  inscricao_estadual: string | null
  inscricao_municipal: string | null
  iss_retido: boolean
  endereco: string
  municipio: string
  uf: string
  cep: string | null
  contato_nome: string | null
  contato_cargo: string | null
  contato_email: string | null
  contato_telefone: string | null
  comissao_modo: ComissaoModo
  comissao_ativos_pct: number | null
  comissao_inativos_pct: number | null
  comissao_novos_pct: number | null
  comissao_obs: string | null
  ativa: boolean
  criado_em: string
  atualizado_em: string
}

// ─── TRIVANO CONTRATOS ───────────────────────────────────────────────────────
export interface TrivanoContrato {
  id: string
  contratante_id: string
  numero_contrato: string | null
  data_inicio: string
  data_fim: string | null
  objeto: string
  valor_fixo_mensal: number
  adicional_produtividade_pct: number | null
  despesas_por_conta_trivano: boolean
  recursos_contratante: string | null
  recursos_trivano: string | null
  nfse_descricao_custom: string | null
  status: string
  documento_url: string | null
  observacoes: string | null
  criado_em: string
  atualizado_em: string
  // Relations
  contratante?: TrivanoContratante
}

// ─── TRIVANO POSTOS ──────────────────────────────────────────────────────────
export interface TrivanoPostos {
  id: string
  contratante_id: string
  razao_social: string
  nome_fantasia: string | null
  cnpj: string | null
  bandeira: string | null
  rede: string | null
  endereco: string | null
  municipio: string
  uf: string
  cep: string | null
  responsavel_nome: string | null
  responsavel_cargo: string | null
  responsavel_tel: string | null
  responsavel_email: string | null
  tipo: PostoTipo
  data_conversao: string | null
  logo_bandeira_url: string | null
  logo_rede_url: string | null
  foto_posto_url: string | null
  aceita_mala_direta: boolean
  email_contato: string | null
  observacoes: string | null
  ativo: boolean
  criado_em: string
  atualizado_em: string
  // Relations
  contratante?: TrivanoContratante
}

// ─── COMISSÕES ───────────────────────────────────────────────────────────────
export interface TrivanoComissao {
  id: string
  contratante_id: string
  proposta_id: string | null
  posto_id: string | null
  categoria_cliente: ComissaoCategoria
  valor_bruto_fatura: number
  impostos_fatura: number
  valor_liquido_base: number
  percentual_aplicado: number
  valor_comissao: number
  status: ComissaoStatus
  data_liquidacao: string | null
  data_prevista_nfse: string | null
  data_pagamento_trivano: string | null
  mes_referencia: string
  relatorio_url: string | null
  observacoes: string | null
  criado_em: string
  atualizado_em: string
  // Relations
  contratante?: TrivanoContratante
  posto?: TrivanoPostos
}

// ─── DESPESAS ────────────────────────────────────────────────────────────────
export interface TrivanoDespesa {
  id: string
  responsavel: DespesaResponsavel
  contratante_id: string | null
  categoria: DespesaCategoria
  descricao: string
  data_despesa: string
  valor: number
  comprovante_url: string | null
  faturavel: boolean
  faturado: boolean
  faturamento_id: string | null
  mes_referencia: string
  observacoes: string | null
  criado_em: string
  // Relations
  contratante?: TrivanoContratante
}

// ─── MALA DIRETA ─────────────────────────────────────────────────────────────
export interface MalaDiretaCampanha {
  id: string
  titulo: string
  assunto_email: string
  template_html: string
  status: CampanhaStatus
  agendada_para: string | null
  enviada_em: string | null
  total_destinatarios: number
  total_enviados: number
  total_abertos: number
  total_clicados: number
  total_optout: number
  total_erros: number
  criado_por: string | null
  criado_em: string
  atualizado_em: string
}

export interface MalaDiretaEnvio {
  id: string
  campanha_id: string
  posto_id: string | null
  email: string
  nome: string | null
  status: string
  resend_email_id: string | null
  enviado_em: string | null
  aberto_em: string | null
  clicado_em: string | null
  erro_msg: string | null
  optout: boolean
  optout_em: string | null
  optout_token: string | null
  criado_em: string
}

// ─── DRE ─────────────────────────────────────────────────────────────────────
export interface DRESnapshot {
  id: string
  proposta_id: string | null
  periodo_inicio: string | null
  periodo_fim: string | null
  descricao: string | null
  receita_operacional: number
  receita_residuos: number
  receita_total: number
  custo_mao_obra: number
  custo_combustivel: number
  custo_pedagio: number
  custo_equipamento: number
  custo_repasse_residuos: number
  custo_direto_total: number
  taxa_administrativa_pct: number
  taxa_administrativa_val: number
  tributos_pct: number
  tributos_val: number
  lucro_operacional_bruto: number
  margem_residuos: number
  lucro_liquido_real: number
  margem_pct: number | null
  config_json: Record<string, unknown> | null
  criado_em: string
}

// ─── NFS-e TRIVANO ───────────────────────────────────────────────────────────
export interface TrivanoNFSe {
  id: string
  contratante_id: string
  contrato_id: string | null
  mes_referencia: string
  valor_fixo: number
  valor_variavel: number
  valor_comissoes: number
  valor_despesas: number
  valor_total: number
  numero_nfse: string | null
  codigo_verificacao: string | null
  data_emissao: string | null
  xml_url: string | null
  pdf_url: string | null
  status: NfseStatus
  data_vencimento: string | null
  data_pagamento: string | null
  status_pagamento: string
  boleto_numero: string | null
  boleto_url: string | null
  boleto_linha_digitavel: string | null
  boleto_pix_copia_cola: string | null
  boleto_valor: number | null
  boleto_vencimento: string | null
  boleto_status: string | null
  comissoes_ids: string[]
  despesas_ids: string[]
  descricao_servico: string | null
  info_complementares: string | null
  observacoes: string | null
  criado_em: string
  atualizado_em: string
  // Relations
  contratante?: TrivanoContratante
  contrato?: TrivanoContrato
}

// ─── ANTT ────────────────────────────────────────────────────────────────────
export interface ANTTTabelaCustos {
  id: string
  ano_vigencia: number
  mes_vigencia: number
  tipo_veiculo: string
  eixos: number
  custo_fixo_por_km: number
  custo_variavel_por_km: number
  pedagio_por_km: number
  custo_total_por_km: number
  consumo_medio_kmL: number
  preco_diesel_ref: number
  fonte_url: string | null
  ativo: boolean
  criado_em: string
}

// ─── MOTOR DRE — tipos de input ──────────────────────────────────────────────
export interface DREInput {
  // Receitas
  receita_operacional: number
  receita_residuos: number
  // Custos diretos
  custo_mao_obra: number
  custo_combustivel: number
  custo_pedagio: number
  custo_equipamento: number
  custo_repasse_residuos: number
  // Configurações (podem ser ajustadas pelo usuário)
  taxa_administrativa_pct?: number   // default 10
  tributos_pct?: number              // default 21.93
}

export interface DREResultado {
  receita_operacional: number
  receita_residuos: number
  receita_total: number
  custo_direto_total: number
  taxa_administrativa_val: number
  tributos_val: number
  lucro_operacional_bruto: number
  margem_residuos: number
  lucro_liquido_real: number
  margem_pct: number
  // Para gráfico pizza
  pizza: {
    lucro_liquido: number
    custos_diretos: number
    taxa_administrativa: number
    tributos: number
  }
}
