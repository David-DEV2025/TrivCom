// Documento PDF para Propostas (CPU / PTC / CT)
// Replica o layout dos documentos reais da Perenyi (CPU-045, CT-201, etc.)
import React from 'react'
import {
  Document, Page, Text, View, StyleSheet, Font,
} from '@react-pdf/renderer'
import { formatBRL, formatDate, formatCNPJ } from '@/lib/utils'
import type { Proposta, PropostaItem, Cliente, Contato } from '@/types/database'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    padding: 28,
    color: '#1a1a1a',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#555',
    marginBottom: 8,
  },
  titleBox: {
    border: '2pt solid #1a1a1a',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
    textAlign: 'center',
  },
  titleMain: {
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 2,
  },
  titleSub: {
    fontSize: 10,
    color: '#16a34a',
    fontWeight: 700,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    fontSize: 9,
    fontWeight: 700,
    padding: 4,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  infoLabel: {
    width: 90,
    fontWeight: 700,
    fontSize: 8,
  },
  infoValue: {
    flex: 1,
    fontSize: 8,
  },
  table: {
    border: '1pt solid #999',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#e5e5e5',
    borderBottom: '1pt solid #999',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '0.5pt solid #ccc',
  },
  th: {
    fontSize: 7,
    fontWeight: 700,
    padding: 4,
    textTransform: 'uppercase',
  },
  td: {
    fontSize: 7.5,
    padding: 4,
  },
  colOrd: { width: '4%' },
  colCod: { width: '7%' },
  colDesc: { width: '32%' },
  colMO: { width: '15%' },
  colUn: { width: '6%', textAlign: 'center' },
  colQtd: { width: '7%', textAlign: 'right' },
  colUnit: { width: '13%', textAlign: 'right' },
  colTotal: { width: '16%', textAlign: 'right', fontWeight: 700 },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#16a34a',
    padding: 8,
    marginTop: 6,
  },
  totalLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 700,
  },
  totalValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 700,
  },
  considerationsBox: {
    border: '1pt solid #999',
    padding: 8,
    marginTop: 10,
    fontSize: 7.5,
  },
  considerationTitle: {
    fontWeight: 700,
    marginBottom: 2,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 28,
    right: 28,
    fontSize: 7,
    color: '#888',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: '0.5pt solid #ccc',
    paddingTop: 4,
  },
  signatureRow: {
    flexDirection: 'row',
    marginTop: 24,
    justifyContent: 'space-between',
  },
  signatureBox: {
    width: '45%',
    textAlign: 'center',
    borderTop: '1pt solid #1a1a1a',
    paddingTop: 4,
  },
})

interface PropostaPDFProps {
  proposta: Proposta & { cliente: Cliente; contato: Contato | null }
  itens: PropostaItem[]
}

const TIPO_TITULO: Record<string, string> = {
  CPU: 'COTAÇÃO DE PREÇO UNITÁRIO',
  PTC: 'PROPOSTA TÉCNICA COMERCIAL',
  CT: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS',
}

