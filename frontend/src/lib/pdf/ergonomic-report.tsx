import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottom: '2 solid #1e40af',
    paddingBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e40af',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 20,
  },
  infoItem: {
    fontSize: 9,
    color: '#374151',
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#1f2937',
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8,
    borderBottom: '1 solid #e5e7eb',
    paddingBottom: 4,
  },
  resultBox: {
    backgroundColor: '#f0f9ff',
    borderRadius: 6,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultScore: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  table: {
    marginTop: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1 solid #e5e7eb',
    paddingVertical: 5,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottom: '2 solid #1e40af',
    paddingVertical: 6,
    backgroundColor: '#f8fafc',
  },
  tableCell: {
    flex: 1,
    fontSize: 9,
    paddingHorizontal: 4,
  },
  tableCellHeader: {
    flex: 1,
    fontSize: 9,
    fontWeight: 'bold',
    paddingHorizontal: 4,
    color: '#1e40af',
  },
  recommendation: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 8,
  },
  bullet: {
    width: 10,
    fontSize: 9,
    color: '#f97316',
  },
  recommendationText: {
    flex: 1,
    fontSize: 9,
    color: '#374151',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTop: '1 solid #e5e7eb',
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 7,
    color: '#9ca3af',
  },
  reference: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 4,
  },
  referenceText: {
    fontSize: 7,
    color: '#6b7280',
    marginBottom: 2,
  },
})

function getRiskColor(riskLevel: string): string {
  const colors: Record<string, string> = {
    negligible: '#22c55e',
    low: '#84cc16',
    medium: '#eab308',
    high: '#f97316',
    very_high: '#ef4444',
  }
  return colors[riskLevel] || '#6b7280'
}

function getRiskLabel(riskLevel: string): string {
  const labels: Record<string, string> = {
    negligible: 'Ihmal Edilebilir',
    low: 'Dusuk Risk',
    medium: 'Orta Risk',
    high: 'Yuksek Risk',
    very_high: 'Cok Yuksek Risk',
  }
  return labels[riskLevel] || riskLevel
}

export interface ErgonomicReportData {
  workerName: string
  workstation: string
  assessmentType: string
  assessmentDate: string
  assessedBy: string
  finalScore: number
  riskLevel: string
  actionRequired: string
  scores: { label: string; value: number | string }[]
  recommendations: string[]
}

export function ErgonomicReportPDF({ data }: { data: ErgonomicReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ErgoDepo - Ergonomik Degerlendirme Raporu</Text>
          <Text style={styles.subtitle}>{data.assessmentType} Analizi</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoItem}>
              <Text style={styles.infoLabel}>Calisan: </Text>{data.workerName}
            </Text>
            <Text style={styles.infoItem}>
              <Text style={styles.infoLabel}>Is Istasyonu: </Text>{data.workstation}
            </Text>
            <Text style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tarih: </Text>{data.assessmentDate}
            </Text>
            <Text style={styles.infoItem}>
              <Text style={styles.infoLabel}>Degerlendiren: </Text>{data.assessedBy}
            </Text>
          </View>
        </View>

        {/* Result Summary */}
        <View style={styles.resultBox}>
          <View>
            <Text style={styles.resultLabel}>Final Skor</Text>
            <Text style={[styles.resultScore, { color: getRiskColor(data.riskLevel) }]}>
              {data.finalScore}
            </Text>
          </View>
          <View>
            <Text style={styles.resultLabel}>Risk Seviyesi</Text>
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: getRiskColor(data.riskLevel) }}>
              {getRiskLabel(data.riskLevel)}
            </Text>
          </View>
          <View>
            <Text style={styles.resultLabel}>Aksiyon</Text>
            <Text style={{ fontSize: 10, maxWidth: 180 }}>{data.actionRequired}</Text>
          </View>
        </View>

        {/* Score Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skor Detaylari</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCellHeader}>Parametre</Text>
              <Text style={styles.tableCellHeader}>Deger</Text>
            </View>
            {data.scores.map((s, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.tableCell}>{s.label}</Text>
                <Text style={styles.tableCell}>{s.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Oneriler</Text>
          {data.recommendations.map((rec, i) => (
            <View key={i} style={styles.recommendation}>
              <Text style={styles.bullet}>{'\u2022'}</Text>
              <Text style={styles.recommendationText}>{rec}</Text>
            </View>
          ))}
        </View>

        {/* Academic Reference */}
        <View style={styles.reference}>
          <Text style={[styles.referenceText, { fontWeight: 'bold' }]}>Bilimsel Kaynaklar:</Text>
          <Text style={styles.referenceText}>
            Hignett, S. & McAtamney, L. (2000). Rapid Entire Body Assessment (REBA). Applied Ergonomics, 31(2), 201-205.
          </Text>
          <Text style={styles.referenceText}>
            McAtamney, L. & Corlett, E.N. (1993). RULA: Rapid Upper Limb Assessment. Applied Ergonomics, 24(2), 91-99.
          </Text>
          <Text style={styles.referenceText}>
            Waters, T.R. et al. (1993). Revised NIOSH equation for the design and evaluation of manual lifting tasks. Ergonomics, 36(7), 749-776.
          </Text>
          <Text style={styles.referenceText}>
            Snook, S.H. & Ciriello, V.M. (1991). The design of manual handling tasks: revised tables. Ergonomics, 34(9), 1197-1213.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>ErgoDepo - Ergonomi ve Depo Yonetim Sistemi</Text>
          <Text style={styles.footerText}>Rapor Tarihi: {new Date().toLocaleDateString('tr-TR')}</Text>
        </View>
      </Page>
    </Document>
  )
}
