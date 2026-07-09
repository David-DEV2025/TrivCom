// ─────────────────────────────────────────────────────────────────────────────
// MOTOR DE FRETE — TrivCom v2.0
// Cálculo de custos de transporte via tabela ANTT local (PNCP) + Google Maps.
//
// DECISÃO DE ARQUITETURA — Tabela local PNCP em vez de scraping:
//   Scraping do site ANTT é frágil (HTML muda sem aviso) e juridicamente
//   questionável. A Planilha Nacional de Custos de Transporte (PNCP) é um
//   documento público que a ANTT atualiza periodicamente. Importamos os
//   valores uma vez e os armazenamos em `antt_tabela_custos`. O usuário
//   pode atualizar quando a ANTT publicar nova tabela.
//
// BASE DE ORIGEM FIXA — Perenyi/Ambicontrol:
//   Jardim Primavera, Duque de Caxias/RJ
//   Lat: -22.7811, Lng: -43.3097
// ─────────────────────────────────────────────────────────────────────────────

export const BASE_PERENYI = {
  lat: -22.7811,
  lng: -43.3097,
  endereco: 'Rua Projetada, 07 — Jardim Primavera, Duque de Caxias, RJ',
  municipio: 'Duque de Caxias',
  uf: 'RJ',
}

// Consumo médio padrão da frota Perenyi (sobrepõe ANTT se o usuário não ajustar)
export const CONSUMO_MEDIO_PADRAO: Record<string, number> = {
  caminhao_toco:  3.95,   // km/litro — configurável
  caminhao_truck: 2.80,   // km/litro — configurável
  carreta:        2.60,
  vanderleia:     2.40,
}

export const PRECO_DIESEL_PADRAO = 7.24   // R$/litro — configurável pelo usuário

export interface VeiculoConfig {
  tipo: string          // 'caminhao_toco' | 'caminhao_truck' | 'carreta' | 'vanderleia'
  consumo_kmL: number   // km/litro (pode ser sobrescrito pelo usuário)
  preco_diesel: number  // R$/litro (pode ser sobrescrito pelo usuário)
}

export interface RotaGoogle {
  indice: number
  resumo: string        // ex: "BR-116 / Via Magé" ou "BR-101 / Ponte Rio-Niterói"
  distancia_km: number
  duracao_min: number
  polyline: string      // para exibição no mapa
}

export interface CalculoFreteInput {
  distancia_km: number          // distância selecionada pelo usuário
  veiculo: VeiculoConfig
  custo_total_antt_por_km: number  // da tabela antt_tabela_custos
  pedagio_antt_por_km: number      // da tabela antt_tabela_custos
  pedagio_real: number | null      // se o usuário informar pedágio real pesquisado
  diaria_equipamento: number       // R$ 600,00 padrão (configurável)
  servico_extraordinario: boolean  // +30% se fora do horário normal
}

export interface CalculoFreteResultado {
  // Distância total (ida + volta)
  distancia_total_km: number
  // Combustível
  litros_consumidos: number
  custo_combustivel: number
  // Pedágios
  custo_pedagio: number
  pedagio_fonte: 'antt' | 'real'
  // Equipamento
  custo_equipamento: number
  // Adicional extraordinário
  adicional_extraordinario: number
  // Total de custos diretos de frete
  custo_total_frete: number
  // Markup Divisor para formação de preço final
  // FÓRMULA: preço_final = custo_total / (1 - (taxa_adm + tributos + margem) / 100)
  markup_divisor_sugerido: number
}

/**
 * Calcula os custos de frete completos dado uma rota e configuração de veículo.
 * Aplica a metodologia Markup Divisor conforme especificado para a Perenyi.
 *
 * ATENÇÃO: este cálculo é feito SERVER-SIDE em Server Actions —
 * nunca executar no cliente para não expor a lógica de precificação.
 */
