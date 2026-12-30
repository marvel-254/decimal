/**
 * Operations screen — boarding, transport, library, assets, maintenance.
 * Reads from the Decimal backend operations API.
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors, serifFont } from '../../src/theme';
import { decimalApi } from '../../src/api';

type OpResource = 'vehicles' | 'books' | 'assets' | 'maintenance';

export default function OperationsScreen() {
  const [resource, setResource] = useState<OpResource>('vehicles');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await decimalApi.listVehicles('demo-org');
      setData((res as any)?.vehicles ?? []);
    } catch (err) {
      console.error('Operations load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/rules-of-hooks
  React.useEffect(() => {
    load();
  }, [resource]);

  const label = resource === 'vehicles' ? 'Vehicles'
    : resource === 'books' ? 'Library Books'
    : resource === 'assets' ? 'Assets'
    : 'Maintenance';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SCHOOL OPERATIONS</Text>
        <Text style={styles.title}>{label}</Text>
      </View>

      <View style={styles.pills}>
        {['vehicles', 'books', 'assets', 'maintenance'].map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.pill, r === resource && styles.pillActive]}
            onPress={() => setResource(r as OpResource)}
          >
            <Text style={[styles.pillText, r === resource && styles.pillTextActive]}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={colors.ink} />
        </View>
      ) : data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No {label.toLowerCase()} yet</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {data.map((item: Record<string, unknown>, i: number) => (
            <View key={i} style={styles.card}>
              <Text style={styles.cardTitle}>
                {(item as any).name || (item as any).title || (item as any).registrationNumber || 'Item'}
              </Text>
              <Text style={styles.cardSub}>
                {(item as any).status || (item as any).vehicleType || ''}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  header: { marginBottom: 24 },
  eyebrow: { fontSize: 10, letterSpacing: 1.2, fontWeight: '600', color: colors.muted },
  title: { fontFamily: serifFont, fontSize: 28, fontWeight: '700', color: colors.ink },
  pills: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  pill: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pillActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  pillText: { fontSize: 12, color: colors.muted, fontWeight: '500' },
  pillTextActive: { color: '#FFFFFF' },
  loading: { alignItems: 'center', paddingTop: 40 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: colors.muted, fontSize: 14 },
  list: { gap: 10 },
  card: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: colors.ink },
  cardSub: { fontSize: 12, color: colors.muted },
});
