'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { registrarBoletoInter } from '@/actions/faturamento-trivano'
import { Input, Button } from '@/components/ui'
import { CreditCard, ExternalLink } from 'lucide-react'

interface Props {
  nfseId: string
  valorTotal: number
  boletoExistente: {
    numero: string | null
    linha_digitavel: string | null
    pix_copia_cola: string | null
    vencimento: string | null
    status: string | null
  }
}

/**
 * Registro manual de boleto emitido pelo Banco Inter PJ.
 *
 * Banco Inter oferece API gratuita para conta PJ, mas requer:
 *  - Certificado digital
 *  - Aprovação do cadastro na API
 *  - Credenciais OAuth2 específicas da conta
 *
 * Por enquanto o fluxo é manual:
 *  1. Usuário emite no app/site do Banco Inter
 *  2. Copia os dados e registra aqui para rastreamento
 *
 * Quando integração via API Inter estiver disponível,
 * substituir este formulário por chamada automática.
 */
export default function RegistrarBoletoForm({ nfseId, valorTotal, boletoExistente }: Props) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  const [numero, setNumero] = useState(boletoExistente.numero ?? '')
  const [linhaDigitavel, setLinhaDigitavel] = useState(boletoExistente.linha_digitavel ?? '')
  const [pixCopiaCola, setPixCopiaCola] = useState(boletoExistente.pix_copia_cola ?? '')
  const [vencimento, setVencimento] = useState(boletoExistente.vencimento ?? '')
  const [valor, setValor] = useState(String(valorTotal))

  async function copiarLinha() {
    if (!linhaDigitavel) return
    await navigator.clipboard.writeText(linhaDigitavel)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  async function handleSalvar() {
    setErro(null)
    if (!numero.trim()) { setErro('Informe o número do boleto'); return }
    if (!linhaDigitavel.trim()) { setErro('Informe a linha digitável'); return }
    if (!vencimento) { setErro('Informe a data de vencimento'); return }
    setLoading(true)
    const result = await registrarBoletoInter(nfseId, {
      numero,
      linha_digitavel: linhaDigitavel,
      pix_copia_cola: pixCopiaCola || null,
      valor: Number(valor),
      vencimento,
      url: null,
    })
    if (result.error) { setErro(result.error); setLoading(false); return }
    setLoading(false)
    setAberto(false)
    router.refresh()
  }

  // Se boleto já registrado — exibe resumo e opção de editar
  if (boletoExistente.numero && !aberto) {
    return (
      <div className="border border-gray-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Boleto Banco Inter</p>
          <Button size="sm" variant="ghost" onClick={() => setAberto(true)}>Editar</Button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-gray-500 text-xs">Número</p>
            <p className="text-white font-mono">{boletoExistente.numero}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">Vencimento</p>
            <p className="text-white">{boletoExistente.vencimento}</p>
          </div>
        </div>
        {boletoExistente.linha_digitavel && (
          <div>
            <p className="text-gray-500 text-xs mb-1">Linha Digitável</p>
            <div className="flex items-center gap-2">
              <p className="text-white font-mono text-xs bg-gray-900 rounded px-2 py-1 flex-1 truncate">
                {boletoExistente.linha_digitavel}
              </p>
              <Button size="sm" variant="secondary" onClick={copiarLinha}>
                {copiado ? 'Copiado!' : 'Copiar'}
              </Button>
            </div>
          </div>
        )}
        {boletoExistente.pix_copia_cola && (
          <div>
            <p className="text-gray-500 text-xs mb-1">PIX Copia e Cola</p>
            <div className="flex items-center gap-2">
              <p className="text-white font-mono text-xs bg-gray-900 rounded px-2 py-1 flex-1 truncate">
                {boletoExistente.pix_copia_cola}
              </p>
              <Button size="sm" variant="secondary" onClick={async () => {
                await navigator.clipboard.writeText(boletoExistente.pix_copia_cola!)
              }}>Copiar</Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (!aberto) {
    return (
      <div className="flex gap-2">
        <a
          href="https://conta.inter.com.br"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600 transition-colors"
        >
          <ExternalLink size={12} />
          Abrir Banco Inter
        </a>
        <Button size="sm" variant="secondary" icon={<CreditCard size={13} />} onClick={() => setAberto(true)}>
          Registrar Boleto
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-3 border border-blue-900/50 rounded-xl p-4 bg-blue-950/10">
      <p className="text-xs font-semibold text-blue-400 uppercase tracking-wide">
        Registrar Boleto — Banco Inter PJ
      </p>
      <p className="text-xs text-gray-500">
        Emita o boleto no app ou site do Banco Inter e registre os dados abaixo.
      </p>
      {erro && (
        <div className="bg-red-950 border border-red-800 text-red-300 text-xs rounded-lg px-3 py-2">{erro}</div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input label="Número do Boleto *" value={numero} onChange={e => setNumero(e.target.value)} placeholder="Ex: 00190.00009..." />
        <Input label="Vencimento *" type="date" value={vencimento} onChange={e => setVencimento(e.target.value)} />
      </div>
      <Input label="Valor (R$)" type="number" step="0.01" value={valor} onChange={e => setValor(e.target.value)} />
      <Input
        label="Linha Digitável *"
        value={linhaDigitavel}
        onChange={e => setLinhaDigitavel(e.target.value)}
        placeholder="00190.00009 01234.560009 00000.000001 1 00000000000000"
      />
      <Input
        label="PIX Copia e Cola (opcional)"
        value={pixCopiaCola}
        onChange={e => setPixCopiaCola(e.target.value)}
        placeholder="00020126..."
      />
      <div className="flex gap-2">
        <Button size="sm" loading={loading} onClick={handleSalvar} icon={<CreditCard size={13} />}>
          Salvar Boleto
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
      </div>
    </div>
  )
}
