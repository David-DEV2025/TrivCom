'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { LogOut, ChevronDown, Bell } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface HeaderProps {
  user: User
}

export default function Header({ user }: HeaderProps) {
  const router = useRouter()
  const [menuAberto, setMenuAberto] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const iniciais = user.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'US'

  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 flex-shrink-0">
      {/* Breadcrumb / título — preenchido por cada página via slot */}
      <div id="header-breadcrumb" />

      {/* Ações do usuário */}
      <div className="flex items-center gap-3">
        {/* Sino de notificações */}
        <button className="relative p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors">
          <Bell size={18} />
        </button>

        {/* Menu do usuário */}
        <div className="relative">
          <button
            onClick={() => setMenuAberto(v => !v)}
            className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center">
              <span className="text-white text-xs font-bold">{iniciais}</span>
            </div>
            <span className="text-gray-300 text-sm hidden sm:block max-w-32 truncate">
              {user.email}
            </span>
            <ChevronDown size={14} className="text-gray-500" />
          </button>

          {menuAberto && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuAberto(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-xl z-20 py-1 overflow-hidden">
                <div className="px-3 py-2 border-b border-gray-700">
                  <p className="text-white text-sm font-medium truncate">{user.email}</p>
                  <p className="text-gray-500 text-xs">Administrador</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-gray-700 text-sm transition-colors"
                >
                  <LogOut size={14} />
                  Sair do sistema
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
