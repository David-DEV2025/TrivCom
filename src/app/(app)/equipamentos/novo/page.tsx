import EquipamentoForm from '@/components/equipamentos/EquipamentoForm'

export default function NovoEquipamentoPage() {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-white">Novo Equipamento</h1>
        <p className="text-gray-500 text-sm">Cadastre veículos, isotanques e equipamentos da frota</p>
      </div>
      <EquipamentoForm />
    </div>
  )
}
