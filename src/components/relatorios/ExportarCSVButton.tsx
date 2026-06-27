'use client'

import { Button } from '@/components/ui'
import { Download } from 'lucide-react'

interface Props {
  dados: Record<string, unknown>[]
  nomeArquivo: string
}

/**
 * Gera e faz download de um CSV client-side — sem requisição adicional ao
 * servidor, usando apenas os dados já renderizados na página.
 */
export default function ExportarCSVButton({ dados, nomeArquivo }: Props) {
  function handleExportar() {
    if (dados.length === 0) return

    const cabecalho = Object.keys(dados[0])
    const linhas = dados.map(row =>
      cabecalho.map(col => {
        const val = row[col]
        const str = val == null ? '' : String(val)
        // Escapa valores com vírgula, aspas ou quebra de linha
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str
      }).join(',')
    )

    const csv = [cabecalho.join(','), ...linhas].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nomeArquivo
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Button variant="secondary" size="sm" icon={<Download size={13} />} onClick={handleExportar}>
      Exportar CSV
    </Button>
  )
}
