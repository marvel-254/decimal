import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import PinPad from '../../components/PinPad';
import { colors, serifFont } from '../../src/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const handlePinComplete = async (pin: string) => {
    setLoading(true);
    const success = await signIn(pin);
    setLoading(false);

    if (success) {
      router.replace('/(app)');
    } else {
      Alert.alert('Invalid PIN', 'Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.mark}>
          <Text style={styles.markText}>D</Text>
        </View>
        <Text style={styles.eyebrow}>CBE SCHOOL OS</Text>
        <Text style={styles.title}>Decimal</Text>
        <Text style={styles.subtitle}>Enter your PIN to continue</Text>
      </View>
      <PinPad onPinComplete={handlePinComplete} loading={loading} />
      <Text style={styles.hint}>Default PIN: 1234</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.canvas, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 48 },
  mark: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  markText: { fontSize: 18, fontWeight: '700', color: colors.ink },
  eyebrow: { fontSize: 10, letterSpacing: 1.4, fontWeight: '600', color: colors.muted },
  title: { fontFamily: serifFont, fontSize: 32, fontWeight: '700', color: colors.ink, marginTop: 4 },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 8 },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 28, fontSize: 12 },
});
