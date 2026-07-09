// ─────────────────────────────────────────────────────────────────────────────
// MOTOR DE DRE — TrivCom v2.0
// Demonstrativo de Resultado da Perenyi/Ambicontrol por proposta ou período.
//
// REGRA FUNDAMENTAL sobre resíduos:
//   A receita de destinação de resíduos (Ambicontrol/Orizon) NÃO entra na
//   formação do preço operacional. Ela aparece SOMENTE no DRE, separada,
//   considerando a bitributação do repasse para a empresa receptora.
// ─────────────────────────────────────────────────────────────────────────────
import type { DREInput, DREResultado } from '@/types/trivano'

const TAXA_ADMINISTRATIVA_DEFAULT = 10     // %
const TRIBUTOS_DEFAULT = 21.93             // % (PIS+COFINS+ISS+CSLL+IR)

/**
 * Calcula o DRE completo a partir dos inputs de receita e custo.
 * Todos os valores em R$.
 */
export function calcularDRE(input: DREInput): DREResultado {
  const taxaAdmPct = input.taxa_administrativa_pct ?? TAXA_ADMINISTRATIVA_DEFAULT
  const tributosPct = input.tributos_pct ?? TRIBUTOS_DEFAULT

  // Receita total
  const receita_total = Number((input.receita_operacional + input.receita_residuos).toFixed(2))

  // Custos diretos (somente sobre a parte operacional)
  const custo_direto_total = Number((
    input.custo_mao_obra +
    input.custo_combustivel +
    input.custo_pedagio +
    input.custo_equipamento
  ).toFixed(2))

  // Overhead sobre a receita operacional
  const taxa_administrativa_val = Number((input.receita_operacional * taxaAdmPct / 100).toFixed(2))
  const tributos_val             = Number((input.receita_operacional * tributosPct / 100).toFixed(2))

  // Lucro operacional (excluindo resíduos)
  const lucro_operacional_bruto = Number((
    input.receita_operacional - custo_direto_total - taxa_administrativa_val - tributos_val
  ).toFixed(2))

  // Margem de resíduos — receita de destinação menos o repasse (bitributado)
  // O repasse já embute a tributação da empresa receptora (bitributação)
  const margem_residuos = Number((input.receita_residuos - input.custo_repasse_residuos).toFixed(2))

  // Lucro líquido real = operacional + margem de resíduos
  const lucro_liquido_real = Number((lucro_operacional_bruto + margem_residuos).toFixed(2))

  // Margem percentual sobre receita total
  const margem_pct = receita_total > 0
    ? Number(((lucro_liquido_real / receita_total) * 100).toFixed(2))
    : 0

  // Dados para o gráfico pizza — 4 fatias sobre a receita operacional
  const pizza = {
    lucro_liquido:      Math.max(0, lucro_liquido_real),
    custos_diretos:     custo_direto_total,
    taxa_administrativa: taxa_administrativa_val,
    tributos:           tributos_val,
  }

  return {
    receita_operacional: input.receita_operacional,
    receita_residuos: input.receita_residuos,
    receita_total,
    custo_direto_total,
    taxa_administrativa_val,
    tributos_val,
    lucro_operacional_bruto,
    margem_residuos,
    lucro_liquido_real,
    margem_pct,
    pizza,
  }
}

/**
 * Calcula a comissão da TRIVANO sobre um valor faturado pelo Grupo Perenyi.
 * A base de cálculo é o Valor Líquido (bruto - impostos),
 * conforme Cláusula 1 do Anexo I do contrato TRIVANO.
 */
export function calcularComissaoTRIVANO(
  valorBruto: number,
  impostosSobreVenda: number,
  percentualComissao: number
): {
  valorLiquidoBase: number
  valorComissao: number
} {
  const valorLiquidoBase = Number((valorBruto - impostosSobreVenda).toFixed(2))
  const valorComissao    = Number((valorLiquidoBase * percentualComissao / 100).toFixed(2))
  return { valorLiquidoBase, valorComissao }
}

/**
 * Seleciona a categoria de comissão do cliente e retorna o percentual correto.
 * Categorias conforme Anexo I do contrato TRIVANO × Perenyi/Ambicontrol.
 */
export function selecionarPercentualComissao(
  categoria: 'ativo' | 'inativo' | 'novo',
  contratante: {
    comissao_modo: string
    comissao_ativos_pct: number | null
    comissao_inativos_pct: number | null
    comissao_novos_pct: number | null
  }
): number {
  if (contratante.comissao_modo === 'sem_comissao') return 0

  switch (categoria) {
    case 'ativo':   return contratante.comissao_ativos_pct   ?? 0
    case 'inativo': return contratante.comissao_inativos_pct ?? 0
    case 'novo':    return contratante.comissao_novos_pct    ?? 0
    default:        return 0
  }
}
