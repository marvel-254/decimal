import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import PinPad from '../../components/PinPad';
import { colors, serifFont, clayShadow } from '../../src/theme';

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
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...clayShadow,
  },
  markText: { fontFamily: serifFont, fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
  eyebrow: { fontSize: 10, letterSpacing: 1.4, fontWeight: '800', color: colors.primary },
  title: { fontFamily: serifFont, fontSize: 34, fontWeight: '900', color: colors.ink, marginTop: 4 },
  subtitle: { fontFamily: serifFont, fontSize: 14, fontWeight: '600', color: colors.muted, marginTop: 8 },
  hint: { fontFamily: serifFont, color: colors.muted, textAlign: 'center', marginTop: 28, fontSize: 12, fontWeight: '600' },
});