export function PropostaPDFDocument({ proposta, itens }: PropostaPDFProps) {
  const cliente = proposta.cliente

  return (
    <Document title={proposta.numero}>
      <Page size="A4" style={styles.page}>
        {/* Cabeçalho */}
        <View style={styles.headerBar}>
          <Text>Solicitante: {proposta.contato?.nome ?? '—'}</Text>
          <Text>Emitido em: {formatDate(proposta.data_emissao)}</Text>
        </View>

        {/* Título do documento */}
        <View style={styles.titleBox}>
          <Text style={styles.titleMain}>{proposta.numero}_REV.{proposta.revisao}</Text>
          <Text style={styles.titleSub}>{TIPO_TITULO[proposta.tipo] ?? proposta.tipo}</Text>
          <Text style={{ fontSize: 9, marginTop: 2 }}>
            PERENYI SERVIÇOS TÉCNICOS DE LIMPEZA INDUSTRIAL LTDA
          </Text>
        </View>

        {/* Dados do cliente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CONTRATANTE</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Razão Social:</Text>
            <Text style={styles.infoValue}>{cliente.razao_social}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>CNPJ:</Text>
            <Text style={styles.infoValue}>{formatCNPJ(cliente.cnpj)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Endereço:</Text>
            <Text style={styles.infoValue}>
              {cliente.endereco_logradouro}, {cliente.endereco_numero} — {cliente.endereco_municipio}/{cliente.endereco_uf}
            </Text>
          </View>
          {proposta.contato && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Contato:</Text>
              <Text style={styles.infoValue}>
                {proposta.contato.nome} {proposta.contato.cargo ? `— ${proposta.contato.cargo}` : ''}
                {proposta.contato.email ? ` / ${proposta.contato.email}` : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Tabela de itens */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ESCOPO DE SERVIÇOS</Text>
          <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.th, styles.colOrd]}>Ord</Text>
              <Text style={[styles.th, styles.colCod]}>Cód</Text>
              <Text style={[styles.th, styles.colDesc]}>Escopo / Detalhes</Text>
              <Text style={[styles.th, styles.colMO]}>Mão de Obra</Text>
              <Text style={[styles.th, styles.colUn]}>Un</Text>
              <Text style={[styles.th, styles.colQtd]}>Qtd</Text>
              <Text style={[styles.th, styles.colUnit]}>Unit.</Text>
              <Text style={[styles.th, styles.colTotal]}>Total</Text>
            </View>
            {itens.map(item => (
              <View style={styles.tableRow} key={item.id} wrap={false}>
                <Text style={[styles.td, styles.colOrd]}>{item.ordem}</Text>
                <Text style={[styles.td, styles.colCod]}>{item.cod_servico ?? '—'}</Text>
                <Text style={[styles.td, styles.colDesc]}>
                  {item.descricao_escopo}
                  {item.descricao_detalhes ? `\n${item.descricao_detalhes}` : ''}
                </Text>
                <Text style={[styles.td, styles.colMO]}>{item.mao_de_obra ?? '—'}</Text>
                <Text style={[styles.td, styles.colUn]}>{item.unidade}</Text>
                <Text style={[styles.td, styles.colQtd]}>{item.quantidade}</Text>
                <Text style={[styles.td, styles.colUnit]}>{formatBRL(item.preco_unitario_snapshot)}</Text>
                <Text style={[styles.td, styles.colTotal]}>{formatBRL(item.valor_total)}</Text>
              </View>
            ))}
          </View>

          {/* Total */}
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>VALOR TOTAL</Text>
            <Text style={styles.totalValue}>{formatBRL(proposta.valor_total)}</Text>
          </View>
        </View>

        {/* Condições gerais */}
        <View style={styles.considerationsBox}>
          <Text style={styles.considerationTitle}>CONSIDERAÇÕES GERAIS</Text>
          <Text style={{ marginBottom: 3 }}>
            Serviços em caráter extraordinário (realizados a partir das 18h dias úteis até as 07h do dia seguinte,
            finais de semana e feriados): acréscimo de 30% sem rateio.
          </Text>
          <Text style={{ marginBottom: 3 }}>
            Cancelamento de serviço após apresentação na origem: cobrança de 50% do valor a título de mobilização/desmobilização.
          </Text>
          {proposta.prazo_pagamento && (
            <Text style={{ marginBottom: 3 }}>
              Prazo de pagamento: {proposta.prazo_pagamento}
              {proposta.forma_pagamento ? ` — ${proposta.forma_pagamento}` : ''}
            </Text>
          )}
          {(proposta.iss_percentual || proposta.inss_percentual) && (
            <Text>
              Retenção de tributos: ISS {((proposta.iss_percentual ?? 0) * 100).toFixed(0)}%
              {' / '}IR {((proposta.ir_percentual ?? 0) * 100).toFixed(0)}%
              {' / '}INSS {((proposta.inss_percentual ?? 0) * 100).toFixed(0)}% (base M.O. 50%)
              {' / '}PIS {((proposta.pis_percentual ?? 0) * 100).toFixed(2)}%
              {' / '}COFINS {((proposta.cofins_percentual ?? 0) * 100).toFixed(0)}%
              {' / '}CSLL {((proposta.csll_percentual ?? 0) * 100).toFixed(0)}%
            </Text>
          )}
          {proposta.observacoes && (
            <Text style={{ marginTop: 3 }}>{proposta.observacoes}</Text>
          )}
        </View>

        {/* Assinaturas */}
        <View style={styles.signatureRow}>
          <View style={styles.signatureBox}>
            <Text>PERENYI — COMERCIAL</Text>
          </View>
          <View style={styles.signatureBox}>
            <Text>DE ACORDO — CONTRATANTE</Text>
          </View>
        </View>

        {/* Rodapé fixo */}
        <View style={styles.footer} fixed>
          <Text>Rua Projetada, 07 — Jardim Primavera, Duque de Caxias — RJ</Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
