'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarCampanha, adicionarDestinatarios } from '@/actions/mala-direta'
import { Card, CardHeader, CardTitle, CardContent, Input, Textarea, Button } from '@/components/ui'
import { Mail, Plus, Trash2 } from 'lucide-react'

interface Posto {
  id: string; nome_fantasia: string | null; razao_social: string
  email_contato: string; municipio: string; uf: string
}

interface Props { postos: Posto[]; postoIdInicial?: string }

const TEMPLATE_PADRAO = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
body{font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333}
.header{background:#16a34a;color:white;padding:24px;border-radius:8px;text-align:center;margin-bottom:24px}
.content{padding:0 8px}
.btn{display:inline-block;background:#16a34a;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;margin-top:16px}
.footer{margin-top:32px;padding-top:16px;border-top:1px solid #eee;font-size:12px;color:#888;text-align:center}
</style></head>
<body>
<div class="header">
  <h1>PERENYI — Serviços Técnicos de Limpeza Industrial</h1>
</div>
<div class="content">
  <p>Prezados,</p>
  <p>Gostaríamos de apresentar nossos serviços especializados em <strong>limpeza industrial de tanques e equipamentos</strong>, 
  coleta e destinação de resíduos oleosos e efluentes, além de transporte rodoviário de cargas.</p>
  <p>Com mais de 37 anos de experiência no setor, a Perenyi atende postos, distribuidoras e empresas 
  do segmento de combustíveis em toda a região do Rio de Janeiro.</p>
  <a href="https://perenyi.com.br" class="btn">Solicitar Orçamento</a>
</div>
<div class="footer">
  <p>Perenyi Serviços Técnicos de Limpeza Industrial Ltda | Duque de Caxias - RJ</p>
  <p><a href="{{OPTOUT_LINK}}">Cancelar recebimento de e-mails</a></p>
</div>
</body>
</html>`

export default function MalaDiretaForm({ postos, postoIdInicial }: Props) {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [campanhaId, setCampanhaId] = useState<string | null>(null)

  const [titulo, setTitulo] = useState('')
  const [assunto, setAssunto] = useState('Perenyi — Serviços de Limpeza Industrial')
  const [template, setTemplate] = useState(TEMPLATE_PADRAO)

  const [selecionados, setSelecionados] = useState<string[]>(postoIdInicial ? [postoIdInicial] : [])

  function togglePosto(id: string) {
    setSelecionados(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function handleCriarCampanha() {
    setErro(null)
    if (!titulo.trim()) { setErro('Informe o título da campanha'); return }
    if (!assunto.trim()) { setErro('Informe o assunto do e-mail'); return }
    if (!template.includes('{{OPTOUT_LINK}}')) {
      setErro('O template deve incluir {{OPTOUT_LINK}} para o link de cancelamento (LGPD)'); return
    }
    setLoading(true)
    const result = await criarCampanha({ titulo, assunto_email: assunto, template_html: template })
    if (result.error) { setErro(result.error); setLoading(false); return }
    setCampanhaId(result.data!.id)
    setLoading(false)
    setStep(2)
  }

  async function handleAdicionarEnviar() {
    if (!campanhaId) return
    setErro(null)
    if (selecionados.length === 0) { setErro('Selecione ao menos um destinatário'); return }
    setLoading(true)
    const result = await adicionarDestinatarios(campanhaId, selecionados)
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push(`/trivano/mala-direta/${campanhaId}`)
  }

  return (
    <div className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      {/* Stepper */}
      <div className="flex items-center gap-3">
        {[{ n: 1, l: 'Criar Campanha' }, { n: 2, l: 'Selecionar Destinatários' }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-2">
            {i > 0 && <div className="w-12 h-px bg-gray-700" />}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${step >= s.n ? 'bg-green-950 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${step >= s.n ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-500'}`}>{s.n}</span>
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {step === 1 && (
        <>
          <Card>
            <CardHeader><CardTitle>Dados da Campanha</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Input label="Título da Campanha *" value={titulo} onChange={e => setTitulo(e.target.value)}
                placeholder="Ex: Prospecção Postos Q2/2026" />
              <Input label="Assunto do E-mail *" value={assunto} onChange={e => setAssunto(e.target.value)}
                placeholder="Ex: Perenyi — Serviços de Limpeza Industrial" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Template HTML do E-mail</CardTitle>
              <span className="text-xs text-gray-500">Use {'{{OPTOUT_LINK}}'} onde deve aparecer o link de cancelamento</span>
            </CardHeader>
            <CardContent>
              <Textarea value={template} onChange={e => setTemplate(e.target.value)} rows={16}
                className="font-mono text-xs" />
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button loading={loading} onClick={handleCriarCampanha} icon={<Mail size={14} />}>
              Avançar — Selecionar Destinatários
            </Button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Destinatários Disponíveis</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelecionados(postos.map(p => p.id))}>
                  Todos ({postos.length})
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setSelecionados([])}>Limpar</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {postos.length === 0 && (
                  <p className="text-gray-600 text-sm text-center py-6">
                    Nenhum lead com e-mail cadastrado e aceite de mala direta ativo.
                  </p>
                )}
                {postos.map(p => (
                  <label key={p.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${selecionados.includes(p.id) ? 'border-green-700 bg-green-950/20' : 'border-gray-800 hover:border-gray-700'}`}>
                    <input type="checkbox" checked={selecionados.includes(p.id)} onChange={() => togglePosto(p.id)} className="accent-green-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{p.nome_fantasia || p.razao_social}</p>
                      <p className="text-xs text-gray-500">{p.email_contato} · {p.municipio}/{p.uf}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-800">
                <p className="text-sm text-gray-400">
                  <span className="text-green-400 font-bold">{selecionados.length}</span> destinatário(s) selecionado(s)
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="bg-yellow-950/30 border border-yellow-900/50 rounded-xl px-4 py-3">
            <p className="text-xs text-yellow-400">
              ⚠️ Os e-mails serão disparados imediatamente via Resend após confirmar.
              Cada e-mail inclui link de opt-out individual (conformidade LGPD).
              Limite gratuito: 100 e-mails/dia.
            </p>
          </div>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(1)}>Voltar</Button>
            <Button loading={loading} onClick={handleAdicionarEnviar} icon={<Mail size={14} />}>
              Confirmar e Disparar Campanha
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
