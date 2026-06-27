// ─────────────────────────────────────────────────────────────────────────────
// MOTOR DE PRECIFICAÇÃO — TrivCom
// Regras críticas de negócio para formação de preços em propostas.
// ⚠️ Qualquer alteração aqui impacta diretamente a margem de lucro da Perenyi.
// ─────────────────────────────────────────────────────────────────────────────
import type { TPUItem, TipoPreco } from '@/types/database'

export interface ItemPrecificado {
  tpuItemId: string
  precoBase: number          // preco_normal ou preco_extra, conforme tipoPreco
  tipoPreco: TipoPreco
  quantidade: number
  valorTotal: number
}

/**
 * Seleciona o preço correto do item de TPU conforme o tipo (normal/extra).
 *
 * REGRA DE NEGÓCIO: serviços executados em caráter extraordinário (após 18h
 * em dias úteis até 07h do dia seguinte, finais de semana ou feriado) recebem
 * acréscimo de 30% — já embutido no campo `preco_extra` da TPU, que é
 * pré-calculado e gravado na tabela de origem (não recalculado em runtime).
 */
export function selecionarPrecoTPU(item: TPUItem, tipoPreco: TipoPreco): number {
  return tipoPreco === 'EXTRA' ? item.preco_extra : item.preco_normal
}

/**
 * Calcula o valor total de um item de proposta.
 * O preço unitário usado aqui DEVE ser o snapshot gravado no momento da
 * criação da proposta — nunca relido da TPU em tempo real, para preservar
 * a imutabilidade histórica de propostas já emitidas.
 */
export function calcularValorItem(precoUnitarioSnapshot: number, quantidade: number): number {
  return Number((precoUnitarioSnapshot * quantidade).toFixed(2))
}

/**
 * Soma o valor total de uma lista de itens de proposta.
 */
export function calcularValorTotalProposta(itens: { valor_total: number }[]): number {
  return Number(itens.reduce((acc, item) => acc + item.valor_total, 0).toFixed(2))
}

/**
 * Taxa de mobilização/desmobilização em caso de cancelamento do serviço
 * após a equipe já ter se apresentado na origem.
 * REGRA: 50% do valor do serviço solicitado.
 */
export function calcularTaxaCancelamento(valorServico: number): number {
  return Number((valorServico * 0.5).toFixed(2))
}

/**
 * Determina se um horário de execução se enquadra como "extraordinário"
 * conforme cláusula padrão da Perenyi:
 * 18h (dias úteis) até 07h do dia seguinte, ou qualquer hora em fim de
 * semana/feriado.
 *
 * NOTA: feriados nacionais/municipais devem ser informados externamente
 * (não há cálculo de feriado móvel embutido aqui — isso deve vir de uma
 * tabela de calendário ou API de feriados).
 */
export function isHorarioExtraordinario(data: Date, ehFeriado = false): boolean {
  const diaSemana = data.getDay() // 0 = domingo, 6 = sábado
  const hora = data.getHours()

  if (ehFeriado) return true
  if (diaSemana === 0 || diaSemana === 6) return true   // fim de semana
  if (hora >= 18 || hora < 7) return true                // fora do horário comercial

  return false
}

/**
 * Pricing tier helper para serviços cobrados por faixa de volume (BBL/m³).
 * Usado para localizar automaticamente qual item de TPU corresponde
 * ao volume informado pelo usuário (ex: 850 BBL → faixa "501 até 1000 BBL").
 */
export function localizarFaixaPorVolume(
  itens: TPUItem[],
  volume: number
): TPUItem | null {
  const candidatos = itens
    .filter(i => i.faixa_min != null && i.faixa_max != null)
    .sort((a, b) => (a.faixa_min ?? 0) - (b.faixa_min ?? 0))

  for (const item of candidatos) {
    if (volume >= (item.faixa_min ?? 0) && volume <= (item.faixa_max ?? Infinity)) {
      return item
    }
  }

  // Volume acima de todas as faixas definidas → retorna a faixa "ACIMA DE"
  const faixaAcima = itens.find(i => i.faixa?.toUpperCase().includes('ACIMA'))
  return faixaAcima ?? null
}
