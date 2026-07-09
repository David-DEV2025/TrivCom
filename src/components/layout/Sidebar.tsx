'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, Table2, FileText,
  Wrench, BarChart3, ChevronRight, Truck, Settings,
  Building2, DollarSign, Mail, Receipt
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  {
    group: 'PRINCIPAL',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    group: 'TRIVANO',
    items: [
      { href: '/trivano', label: 'Perfil TRIVANO', icon: Building2 },
      { href: '/trivano/contratantes', label: 'Contratantes', icon: Users },
      { href: '/trivano/contratos', label: 'Contratos', icon: FileText },
      { href: '/trivano/postos', label: 'Postos (CRM)', icon: Truck },
      { href: '/trivano/comissoes', label: 'Comissões', icon: DollarSign },
      { href: '/trivano/despesas', label: 'Despesas', icon: Receipt },
      { href: '/trivano/mala-direta', label: 'Mala Direta', icon: Mail },
      { href: '/trivano/faturamento', label: 'Faturamento', icon: Receipt },
    ],
  },
  {
    group: 'PERENYI / COMERCIAL',
    items: [
      { href: '/clientes', label: 'Clientes', icon: Users },
      { href: '/tpu', label: 'Tabelas de Preço', icon: Table2 },
      { href: '/propostas', label: 'Propostas', icon: FileText },
    ],
  },
  {
    group: 'OPERAÇÕES',
    items: [
      { href: '/operacoes', label: 'Ordens de Serviço', icon: Wrench },
      { href: '/equipamentos', label: 'Equipamentos', icon: Truck },
      { href: '/relatorios', label: 'Relatórios', icon: BarChart3 },
    ],
  },
  {
    group: 'SISTEMA',
    items: [
      { href: '/configuracoes', label: 'Configurações', icon: Settings },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-black text-sm">P</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">TrivCom</p>
            <p className="text-gray-500 text-[10px] leading-tight">Perenyi</p>
          </div>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {NAV_ITEMS.map(group => (
          <div key={group.group} className="mb-4">
            <p className="px-4 text-[10px] font-semibold text-gray-600 uppercase tracking-widest mb-1">
              {group.group}
            </p>
            {group.items.map(item => {
              const Icon = item.icon
              const active = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 mx-2 px-3 py-2 rounded-lg text-sm transition-colors group',
                    active
                      ? 'bg-green-950 text-green-400 font-medium'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  )}
                >
                  <Icon size={16} className="flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight size={12} className="text-green-600" />}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Versão */}
      <div className="px-4 py-3 border-t border-gray-800">
        <p className="text-[10px] text-gray-600">v1.0.0 — Rev. Jun/2026</p>
      </div>
    </aside>
  )
}
