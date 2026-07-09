import { createClient } from '@/lib/supabase/server'
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui'
import { Building2, Edit, FileText, DollarSign } from 'lucide-react'
import Link from 'next/link'
import PerfilTRIVANOForm from '@/components/trivano/PerfilTRIVANOForm'

export const dynamic = 'force-dynamic'

export default async function TrivanoPage() {
  const supabase = createClient()
  const { data: perfil } = await supabase.from('trivano_perfil').select('*').single()
  const { data: contratantes } = await supabase
    .from('trivano_contratantes').select('id, razao_social, comissao_modo, ativa')
  const { data: contratos } = await supabase
    .from('trivano_contratos').select('id, status, valor_fixo_mensal, contratante:trivano_contratantes(razao_social)')
    .eq('status', 'ativo')

  const receitaMensalTotal = contratos?.reduce((acc, c) => acc + (c.valor_fixo_mensal ?? 0), 0) ?? 0

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">TRIVANO</h1>
          <p className="text-gray-500 text-sm">Perfil da empresa e configurações de faturamento</p>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 uppercase">Contratantes</p>
            <p className="text-2xl font-bold text-white mt-1">{contratantes?.length ?? 0}</p>
            <Link href="/trivano/contratantes" className="text-xs text-green-400 hover:text-green-300 mt-1 block">
              Perenyi + Ambicontrol →
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 uppercase">Contratos Ativos</p>
            <p className="text-2xl font-bold text-white mt-1">{contratos?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 uppercase">Receita Fixa/Mês</p>
            <p className="text-2xl font-bold text-green-400 mt-1">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(receitaMensalTotal)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Atalhos rápidos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/trivano/faturamento/nova', label: 'Nova NFS-e', icon: FileText, cor: 'text-blue-400' },
          { href: '/trivano/comissoes/nova', label: 'Registrar Comissão', icon: DollarSign, cor: 'text-green-400' },
          { href: '/trivano/despesas/nova', label: 'Lançar Despesa', icon: DollarSign, cor: 'text-orange-400' },
          { href: '/trivano/postos/novo', label: 'Novo Posto', icon: Building2, cor: 'text-purple-400' },
        ].map(a => {
          const Icon = a.icon
          return (
            <Link key={a.href} href={a.href}
              className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-4 flex items-center gap-3 transition-colors">
              <Icon size={18} className={a.cor} />
              <span className="text-sm text-gray-300">{a.label}</span>
            </Link>
          )
        })}
      </div>

      {/* Perfil cadastral */}
      <PerfilTRIVANOForm perfil={perfil} />
    </div>
  )
}
