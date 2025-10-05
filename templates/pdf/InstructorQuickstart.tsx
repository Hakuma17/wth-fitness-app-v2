import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 12 },
  title: { fontSize: 18, marginBottom: 8 },
  item: { marginBottom: 6 },
})

export function InstructorQuickstartPDF() {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Instructor Quick Start</Text>
        <View>
          <Text style={styles.item}>1) Create a class → share invite code</Text>
          <Text style={styles.item}>2) Enroll students or have them join</Text>
          <Text style={styles.item}>3) Record results (BMI, Sit & Reach, Grip, Chair Stand, Step Test)</Text>
          <Text style={styles.item}>4) Export reports (Individual/Class PDF, CSV)</Text>
          <Text style={styles.item}>5) Update standards via CSV or seed script</Text>
          <Text style={styles.item}>6) Tips: mobile-friendly, Tab/Enter on desktop</Text>
        </View>
      </Page>
    </Document>
  )
}

