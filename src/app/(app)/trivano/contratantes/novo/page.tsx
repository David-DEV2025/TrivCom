import ContratanteForm from '@/components/trivano/ContratanteForm'
export default function NovaContratantePage() {
  return (
    <div className="space-y-5 max-w-3xl">
      <div><h1 className="text-xl font-bold text-white">Nova Contratante</h1>
        <p className="text-gray-500 text-sm">Empresa do Grupo Perenyi que paga comissão à TRIVANO</p></div>
      <ContratanteForm />
    </div>
  )
}
