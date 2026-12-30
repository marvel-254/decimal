import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, serifFont, clayShadow } from '../../src/theme';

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
        <View style={[styles.card, styles.cardPrimary]}>
          <Text style={styles.cardLabelOnPrimary}>Students</Text>
          <Text style={styles.cardValueOnPrimary}>1,234</Text>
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
  eyebrow: { fontSize: 10, letterSpacing: 1.2, fontWeight: '800', color: colors.primary },
  greeting: { fontFamily: serifFont, fontSize: 14, fontWeight: '600', color: colors.muted, marginTop: 10 },
  name: { fontFamily: serifFont, fontSize: 30, fontWeight: '900', color: colors.ink, marginTop: 2 },
  statsGrid: { flexDirection: 'row', gap: 14 },
  card: {
    backgroundColor: colors.paper,
    padding: 18,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    flex: 1,
    ...clayShadow,
  },
  cardPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  cardLabel: { fontFamily: serifFont, fontSize: 12, fontWeight: '700', color: colors.muted },
  cardLabelOnPrimary: { fontFamily: serifFont, fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  cardValue: { fontFamily: serifFont, fontSize: 28, fontWeight: '900', color: colors.ink, marginTop: 8 },
  cardValueOnPrimary: { fontFamily: serifFont, fontSize: 28, fontWeight: '900', color: '#FFFFFF', marginTop: 8 },
  cardWide: {
    backgroundColor: colors.paper,
    padding: 20,
    borderRadius: 28,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    ...clayShadow,
  },
  cardWideTitle: { fontFamily: serifFont, fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 8 },
  cardWideBody: { fontFamily: serifFont, fontSize: 13, lineHeight: 20, fontWeight: '500', color: colors.muted, marginTop: 4 },
});
