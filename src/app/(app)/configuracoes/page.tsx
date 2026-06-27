import { createClient, createAdminClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Empty } from '@/components/ui'
import { Users, Plus, Settings } from 'lucide-react'
import ConvidarUsuarioForm from '@/components/configuracoes/ConvidarUsuarioForm'

export const dynamic = 'force-dynamic'

export default async function ConfiguracoesPage() {
  const supabase = createClient()
  const admin = createAdminClient()

  const [
    { data: { user: meUsuario } },
    { data: { users }, error: usersError },
  ] = await Promise.all([
    supabase.auth.getUser(),
    admin.auth.admin.listUsers(),
  ])

  // A API listUsers retorna todos os usuários do projeto Supabase.
  // Em single-tenant (uso interno Perenyi) isso é adequado.
  const usuarios = users ?? []

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Configurações</h1>
        <p className="text-gray-500 text-sm">Gestão de usuários e preferências do sistema</p>
      </div>

      {/* Minha conta */}
      <Card>
        <CardHeader><CardTitle>Minha Conta</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">E-mail</span>
            <span className="text-white">{meUsuario?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">ID</span>
            <span className="text-gray-600 font-mono text-xs">{meUsuario?.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Último acesso</span>
            <span className="text-white">{meUsuario?.last_sign_in_at ? formatDate(meUsuario.last_sign_in_at.slice(0, 10)) : '—'}</span>
          </div>
        </CardContent>
      </Card>

      {/* Equipe */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users size={15} /> Equipe</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {usersError ? (
            <p className="text-red-400 text-sm">
              Erro ao carregar usuários — verifique a chave service_role em .env.local
            </p>
          ) : usuarios.length === 0 ? (
            <Empty icon={<Users size={32} />} title="Nenhum usuário" />
          ) : (
            <div className="divide-y divide-gray-800">
              {usuarios.map(u => (
                <div key={u.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white">{u.email}</p>
                    <p className="text-xs text-gray-600 font-mono">{u.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {u.id === meUsuario?.id && (
                      <Badge className="bg-blue-950 text-blue-400 text-[10px]">Você</Badge>
                    )}
                    <Badge className={u.email_confirmed_at ? 'bg-green-950 text-green-400' : 'bg-yellow-950 text-yellow-400'}>
                      {u.email_confirmed_at ? 'Confirmado' : 'Pendente'}
                    </Badge>
                    <span className="text-xs text-gray-600">{u.last_sign_in_at ? formatDate(u.last_sign_in_at.slice(0, 10)) : 'Nunca acessou'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Convidar usuário */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Plus size={15} /> Convidar Usuário</CardTitle>
        </CardHeader>
        <CardContent>
          <ConvidarUsuarioForm />
        </CardContent>
      </Card>

      {/* Info sistema */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Settings size={15} /> Sistema</CardTitle></CardHeader>
        <CardContent className="text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-500">Versão</span>
            <span className="text-white">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Supabase Project</span>
            <span className="text-gray-400 font-mono text-xs">shikwjysudqviyevfsgw</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Empresa</span>
            <span className="text-white">Perenyi Serviços Técnicos de Limpeza Industrial Ltda</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">CNPJ</span>
            <span className="text-white font-mono">32.171.472/0001-01</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Endereço</span>
            <span className="text-white">Rua Projetada, 07 — Jardim Primavera, Duque de Caxias/RJ</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
