import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Utilitário para classes Tailwind condicionais
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── FORMATADORES ────────────────────────────────────────────────────────────

// Formata valor em BRL: 10497.80 → "R$ 10.497,80"
export function formatBRL(value: number | null | undefined): string {
  if (value == null) return 'R$ 0,00'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// Formata data ISO para exibição: "2026-01-22" → "22/01/2026"
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: ptBR })
  } catch {
    return dateStr
  }
}

// Formata data por extenso: "2026-01-22" → "22 de janeiro de 2026"
export function formatDateExtended(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
  } catch {
    return dateStr
  }
}

// Formata CNPJ: "32171472000101" → "32.171.472/0001-01"
export function formatCNPJ(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '')
  if (digits.length !== 14) return cnpj
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}

// Formata CEP: "25213187" → "25.213-187"
export function formatCEP(cep: string): string {
  const digits = cep.replace(/\D/g, '')
  if (digits.length !== 8) return cep
  return digits.replace(/(\d{5})(\d{3})/, '$1-$2')
}

// ─── ALERTAS DE VENCIMENTO ───────────────────────────────────────────────────

export type AlertaNivel = 'critico' | 'atencao' | 'ok'

export interface AlertaVencimento {
  nivel: AlertaNivel
  diasRestantes: number
  label: string
}

// CRÍTICO: computado em chamada, não em nível de módulo
export function verificarVencimento(dataStr: string | null | undefined): AlertaVencimento {
  if (!dataStr) return { nivel: 'ok', diasRestantes: 999, label: 'Sem vencimento' }

  const hoje = new Date() // ← chamado sempre que a função é invocada
  const vencimento = parseISO(dataStr)
  const dias = differenceInDays(vencimento, hoje)

  if (dias < 0) return { nivel: 'critico', diasRestantes: dias, label: `Vencido há ${Math.abs(dias)}d` }
  if (dias <= 30) return { nivel: 'critico', diasRestantes: dias, label: `Vence em ${dias}d` }
  if (dias <= 90) return { nivel: 'atencao', diasRestantes: dias, label: `Vence em ${dias}d` }
  return { nivel: 'ok', diasRestantes: dias, label: `Válido (${dias}d)` }
}

// ─── NUMERAÇÃO DE DOCUMENTOS ─────────────────────────────────────────────────

// Gera o próximo número de proposta no formato CPU-NNN/AAAA
export function gerarNumeroProposta(
  tipo: 'CPU' | 'PTC' | 'CT',
  sequencial: number,
  ano?: number
): string {
  const anoRef = ano ?? new Date().getFullYear()
  const seq = String(sequencial).padStart(3, '0')
  return `${tipo}-${seq}/${anoRef}`
}

// ─── CÁLCULOS FISCAIS ────────────────────────────────────────────────────────

export interface ImpostosNFSe {
  iss: number      // 2% ou 3% dependendo do CFOP
  ir: number       // 1%
  inss: number     // 11% sobre base M.O (50%)
  pis: number      // 0,65%
  cofins: number   // 3%
  csll: number     // 1%
  totalRetencoes: number
  baseInss: number  // 50% do valor bruto
}

// Calcula retenções conforme padrão da Perenyi (CFOP 7.09 / 7.10)
export function calcularImpostosNFSe(
  valorBruto: number,
  cfop: string | null,
  issRetido: boolean
): ImpostosNFSe {
  // ISS: 3% para CFOP 7.10, 2% para demais, 0% se ISS isento
  const iss = issRetido ? (cfop === '7.10' ? 0.03 : 0.02) : 0
  const ir = 0.01
  const baseInss = valorBruto * 0.50   // M.O = 50% do total
  const inss = baseInss * 0.11
  const pis = valorBruto * 0.0065
  const cofins = valorBruto * 0.03
  const csll = valorBruto * 0.01

  const totalRetencoes = (valorBruto * iss) + (valorBruto * ir) + inss + pis + cofins + csll

  return {
    iss: valorBruto * iss,
    ir: valorBruto * ir,
    inss,
    pis,
    cofins,
    csll,
    totalRetencoes,
    baseInss,
  }
}

// Status de proposta em português
export function labelStatusProposta(status: string): string {
  const map: Record<string, string> = {
    rascunho: 'Rascunho',
    enviada: 'Enviada',
    aprovada: 'Aprovada',
    reprovada: 'Reprovada',
    cancelada: 'Cancelada',
  }
  return map[status] ?? status
}

export function corStatusProposta(status: string): string {
  const map: Record<string, string> = {
    rascunho: 'text-gray-500 bg-gray-100',
    enviada: 'text-blue-700 bg-blue-100',
    aprovada: 'text-green-700 bg-green-100',
    reprovada: 'text-red-700 bg-red-100',
    cancelada: 'text-orange-700 bg-orange-100',
  }
  return map[status] ?? 'text-gray-500 bg-gray-100'
}

export function corStatusOS(status: string): string {
  const map: Record<string, string> = {
    pendente: 'text-yellow-700 bg-yellow-100',
    em_execucao: 'text-blue-700 bg-blue-100',
    concluida: 'text-green-700 bg-green-100',
    cancelada: 'text-red-700 bg-red-100',
  }
  return map[status] ?? 'text-gray-500 bg-gray-100'
}
