import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, serifFont } from '../../src/theme';

export default function DashboardScreen() {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>PRINCIPAL PORTAL · TERM 1, 2026</Text>
        <Text style={styles.greeting}>Good morning</Text>
        <Text style={styles.name}>{user?.name || 'Grace Mwangi'}</Text>
      </View>
      <View style={styles.statsGrid}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Students</Text>
          <Text style={styles.cardValue}>1,234</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Staff</Text>
          <Text style={styles.cardValue}>86</Text>
        </View>
      </View>
      <View style={styles.cardWide}>
        <Text style={styles.cardLabel}>Needs your attention</Text>
        <Text style={styles.cardWideTitle}>Fees follow-up and term closing day</Text>
        <Text style={styles.cardWideBody}>
          Review outstanding fee balances and confirm transport for closing day.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  header: { marginBottom: 28 },
  eyebrow: { fontSize: 10, letterSpacing: 1.2, fontWeight: '600', color: colors.muted },
  greeting: { fontSize: 14, color: colors.muted, marginTop: 10 },
  name: { fontFamily: serifFont, fontSize: 30, fontWeight: '700', color: colors.ink, marginTop: 2 },
  statsGrid: { flexDirection: 'row', gap: 12 },
  card: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    borderRadius: 8,
    flex: 1,
  },
  cardLabel: { fontSize: 12, fontWeight: '500', color: colors.muted },
  cardValue: { fontFamily: serifFont, fontSize: 26, fontWeight: '700', color: colors.ink, marginTop: 8 },
  cardWide: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
    borderRadius: 8,
    marginTop: 16,
  },
  cardWideTitle: { fontSize: 15, fontWeight: '600', color: colors.ink, marginTop: 8 },
  cardWideBody: { fontSize: 13, lineHeight: 20, color: colors.charcoal, marginTop: 4 },
});
