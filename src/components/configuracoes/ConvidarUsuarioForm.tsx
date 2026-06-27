'use client'

import { useState } from 'react'
import { Input, Button } from '@/components/ui'
import { Send } from 'lucide-react'

/**
 * Convida um novo usuário via Supabase Auth Magic Link.
 * A rota de API `/api/equipe/convidar` usa a service_role key para criar
 * o usuário com `admin.createUser({ send_email: true })`, sem expor a chave
 * ao navegador.
 */
export default function ConvidarUsuarioForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ tipo: 'ok' | 'erro'; msg: string } | null>(null)

  async function handleConvidar() {
    if (!email.includes('@')) { setStatus({ tipo: 'erro', msg: 'Informe um e-mail válido' }); return }
    setLoading(true)
    setStatus(null)

    const res = await fetch('/api/equipe/convidar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const json = await res.json()

    setLoading(false)
    if (!res.ok) {
      setStatus({ tipo: 'erro', msg: json.error ?? 'Falha ao enviar convite' })
    } else {
      setStatus({ tipo: 'ok', msg: `Convite enviado para ${email}` })
      setEmail('')
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        O usuário receberá um e-mail com link de acesso (Magic Link). Após o primeiro acesso
        poderá definir sua senha.
      </p>
      {status && (
        <div className={`text-sm rounded-lg px-4 py-2 border ${
          status.tipo === 'ok'
            ? 'bg-green-950 border-green-800 text-green-300'
            : 'bg-red-950 border-red-800 text-red-300'
        }`}>
          {status.msg}
        </div>
      )}
      <div className="flex gap-3">
        <Input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="colega@perenyi.com.br"
          className="flex-1"
          onKeyDown={e => e.key === 'Enter' && handleConvidar()}
        />
        <Button icon={<Send size={13} />} loading={loading} onClick={handleConvidar}>
          Convidar
        </Button>
      </div>
    </div>
  )
}
