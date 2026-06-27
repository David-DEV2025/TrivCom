// Tipos gerados manualmente alinhados ao schema PostgreSQL/Supabase
// Em produção: gerar com `npx supabase gen types typescript`

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type TipoDocumento = 'CPU' | 'PTC' | 'CT'
export type StatusProposta = 'rascunho' | 'enviada' | 'aprovada' | 'reprovada' | 'cancelada'
export type StatusOS = 'pendente' | 'em_execucao' | 'concluida' | 'cancelada'
export type TipoServico = 'limpeza_industrial' | 'locacao_equipamento' | 'transporte_residuos' | 'destinacao_residuos'
export type UnidadeMedida = 'DIA' | 'TQ' | 'M3' | 'TON' | 'MES' | 'HR' | 'UN'
export type TipoPreco = 'NORMAL' | 'EXTRA'

export interface Database {
  public: {
    Tables: {
      clientes: {
        Row: Cliente
        Insert: ClienteInsert
        Update: Partial<ClienteInsert>
      }
      contatos: {
        Row: Contato
        Insert: ContatoInsert
        Update: Partial<ContatoInsert>
      }
      tpu: {
        Row: TPU
        Insert: TPUInsert
        Update: Partial<TPUInsert>
      }
      tpu_itens: {
        Row: TPUItem
        Insert: TPUItemInsert
        Update: Partial<TPUItemInsert>
      }
      propostas: {
        Row: Proposta
        Insert: PropostaInsert
        Update: Partial<PropostaInsert>
      }
      proposta_itens: {
        Row: PropostaItem
        Insert: PropostaItemInsert
        Update: Partial<PropostaItemInsert>
      }
      ordens_servico: {
        Row: OrdemServico
        Insert: OrdemServicoInsert
        Update: Partial<OrdemServicoInsert>
      }
      equipamentos: {
        Row: Equipamento
        Insert: EquipamentoInsert
        Update: Partial<EquipamentoInsert>
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      tipo_documento: TipoDocumento
      status_proposta: StatusProposta
      status_os: StatusOS
      tipo_servico: TipoServico
      unidade_medida: UnidadeMedida
      tipo_preco: TipoPreco
    }
  }
}

// ─── CLIENTES ────────────────────────────────────────────────────────────────
export interface Cliente {
  id: string
  razao_social: string
  nome_fantasia: string | null
  cnpj: string
  inscricao_estadual: string | null
  inscricao_municipal: string | null
  iss_retido: boolean
  cfop_lc116: string | null          // ex: '7.09', '7.10', '16.01'
  endereco_logradouro: string
  endereco_numero: string
  endereco_complemento: string | null
  endereco_bairro: string
  endereco_municipio: string
  endereco_uf: string
  endereco_cep: string
  ativo: boolean
  observacoes: string | null
  created_at: string
  updated_at: string
}

export type ClienteInsert = Omit<Cliente, 'id' | 'created_at' | 'updated_at'>

export interface Contato {
  id: string
  cliente_id: string
  nome: string
  cargo: string | null
  email: string | null
  telefone: string | null
  whatsapp: string | null
  principal: boolean
  created_at: string
}

export type ContatoInsert = Omit<Contato, 'id' | 'created_at'>

// ─── TPU - TABELA DE PREÇOS UNITÁRIOS ────────────────────────────────────────
export interface TPU {
  id: string
  numero: string                // ex: 'TPU-011/2026'
  revisao: number               // 0, 1, 2...
  cliente_id: string | null     // null = tabela interna/global
  descricao: string
  vigencia_inicio: string       // date ISO
  vigencia_fim: string | null
  ativa: boolean
  doc_fiscal_padrao: string | null  // 'NFS-e DANFE'
  observacoes_gerais: string | null
  criado_por: string
  created_at: string
}

export type TPUInsert = Omit<TPU, 'id' | 'created_at'>

export interface TPUItem {
  id: string
  tpu_id: string
  ordem: number
  escopo: string                    // 'SERVIÇOS DE LIMPEZA INDUSTRIAL'
  detalhes: string                  // 'TANQUE INSTALADO NA PLANTA'
  mao_de_obra: string | null        // 'ER-1+4 / 01 supervisor / 04 auxiliares'
  unidade: UnidadeMedida
  faixa: string | null              // 'ATÉ 500 BBL OU 80 m³'
  faixa_min: number | null          // para ordenação numérica
  faixa_max: number | null
  preco_normal: number
  preco_extra: number               // +30% serviço extraordinário
  cfop_lc116: string | null
  observacoes: string | null
}

export type TPUItemInsert = Omit<TPUItem, 'id'>

// ─── PROPOSTAS (CPU / PTC / CT) ───────────────────────────────────────────────
export interface Proposta {
  id: string
  numero: string                    // ex: 'CPU-045/2022'
  tipo: TipoDocumento
  revisao: number
  cliente_id: string
  contato_id: string | null
  tpu_id: string | null             // TPU de referência (para rastreabilidade)
  status: StatusProposta
  titulo: string
  descricao_servico: string | null
  data_emissao: string
  data_validade: string
  prazo_execucao: string | null
  prazo_pagamento: string | null    // '45 DIAS', '30 DDL'
  forma_pagamento: string | null    // 'BOLETO CEF', 'NFS-e'
  valor_total: number
  observacoes: string | null
  // Impostos aplicados no momento da emissão (snapshot imutável)
  iss_percentual: number | null
  ir_percentual: number | null
  inss_percentual: number | null
  pis_percentual: number | null
  cofins_percentual: number | null
  csll_percentual: number | null
  // Metadados
  criado_por: string
  aprovado_por: string | null
  aprovado_em: string | null
  numero_formatado: string | null   // gerado por trigger
  created_at: string
  updated_at: string
  // Relations
  cliente?: Cliente
  contato?: Contato
  itens?: PropostaItem[]
}

export type PropostaInsert = Omit<
  Proposta,
  'id' | 'numero_formatado' | 'created_at' | 'updated_at' | 'cliente' | 'contato' | 'itens'
>

export interface PropostaItem {
  id: string
  proposta_id: string
  ordem: number
  cod_servico: string | null        // '1.024', '1.056', '4.035'
  cfop_lc116: string | null
  descricao_escopo: string
  descricao_detalhes: string | null
  mao_de_obra: string | null
  equipamentos: string | null
  unidade: UnidadeMedida
  faixa: string | null
  tipo_preco: TipoPreco
  // SNAPSHOT DE PREÇO — imutável após criação
  preco_unitario_snapshot: number
  quantidade: number
  valor_total: number              // preco_unitario_snapshot * quantidade
  observacoes: string | null
  tpu_item_id: string | null       // referência de onde veio o preço
}

export type PropostaItemInsert = Omit<PropostaItem, 'id'>

// ─── ORDENS DE SERVIÇO ────────────────────────────────────────────────────────
export interface OrdemServico {
  id: string
  numero: string
  proposta_id: string | null
  cliente_id: string
  status: StatusOS
  tipo_servico: TipoServico
  titulo: string
  descricao: string | null
  data_agendada: string | null
  data_inicio: string | null
  data_conclusao: string | null
  local_logradouro: string | null
  local_municipio: string | null
  local_uf: string | null
  equipe_ids: string[]             // array de IDs de funcionários
  equipamento_ids: string[]        // array de IDs de equipamentos
  numero_cdf: string | null        // Certificado de Destinação Final
  numero_manifesto: string | null  // Manifesto de Resíduos
  residuo_tipo: string | null      // 'F099 - RESÍDUOS OLEOSOS'
  residuo_quantidade_ton: number | null
  residuo_destinatario: string | null  // 'ESSENCIS S/A'
  observacoes: string | null
  criado_por: string
  created_at: string
  updated_at: string
  // Relations
  cliente?: Cliente
  proposta?: Proposta
}

export type OrdemServicoInsert = Omit<
  OrdemServico,
  'id' | 'created_at' | 'updated_at' | 'cliente' | 'proposta'
>

// ─── EQUIPAMENTOS ─────────────────────────────────────────────────────────────
export interface Equipamento {
  id: string
  codigo: string
  descricao: string
  tipo: string          // 'Caminhão Vácuo', 'Hidrojato', 'Isotanque', etc.
  placa: string | null
  capacidade: string | null
  ano_fabricacao: number | null
  ativo: boolean
  // Certificações (alertas de vencimento)
  cert_inmetro_validade: string | null
  cert_antt_validade: string | null
  cert_ibama_validade: string | null
  cert_cipp_validade: string | null
  observacoes: string | null
  created_at: string
}

export type EquipamentoInsert = Omit<Equipamento, 'id' | 'created_at'>
