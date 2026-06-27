import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TrivCom — Perenyi Serviços Técnicos',
  description: 'Sistema ERP/CRM para gestão comercial e operacional',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  )
}
