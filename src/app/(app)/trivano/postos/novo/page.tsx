import { createClient } from '@/lib/supabase/server'
import PostoForm from '@/components/trivano/PostoForm'
export const dynamic = 'force-dynamic'
export default async function NovoPostoPage() {
  const supabase = createClient()
  const { data: contratantes } = await supabase.from('trivano_contratantes').select('id, razao_social, nome_fantasia').eq('ativa', true)
  return (
    <div className="space-y-5 max-w-3xl">
      <div><h1 className="text-xl font-bold text-white">Novo Posto</h1>
        <p className="text-gray-500 text-sm">Cadastre um posto de combustível como lead ou cliente</p></div>
      <PostoForm contratantes={contratantes ?? []} />
    </div>
  )
}
