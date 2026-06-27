import { createClient } from '@/lib/supabase/server'
import { formatDate, corStatusOS } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, MapPin, FileText, Recycle, Calendar } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import OSStatusControl from '@/components/operacoes/OSStatusControl'
import DocumentacaoResiduoForm from '@/components/operacoes/DocumentacaoResiduoForm'

export const dynamic = 'force-dynamic'

const TIPO_SERVICO_LABEL: Record<string, string> = {
  limpeza_industrial: 'Limpeza Industrial',
  locacao_equipamento: 'Locação de Equipamento',
  transporte_residuos: 'Transporte de Resíduos',
  destinacao_residuos: 'Destinação de Resíduos',
}

export default async function OSDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: os } = await supabase
    .from('ordens_servico')
    .select('*, cliente:clientes(*), proposta:propostas(numero, titulo)')
    .eq('id', params.id)
    .single()

  if (!os) notFound()

  const cliente = os.cliente as any
  const proposta = os.proposta as any
  const exigeResiduo = os.tipo_servico === 'destinacao_residuos' || os.tipo_servico === 'transporte_residuos'

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link href="/operacoes">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold font-mono text-white">{os.numero}</h1>
            <Badge className={corStatusOS(os.status)}>
              {os.status === 'pendente' ? 'Pendente' : os.status === 'em_execucao' ? 'Em Execução' : os.status === 'concluida' ? 'Concluída' : 'Cancelada'}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm">{os.titulo}</p>
        </div>
        <OSStatusControl osId={os.id} statusAtual={os.status} />
      </div>

      {/* Informações principais */}
      <Card>
        <CardHeader><CardTitle>Detalhes</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Cliente</span>
            <span className="text-white font-medium">{cliente?.razao_social}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Tipo de Serviço</span>
            <span className="text-white">{TIPO_SERVICO_LABEL[os.tipo_servico] ?? os.tipo_servico}</span>
          </div>
          {proposta && (
            <div className="flex justify-between">
              <span className="text-gray-500">Proposta de Origem</span>
              <Link href={`/propostas/${os.proposta_id}`} className="text-green-400 hover:text-green-300 font-mono">
                {proposta.numero}
              </Link>
            </div>
          )}
          {os.descricao && (
            <div className="pt-2 border-t border-gray-800">
              <p className="text-gray-500 mb-1">Descrição</p>
              <p className="text-gray-300">{os.descricao}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cronograma */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Calendar size={15} /> Cronograma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-500 text-xs uppercase">Agendada</p>
              <p className="text-white mt-1">{os.data_agendada ? formatDate(os.data_agendada.slice(0, 10)) : '—'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs uppercase">Início</p>
              <p className="text-white mt-1">{os.data_inicio ? formatDate(os.data_inicio.slice(0, 10)) : '—'}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs uppercase">Conclusão</p>
              <p className="text-white mt-1">{os.data_conclusao ? formatDate(os.data_conclusao.slice(0, 10)) : '—'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Local */}
      {(os.local_logradouro || os.local_municipio) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MapPin size={15} /> Local de Execução</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-300">
            <p>{os.local_logradouro}</p>
            <p>{os.local_municipio}{os.local_uf ? `/${os.local_uf}` : ''}</p>
          </CardContent>
        </Card>
      )}

      {/* Rastreabilidade de resíduos */}
      {exigeResiduo && (
        <Card className="border-orange-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-400">
              <Recycle size={15} /> Rastreabilidade de Resíduos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 text-xs uppercase">Tipo de Resíduo</p>
                <p className="text-white mt-1">{os.residuo_tipo ?? '—'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Quantidade</p>
                <p className="text-white mt-1">{os.residuo_quantidade_ton ? `${os.residuo_quantidade_ton} ton` : '—'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-500 text-xs uppercase">Destinatário Final</p>
                <p className="text-white mt-1">{os.residuo_destinatario ?? '—'}</p>
              </div>
            </div>

            {/* CDF / Manifesto já preenchidos */}
            {(os.numero_cdf || os.numero_manifesto) && (
              <div className="grid grid-cols-2 gap-4 text-sm pt-3 border-t border-gray-800">
                <div>
                  <p className="text-gray-500 text-xs uppercase flex items-center gap-1"><FileText size={11}/> Nº CDF</p>
                  <p className="text-green-400 font-mono mt-1">{os.numero_cdf ?? 'Pendente'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase flex items-center gap-1"><FileText size={11}/> Nº Manifesto</p>
                  <p className="text-green-400 font-mono mt-1">{os.numero_manifesto ?? 'Pendente'}</p>
                </div>
              </div>
            )}

            {/* Formulário de preenchimento, disponível só após conclusão física */}
            <DocumentacaoResiduoForm
              osId={os.id}
              numeroCdfAtual={os.numero_cdf}
              numeroManifestoAtual={os.numero_manifesto}
              quantidadeAtual={os.residuo_quantidade_ton}
              statusOS={os.status}
            />
          </CardContent>
        </Card>
      )}

      {os.observacoes && (
        <Card>
          <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300 whitespace-pre-line">{os.observacoes}</p></CardContent>
        </Card>
      )}
    </div>
  )
}
