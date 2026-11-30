import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { THEME } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { authenticateBiometric, triggerHaptic } from '../../services/nativeFeatures';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithBiometrics } = useAuth();

  const [email, setEmail] = useState('admin@barberpro.com.br');
  const [senha, setSenha] = useState('admin123');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
      return;
    }

    setLoading(true);
    const res = await login(email, senha);
    setLoading(false);

    if (res.success) {
      router.replace('/(tabs)');
    } else {
      Alert.alert('Erro de Acesso', res.message || 'Credenciais inválidas.');
    }
  };

  const handleBiometricAuth = async () => {
    await triggerHaptic('light');
    const success = await authenticateBiometric();
    if (success) {
      const ok = await loginWithBiometrics();
      if (ok) {
        router.replace('/(tabs)');
      } else {
        Alert.alert('Biometria', 'Entre uma vez com e-mail e senha neste aparelho para ativar a biometria.');
      }
    } else {
      Alert.alert('Biometria', 'Não foi possível autenticar com biometria.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Header / Logo BarberPro */}
        <View style={styles.brandContainer}>
          <Text style={styles.brandTitle}>BARBERPRO</Text>
          <Text style={styles.brandSubtitle}>PAINEL MOBILE EXCLUSIVO</Text>
        </View>

        {/* Card Formulário Dark Glass */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Acesso ao Sistema</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-MAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="exemplo@barberpro.com"
              placeholderTextColor={THEME.colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>SENHA</Text>
            <TextInput
              style={styles.input}
              placeholder="Sua senha"
              placeholderTextColor={THEME.colors.textMuted}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnPrimaryText}>🔑 ACESSAR PAINEL</Text>
            )}
          </TouchableOpacity>

          {/* Recurso Nativo: Autenticação Biométrica */}
          <TouchableOpacity
            style={styles.btnBiometric}
            onPress={handleBiometricAuth}
          >
            <Ionicons name="finger-print-outline" size={22} color={THEME.colors.primary} />
            <Text style={styles.btnBiometricText}>Entrar com Biometria</Text>
          </TouchableOpacity>
        </View>

        {/* Dica de Acesso Rápido */}
        <View style={styles.footerNote}>
          <Text style={styles.noteText}>Acesso demonstrativo sincronizado:</Text>
          <Text style={styles.noteCreds}>admin@barberpro.com.br / admin123</Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.bgBase,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  brandTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: THEME.colors.primary,
    letterSpacing: 3,
  },
  brandSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    letterSpacing: 2,
    marginTop: 4,
  },
  card: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderRadius: THEME.radius.md,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    padding: 24,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.textMain,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    marginBottom: 8,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: THEME.colors.textMain,
    fontSize: 14,
  },
  btnPrimary: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  btnPrimaryText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 1,
  },
  btnBiometric: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  btnBiometricText: {
    color: THEME.colors.textMain,
    fontSize: 13,
    fontWeight: '600',
  },
  footerNote: {
    marginTop: 24,
    alignItems: 'center',
  },
  noteText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  noteCreds: {
    color: THEME.colors.textMain,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
});
