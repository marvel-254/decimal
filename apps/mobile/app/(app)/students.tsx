import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useState } from 'react';
import { colors, serifFont, clayShadow } from '../../src/theme';

export default function StudentsScreen() {
  const [search, setSearch] = useState('');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>SCHOOL · LEARNERS</Text>
          <Text style={styles.title}>Students</Text>
        </View>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>Add learner</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search students…"
        placeholderTextColor={colors.muted}
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No students yet</Text>
        <Text style={styles.emptySub}>Add your first student to get started.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  eyebrow: { fontSize: 10, letterSpacing: 1.2, fontWeight: '800', color: colors.primary },
  title: { fontFamily: serifFont, fontSize: 30, fontWeight: '900', color: colors.ink, marginTop: 4 },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    height: 46,
    justifyContent: 'center',
    borderRadius: 23,
    ...clayShadow,
  },
  addButtonText: { fontFamily: serifFont, color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  search: {
    backgroundColor: colors.surface,
    color: colors.ink,
    paddingHorizontal: 18,
    height: 52,
    borderRadius: 22,
    marginBottom: 20,
    fontSize: 14,
    fontFamily: serifFont,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  empty: {
    alignItems: 'center',
    marginTop: 48,
    padding: 28,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    borderRadius: 32,
    ...clayShadow,
  },
  emptyText: { fontFamily: serifFont, color: colors.ink, fontSize: 19, fontWeight: '800' },
  emptySub: { fontFamily: serifFont, color: colors.muted, marginTop: 6, fontSize: 13, fontWeight: '500' },
});
