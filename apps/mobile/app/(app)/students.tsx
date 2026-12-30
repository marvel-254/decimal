import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useState } from 'react';
import { colors, serifFont } from '../../src/theme';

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
  eyebrow: { fontSize: 10, letterSpacing: 1.2, fontWeight: '600', color: colors.muted },
  title: { fontFamily: serifFont, fontSize: 28, fontWeight: '700', color: colors.ink, marginTop: 4 },
  addButton: {
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    height: 40,
    justifyContent: 'center',
    borderRadius: 6,
  },
  addButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  search: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.ink,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 6,
    marginBottom: 20,
    fontSize: 14,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
    padding: 24,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
  },
  emptyText: { fontFamily: serifFont, color: colors.ink, fontSize: 18, fontWeight: '600' },
  emptySub: { color: colors.muted, marginTop: 6, fontSize: 13 },
});
