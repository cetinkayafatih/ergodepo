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
    borderBottom: '2 solid #059669',
    paddingBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#059669',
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
    color: '#059669',
    marginBottom: 8,
    borderBottom: '1 solid #e5e7eb',
    paddingBottom: 4,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    borderRadius: 6,
    padding: 12,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#059669',
  },
  kpiLabel: {
    fontSize: 8,
    color: '#6b7280',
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
    borderBottom: '2 solid #059669',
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
    color: '#059669',
  },
  recommendation: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 8,
  },
  bullet: {
    width: 10,
    fontSize: 9,
    color: '#059669',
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
})

export interface ABCClassData {
  className: string
  count: number
  valuePercent: number
}

export interface WarehouseReportData {
  reportDate: string
  warehouseName: string
  totalProducts: number
  totalLocations: number
  occupancyRate: number
  abcDistribution: ABCClassData[]
  routingAlgorithm: string
  avgDistance: number
  avgTime: number
  recommendations: string[]
  ergonomicMetrics: {
    avgLiftingIndex: number
    highRiskLocations: number
    goldenZoneUtilization: number
  }
}

export function WarehouseReportPDF({ data }: { data: WarehouseReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ErgoDepo - Depo Optimizasyon Raporu</Text>
          <Text style={styles.subtitle}>{data.warehouseName} - {data.reportDate}</Text>
        </View>

        {/* KPI Summary */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiValue}>{data.totalProducts}</Text>
            <Text style={styles.kpiLabel}>Toplam Urun</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiValue}>{data.totalLocations}</Text>
            <Text style={styles.kpiLabel}>Toplam Lokasyon</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiValue}>%{data.occupancyRate}</Text>
            <Text style={styles.kpiLabel}>Doluluk Orani</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiValue}>{data.ergonomicMetrics.avgLiftingIndex.toFixed(2)}</Text>
            <Text style={styles.kpiLabel}>Ort. Kaldirma Indeksi</Text>
          </View>
        </View>

        {/* ABC Analysis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABC Analiz Ozeti</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCellHeader}>Sinif</Text>
              <Text style={styles.tableCellHeader}>Urun Sayisi</Text>
              <Text style={styles.tableCellHeader}>Deger Orani (%)</Text>
            </View>
            {data.abcDistribution.map((abc, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.tableCell}>Sinif {abc.className}</Text>
                <Text style={styles.tableCell}>{abc.count}</Text>
                <Text style={styles.tableCell}>%{abc.valuePercent.toFixed(1)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Routing Analysis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rotalama Analizi</Text>
          <View style={styles.kpiRow}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>{data.routingAlgorithm}</Text>
              <Text style={styles.kpiLabel}>En Iyi Politika</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>{data.avgDistance.toFixed(1)}m</Text>
              <Text style={styles.kpiLabel}>Ort. Mesafe/Siparis</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>{data.avgTime.toFixed(0)}sn</Text>
              <Text style={styles.kpiLabel}>Ort. Sure/Siparis</Text>
            </View>
          </View>
        </View>

        {/* Ergonomic Layout */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ergonomik Yerlesim Metrikleri</Text>
          <View style={styles.kpiRow}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>{data.ergonomicMetrics.highRiskLocations}</Text>
              <Text style={styles.kpiLabel}>Yuksek Riskli Lokasyon</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>%{data.ergonomicMetrics.goldenZoneUtilization}</Text>
              <Text style={styles.kpiLabel}>Altin Zon Kullanimi</Text>
            </View>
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

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>ErgoDepo - Ergonomi ve Depo Yonetim Sistemi</Text>
          <Text style={styles.footerText}>Rapor Tarihi: {new Date().toLocaleDateString('tr-TR')}</Text>
        </View>
      </Page>
    </Document>
  )
}
