import { createClient } from '@/lib/supabase/server'
import { formatDate, verificarVencimento } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, AlertTriangle, ShieldCheck, ShieldOff, ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import EquipamentoCertificacoesForm from '@/components/equipamentos/EquipamentoCertificacoesForm'

export const dynamic = 'force-dynamic'

const CERTIFICACOES = [
  { key: 'cert_inmetro_validade' as const, label: 'INMETRO / CIPP', descricao: 'Teste de carga e partículas magnéticas' },
  { key: 'cert_antt_validade' as const, label: 'ANTT', descricao: 'Habilitação para transporte de cargas perigosas' },
  { key: 'cert_ibama_validade' as const, label: 'IBAMA', descricao: 'Licença ambiental para transporte de resíduos' },
  { key: 'cert_cipp_validade' as const, label: 'CIPP', descricao: 'Certificado de inspeção veicular' },
]

function AlertaIcon({ nivel }: { nivel: string }) {
  if (nivel === 'critico') return <ShieldOff size={16} className="text-red-400" />
  if (nivel === 'atencao') return <ShieldAlert size={16} className="text-yellow-400" />
  return <ShieldCheck size={16} className="text-green-400" />
}

export default async function EquipamentoDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: eq } = await supabase.from('equipamentos').select('*').eq('id', params.id).single()
  if (!eq) notFound()

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/equipamentos">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold font-mono text-white">{eq.codigo}</h1>
            <Badge className={eq.ativo ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
              {eq.ativo ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm">{eq.descricao}</p>
        </div>
      </div>

      {/* Dados gerais */}
      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm">
          {[
            { label: 'Tipo', value: eq.tipo },
            { label: 'Placa', value: eq.placa },
            { label: 'Capacidade', value: eq.capacidade },
            { label: 'Ano', value: eq.ano_fabricacao },
          ].map(f => (
            <div key={f.label}>
              <p className="text-gray-500 text-xs uppercase">{f.label}</p>
              <p className="text-white mt-0.5">{f.value ?? '—'}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Painel de certificações com alerta visual */}
      <Card>
        <CardHeader><CardTitle>Certificações e Validades</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {CERTIFICACOES.map(cert => {
              const data = (eq as any)[cert.key] as string | null
              const alerta = data ? verificarVencimento(data) : null
              const corBorda = !alerta ? 'border-gray-800'
                : alerta.nivel === 'critico' ? 'border-red-800 bg-red-950/20'
                : alerta.nivel === 'atencao' ? 'border-yellow-800 bg-yellow-950/20'
                : 'border-green-900/50 bg-green-950/10'

              return (
                <div key={cert.key} className={`border rounded-xl p-4 flex items-center justify-between ${corBorda}`}>
                  <div className="flex items-center gap-3">
                    {alerta ? <AlertaIcon nivel={alerta.nivel} /> : <ShieldOff size={16} className="text-gray-600" />}
                    <div>
                      <p className="text-sm font-medium text-white">{cert.label}</p>
                      <p className="text-xs text-gray-500">{cert.descricao}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {data ? (
                      <>
                        <p className="text-sm text-white">{formatDate(data)}</p>
                        <p className={`text-xs mt-0.5 ${
                          alerta?.nivel === 'critico' ? 'text-red-400' :
                          alerta?.nivel === 'atencao' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {alerta?.label}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-gray-600">Não cadastrada</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Formulário de atualização de certificações */}
          <EquipamentoCertificacoesForm
            equipamentoId={eq.id}
            certInmetro={eq.cert_inmetro_validade}
            certAntt={eq.cert_antt_validade}
            certIbama={eq.cert_ibama_validade}
            certCipp={eq.cert_cipp_validade}
          />
        </CardContent>
      </Card>

      {eq.observacoes && (
        <Card>
          <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300 whitespace-pre-line">{eq.observacoes}</p></CardContent>
        </Card>
      )}
    </div>
  )
}
