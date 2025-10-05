import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

export interface IndividualReportProps {
  university?: string
  course?: string
  student: { name: string; email?: string }
  records: Array<{ test: string; value: string; rating: string; date?: string }>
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

export function IndividualReport({ university = 'Your University', course = 'Weight Training for Health', student, records }: IndividualReportProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{university}</Text>
          <Text style={styles.subtitle}>{course} — Individual Fitness Report</Text>
          <Text>Student: {student.name}{student.email ? ` <${student.email}>` : ''}</Text>
        </View>
        <View style={styles.table}>
          <View style={styles.row}>
            <Text style={styles.cell}>Test</Text>
            <Text style={styles.cell}>Value</Text>
            <Text style={styles.cell}>Rating</Text>
            <Text style={styles.cell}>Date</Text>
          </View>
          {records.map((r, i) => (
            <View key={i} style={styles.row}>
              <Text style={styles.cell}>{r.test}</Text>
              <Text style={styles.cell}>{r.value}</Text>
              <Text style={styles.cell}>{r.rating}</Text>
              <Text style={styles.cell}>{r.date ?? ''}</Text>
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

