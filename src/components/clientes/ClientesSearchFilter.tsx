'use client'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search } from 'lucide-react'
import { useCallback } from 'react'

export default function ClientesSearchFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateFilter = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`${pathname}?${params.toString()}`)
  }, [pathname, router, searchParams])

  return (
    <div className="flex gap-3">
      <div className="relative flex-1 max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Buscar cliente..."
          defaultValue={searchParams.get('q') ?? ''}
          onChange={e => updateFilter('q', e.target.value)}
          className="w-full bg-gray-900 border border-gray-800 text-white text-sm rounded-lg pl-9 pr-3 py-2
                     placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
        />
      </div>
      <select
        defaultValue={searchParams.get('status') ?? ''}
        onChange={e => updateFilter('status', e.target.value)}
        className="bg-gray-900 border border-gray-800 text-gray-300 text-sm rounded-lg px-3 py-2
                   focus:outline-none focus:ring-1 focus:ring-green-500"
      >
        <option value="">Todos</option>
        <option value="ativo">Ativos</option>
        <option value="inativo">Inativos</option>
      </select>
    </div>
  )
}
