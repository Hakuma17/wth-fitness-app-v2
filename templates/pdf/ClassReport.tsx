import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

export interface ClassReportProps {
  university?: string
  course?: string
  className: string
  records: Array<{ student: string; test: string; value: string; rating: string }>
}

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 12 },
  header: { marginBottom: 16 },
  title: { fontSize: 18, marginBottom: 4 },
  subtitle: { fontSize: 12, color: '#666' },
  table: { display: 'table', width: 'auto', marginTop: 12 },
  row: { flexDirection: 'row' },
  cell: { padding: 6, borderBottom: 1, borderColor: '#ddd', width: '25%' },
})

export function ClassReport({ university = 'Your University', course = 'Weight Training for Health', className, records }: ClassReportProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{university}</Text>
          <Text style={styles.subtitle}>{course} — Class Report</Text>
          <Text>Class: {className}</Text>
        </View>
        <View style={styles.table}>
          <View style={styles.row}>
            <Text style={styles.cell}>Student</Text>
            <Text style={styles.cell}>Test</Text>
            <Text style={styles.cell}>Value</Text>
            <Text style={styles.cell}>Rating</Text>
          </View>
          {records.map((r, i) => (
            <View key={i} style={styles.row}>
              <Text style={styles.cell}>{r.student}</Text>
              <Text style={styles.cell}>{r.test}</Text>
              <Text style={styles.cell}>{r.value}</Text>
              <Text style={styles.cell}>{r.rating}</Text>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 24 }}>
          <Text>Instructor Signature: ____________________________</Text>
        </View>
      </Page>
    </Document>
  )
}