export function calcularFrete(input: CalculoFreteInput): CalculoFreteResultado {
  // Ida e volta a partir da base
  const distancia_total_km = Number((input.distancia_km * 2).toFixed(2))

  // Combustível
  const litros_consumidos = Number((distancia_total_km / input.veiculo.consumo_kmL).toFixed(3))
  const custo_combustivel = Number((litros_consumidos * input.veiculo.preco_diesel).toFixed(2))

  // Pedágio — usa o real se informado, senão usa ANTT como referência
  const custo_pedagio = input.pedagio_real != null
    ? input.pedagio_real
    : Number((distancia_total_km * input.pedagio_antt_por_km).toFixed(2))

  const pedagio_fonte: 'antt' | 'real' = input.pedagio_real != null ? 'real' : 'antt'

  // Equipamento (diária fixa)
  const custo_equipamento = input.diaria_equipamento

  // Subtotal antes do extraordinário
  const subtotal = custo_combustivel + custo_pedagio + custo_equipamento

  // Adicional extraordinário: +30% sobre o total se fora do horário
  const adicional_extraordinario = input.servico_extraordinario
    ? Number((subtotal * 0.30).toFixed(2))
    : 0

  const custo_total_frete = Number((subtotal + adicional_extraordinario).toFixed(2))

  // Markup Divisor sugerido com parâmetros padrão da Perenyi:
  // Taxa Adm 10% + Tributos 21.93% + Margem Lucro 25% = 56.93%
  // Divisor = 1 - 0.5693 = 0.4307
  const markup_divisor_sugerido = 1 - ((10 + 21.93 + 25) / 100)

  return {
    distancia_total_km,
    litros_consumidos,
    custo_combustivel,
    custo_pedagio,
    pedagio_fonte,
    custo_equipamento,
    adicional_extraordinario,
    custo_total_frete,
    markup_divisor_sugerido,
  }
}

/**
 * Calcula o preço final de frete usando o Markup Divisor.
 * preço_final = custo_direto / markup_divisor
 * Arredondamento sempre para CIMA nas casas decimais (padrão Perenyi).
 */
export function aplicarMarkupDivisor(
  custo_direto: number,
  taxa_adm_pct: number = 10,
  tributos_pct: number = 21.93,
  margem_lucro_pct: number = 25
): {
  markup_divisor: number
  preco_final: number
  preco_arredondado: number
  detalhamento: {
    custo_direto: number
    taxa_adm: number
    tributos: number
    margem_lucro: number
  }
} {
  const soma_percentuais = (taxa_adm_pct + tributos_pct + margem_lucro_pct) / 100
  const markup_divisor = Number((1 - soma_percentuais).toFixed(6))

  if (markup_divisor <= 0) {
    throw new Error('Soma dos percentuais supera 100% — revisão necessária')
  }

  const preco_final = custo_direto / markup_divisor

  // Arredondamento para cima (ceil) nas casas decimais — padrão Perenyi
  const preco_arredondado = Math.ceil(preco_final * 100) / 100

  const detalhamento = {
    custo_direto,
    taxa_adm:     Number((preco_arredondado * taxa_adm_pct / 100).toFixed(2)),
    tributos:     Number((preco_arredondado * tributos_pct / 100).toFixed(2)),
    margem_lucro: Number((preco_arredondado * margem_lucro_pct / 100).toFixed(2)),
  }

  return { markup_divisor, preco_final, preco_arredondado, detalhamento }
}

/**
 * Determina se o horário de execução configura serviço extraordinário.
 * REGRA PERENYI: após 18h em dias úteis, fins de semana e feriados → +30%
 * (mesmo critério já em uso em src/lib/pricing/engine.ts — centralizado aqui
 * para evitar duplicação)
 */
export function isHorarioExtraordinario(data: Date, ehFeriado = false): boolean {
  const dia = data.getDay()  // 0=dom, 6=sab
  const hora = data.getHours()
  if (ehFeriado) return true
  if (dia === 0 || dia === 6) return true
  if (hora >= 18 || hora < 7) return true
  return false
}
