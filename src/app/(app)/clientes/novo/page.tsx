import ClienteForm from '@/components/clientes/ClienteForm'

export default function NovoClientePage() {
  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Novo Cliente</h1>
        <p className="text-gray-500 text-sm">Preencha os dados para cadastrar o cliente</p>
      </div>
      <ClienteForm />
    </div>
  )
}
