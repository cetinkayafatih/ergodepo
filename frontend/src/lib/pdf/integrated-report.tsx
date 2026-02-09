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
    borderBottom: '2 solid #7c3aed',
    paddingBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#7c3aed',
    marginBottom: 8,
    borderBottom: '1 solid #e5e7eb',
    paddingBottom: 4,
  },
  summaryBox: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metricBox: {
    flex: 1,
    borderRadius: 6,
    padding: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 8,
    color: '#6b7280',
    marginTop: 2,
    textAlign: 'center',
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
    borderBottom: '2 solid #7c3aed',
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
    color: '#7c3aed',
  },
  recommendation: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 8,
  },
  bullet: {
    width: 10,
    fontSize: 9,
    color: '#7c3aed',
  },
  recommendationText: {
    flex: 1,
    fontSize: 9,
    color: '#374151',
  },
  priorityHigh: {
    color: '#ef4444',
    fontWeight: 'bold',
  },
  priorityMedium: {
    color: '#f97316',
    fontWeight: 'bold',
  },
  priorityLow: {
    color: '#22c55e',
    fontWeight: 'bold',
  },
  comparisonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  comparisonBox: {
    flex: 1,
    borderRadius: 6,
    padding: 10,
  },
  comparisonLabel: {
    fontSize: 8,
    color: '#6b7280',
    marginBottom: 2,
  },
  comparisonValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  improvementText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#22c55e',
    textAlign: 'center',
    marginTop: 8,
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

export interface AssessmentSummary {
  type: string
  count: number
  avgScore: number
  riskLevel: string
}

export interface PriorityRecommendation {
  description: string
  priority: 'high' | 'medium' | 'low'
  expectedImprovement: number
  category: string
}

export interface BeforeAfterData {
  metric: string
  before: number
  after: number
  unit: string
}

export interface IntegratedReportData {
  reportDate: string
  reportTitle: string
  assessmentSummaries: AssessmentSummary[]
  totalAssessments: number
  totalWorkers: number
  avgOverallRisk: number
  cumulativeFatigueScore: number
  priorityRecommendations: PriorityRecommendation[]
  beforeAfter?: BeforeAfterData[]
}

function getPriorityStyle(priority: 'high' | 'medium' | 'low') {
  if (priority === 'high') return styles.priorityHigh
  if (priority === 'medium') return styles.priorityMedium
  return styles.priorityLow
}

function getPriorityLabel(priority: 'high' | 'medium' | 'low'): string {
  if (priority === 'high') return 'YUKSEK'
  if (priority === 'medium') return 'ORTA'
  return 'DUSUK'
}

export function IntegratedReportPDF({ data }: { data: IntegratedReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ErgoDepo - Entegre Analiz Raporu</Text>
          <Text style={styles.subtitle}>{data.reportTitle} - {data.reportDate}</Text>
        </View>

        {/* Summary Metrics */}
        <View style={styles.summaryBox}>
          <View style={[styles.metricBox, { backgroundColor: '#faf5ff' }]}>
            <Text style={[styles.metricValue, { color: '#7c3aed' }]}>{data.totalAssessments}</Text>
            <Text style={styles.metricLabel}>Toplam Degerlendirme</Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: '#faf5ff' }]}>
            <Text style={[styles.metricValue, { color: '#7c3aed' }]}>{data.totalWorkers}</Text>
            <Text style={styles.metricLabel}>Toplam Calisan</Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: '#faf5ff' }]}>
            <Text style={[styles.metricValue, { color: data.avgOverallRisk > 6 ? '#ef4444' : '#f97316' }]}>
              {data.avgOverallRisk.toFixed(1)}
            </Text>
            <Text style={styles.metricLabel}>Ort. Risk Skoru</Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: '#faf5ff' }]}>
            <Text style={[styles.metricValue, { color: data.cumulativeFatigueScore > 50 ? '#ef4444' : '#f97316' }]}>
              {data.cumulativeFatigueScore.toFixed(0)}
            </Text>
            <Text style={styles.metricLabel}>Kumulatif Yorgunluk</Text>
          </View>
        </View>

        {/* Assessment Summary Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Degerlendirme Ozeti</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCellHeader}>Yontem</Text>
              <Text style={styles.tableCellHeader}>Degerlendirme Sayisi</Text>
              <Text style={styles.tableCellHeader}>Ort. Skor</Text>
              <Text style={styles.tableCellHeader}>Risk Seviyesi</Text>
            </View>
            {data.assessmentSummaries.map((s, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.tableCell}>{s.type}</Text>
                <Text style={styles.tableCell}>{s.count}</Text>
                <Text style={styles.tableCell}>{s.avgScore.toFixed(1)}</Text>
                <Text style={styles.tableCell}>{s.riskLevel}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Before/After Comparison */}
        {data.beforeAfter && data.beforeAfter.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Once/Sonra Karsilastirmasi</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableCellHeader}>Metrik</Text>
                <Text style={styles.tableCellHeader}>Onceki</Text>
                <Text style={styles.tableCellHeader}>Sonraki</Text>
                <Text style={styles.tableCellHeader}>Degisim</Text>
              </View>
              {data.beforeAfter.map((ba, i) => {
                const change = ((ba.after - ba.before) / ba.before) * 100
                return (
                  <View key={i} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{ba.metric}</Text>
                    <Text style={styles.tableCell}>{ba.before} {ba.unit}</Text>
                    <Text style={styles.tableCell}>{ba.after} {ba.unit}</Text>
                    <Text style={[styles.tableCell, { color: change < 0 ? '#22c55e' : '#ef4444' }]}>
                      {change > 0 ? '+' : ''}{change.toFixed(1)}%
                    </Text>
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {/* Priority Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Oncelikli Iyilestirme Onerileri</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCellHeader}>Oncelik</Text>
              <Text style={[styles.tableCellHeader, { flex: 2 }]}>Oneri</Text>
              <Text style={styles.tableCellHeader}>Kategori</Text>
              <Text style={styles.tableCellHeader}>Beklenen Iyilesme</Text>
            </View>
            {data.priorityRecommendations.map((rec, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.tableCell, getPriorityStyle(rec.priority)]}>
                  {getPriorityLabel(rec.priority)}
                </Text>
                <Text style={[styles.tableCell, { flex: 2 }]}>{rec.description}</Text>
                <Text style={styles.tableCell}>{rec.category}</Text>
                <Text style={styles.tableCell}>%{rec.expectedImprovement}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* References */}
        <View style={styles.reference}>
          <Text style={[styles.referenceText, { fontWeight: 'bold' }]}>Bilimsel Kaynaklar:</Text>
          <Text style={styles.referenceText}>
            Hignett, S. & McAtamney, L. (2000). REBA. Applied Ergonomics, 31(2), 201-205.
          </Text>
          <Text style={styles.referenceText}>
            McAtamney, L. & Corlett, E.N. (1993). RULA. Applied Ergonomics, 24(2), 91-99.
          </Text>
          <Text style={styles.referenceText}>
            Waters, T.R. et al. (1993). Revised NIOSH equation. Ergonomics, 36(7), 749-776.
          </Text>
          <Text style={styles.referenceText}>
            Karhu, O. et al. (1977). OWAS. Applied Ergonomics, 8(4), 199-201.
          </Text>
          <Text style={styles.referenceText}>
            Occhipinti, E. (1998). OCRA. Ergonomics, 41(9), 1290-1311.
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
