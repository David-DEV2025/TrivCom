'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { salvarPerfilTRIVANO } from '@/actions/trivano'
import { Card, CardHeader, CardTitle, CardContent, Input, Textarea, Button, Select } from '@/components/ui'
import { Save, Building2 } from 'lucide-react'
import type { TrivanoPeril } from '@/types/trivano'

interface Props {
  perfil: TrivanoPeril | null
}

export default function PerfilTRIVANOForm({ perfil }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState(false)

  const [form, setForm] = useState({
    razao_social: perfil?.razao_social ?? 'TRIVANO SERVIÇOS ADMINISTRATIVOS LTDA',
    nome_fantasia: perfil?.nome_fantasia ?? 'TRIVANO',
    cnpj: perfil?.cnpj ?? '32527395000171',
    inscricao_municipal: perfil?.inscricao_municipal ?? '',
    regime_tributario: perfil?.regime_tributario ?? 'MEI',
    municipio: perfil?.municipio ?? 'Duque de Caxias',
    uf: perfil?.uf ?? 'RJ',
    endereco: perfil?.endereco ?? 'Rua Projetada, 07 — Jardim Primavera',
    cep: perfil?.cep ?? '25213187',
    telefone: perfil?.telefone ?? '',
    email: perfil?.email ?? '',
    email_nfse: perfil?.email_nfse ?? 'dfreitas.adm@outlook.com',
    site: perfil?.site ?? '',
    bio: perfil?.bio ?? '',
    atividades: perfil?.atividades ?? '',
    pix_tipo: perfil?.pix_tipo ?? 'cnpj',
    pix_chave: perfil?.pix_chave ?? '32527395000171',
    pix_banco: perfil?.pix_banco ?? 'BANCO INTER',
    pix_favorecido: perfil?.pix_favorecido ?? 'ANDREIA SOARES BATISTA DE FREITAS',
    nfse_cod_tributacao_nacional: perfil?.nfse_cod_tributacao_nacional ?? '170202',
    nfse_item_nbs: perfil?.nfse_item_nbs ?? '118064000',
    nfse_descricao_servico: perfil?.nfse_descricao_servico ?? '',
    nfse_info_complementares: perfil?.nfse_info_complementares ?? '',
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSalvar() {
    setErro(null)
    setSucesso(false)
    setLoading(true)
    const result = await salvarPerfilTRIVANO(form)
    setLoading(false)
    if (result.error) { setErro(result.error); return }
    setSucesso(true)
    router.refresh()
  }

  return (
    <div className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}
      {sucesso && <div className="bg-green-950 border border-green-800 text-green-300 text-sm rounded-lg px-4 py-3">Perfil salvo com sucesso.</div>}

      {/* Dados cadastrais */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Building2 size={15} />Dados Cadastrais</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Razão Social *" value={form.razao_social} onChange={e => set('razao_social', e.target.value)} />
            <Input label="Nome Fantasia" value={form.nome_fantasia} onChange={e => set('nome_fantasia', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="CNPJ *" value={form.cnpj} onChange={e => set('cnpj', e.target.value.replace(/\D/g,'').slice(0,14))} placeholder="14 dígitos" />
            <Input label="Inscrição Municipal" value={form.inscricao_municipal} onChange={e => set('inscricao_municipal', e.target.value)} />
            <Select label="Regime Tributário" value={form.regime_tributario} onChange={e => set('regime_tributario', e.target.value)}>
              <option value="MEI">MEI</option>
              <option value="Simples Nacional">Simples Nacional</option>
              <option value="Lucro Presumido">Lucro Presumido</option>
            </Select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input label="Endereço" value={form.endereco} onChange={e => set('endereco', e.target.value)} />
            </div>
            <Input label="CEP" value={form.cep} onChange={e => set('cep', e.target.value.replace(/\D/g,'').slice(0,8))} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Município" value={form.municipio} onChange={e => set('municipio', e.target.value)} />
            <Input label="UF" value={form.uf} onChange={e => set('uf', e.target.value.toUpperCase().slice(0,2))} />
            <Input label="Telefone" value={form.telefone} onChange={e => set('telefone', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="E-mail Geral" value={form.email} onChange={e => set('email', e.target.value)} type="email" />
            <Input label="E-mail NFS-e (GovBr)" value={form.email_nfse} onChange={e => set('email_nfse', e.target.value)} type="email" />
          </div>
          <Input label="Site" value={form.site} onChange={e => set('site', e.target.value)} placeholder="https://trivano.com.br" />
        </CardContent>
      </Card>

      {/* Apresentação */}
      <Card>
        <CardHeader><CardTitle>Apresentação da Empresa</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Textarea label="Biografia / História" value={form.bio} onChange={e => set('bio', e.target.value)}
            placeholder="A TRIVANO é uma empresa especializada em representação comercial..." rows={3} />
          <Textarea label="Atividades Prestadas" value={form.atividades} onChange={e => set('atividades', e.target.value)}
            placeholder="Representação comercial · Apoio administrativo · Suporte operacional..." rows={2} />
        </CardContent>
      </Card>

      {/* PIX */}
      <Card>
        <CardHeader><CardTitle>Dados PIX (exibidos nas NFS-e)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select label="Tipo de Chave" value={form.pix_tipo} onChange={e => set('pix_tipo', e.target.value)}>
              <option value="cnpj">CNPJ</option>
              <option value="cpf">CPF</option>
              <option value="email">E-mail</option>
              <option value="telefone">Telefone</option>
              <option value="aleatoria">Chave Aleatória</option>
            </Select>
            <Input label="Chave PIX" value={form.pix_chave} onChange={e => set('pix_chave', e.target.value)} />
            <Input label="Banco" value={form.pix_banco} onChange={e => set('pix_banco', e.target.value)} />
            <Input label="Favorecido" value={form.pix_favorecido} onChange={e => set('pix_favorecido', e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* NFS-e */}
      <Card>
        <CardHeader><CardTitle>Configurações NFS-e (EmissorNacional MEI)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-gray-500">
            Pré-configurados conforme Decreto 8.264/2014 — MEI optante pelo Simples Nacional.
            Não são informados valores de tributos estimados.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Código de Tributação Nacional (CTN)" value={form.nfse_cod_tributacao_nacional}
              onChange={e => set('nfse_cod_tributacao_nacional', e.target.value)}
              placeholder="170202" />
            <Input label="Item NBS" value={form.nfse_item_nbs}
              onChange={e => set('nfse_item_nbs', e.target.value)}
              placeholder="118064000" />
          </div>
          <Textarea label="Descrição Padrão do Serviço" value={form.nfse_descricao_servico}
            onChange={e => set('nfse_descricao_servico', e.target.value)} rows={4}
            placeholder="Prestação de serviços de apoio administrativo..." />
          <Textarea label="Informações Complementares Padrão" value={form.nfse_info_complementares}
            onChange={e => set('nfse_info_complementares', e.target.value)} rows={2}
            placeholder="PIX - CNPJ: 32527395000171 - BANCO INTER..." />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button loading={loading} icon={<Save size={14} />} onClick={handleSalvar}>
          Salvar Perfil TRIVANO
        </Button>
      </div>
    </div>
  )
}
