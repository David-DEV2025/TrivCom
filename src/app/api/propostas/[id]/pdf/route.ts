// Endpoint REST que gera o PDF da proposta sob demanda
// GET /api/propostas/:id/pdf — retorna application/pdf
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { PropostaPDFDocument } from '@/lib/pdf/PropostaPDF'
import React from 'react'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()

  // Auth check — RLS no Supabase também protege, mas validamos explicitamente aqui
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const [{ data: proposta, error: propostaError }, { data: itens }] = await Promise.all([
    supabase.from('propostas')
      .select('*, cliente:clientes(*), contato:contatos(*)')
      .eq('id', params.id)
      .single(),
    supabase.from('proposta_itens')
      .select('*')
      .eq('proposta_id', params.id)
      .order('ordem'),
  ])

  if (propostaError || !proposta) {
    return NextResponse.json({ error: 'Proposta não encontrada' }, { status: 404 })
  }

  try {
    const buffer = await renderToBuffer(
      PropostaPDFDocument({
        proposta: proposta as any,
        itens: itens ?? [],
      }) as any
    )

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${proposta.numero.replace(/\//g, '-')}.pdf"`,
      },
    })
  } catch (err) {
    console.error('Erro ao gerar PDF:', err)
    return NextResponse.json({ error: 'Falha ao gerar PDF' }, { status: 500 })
  }
}
