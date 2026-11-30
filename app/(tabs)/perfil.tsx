import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { THEME } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useDistanciaBarbearia } from '../../hooks/useDistanciaBarbearia';
import { triggerHaptic } from '../../services/nativeFeatures';

export default function PerfilScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const { info: distanceInfo, recarregar: carregarLocalizacao } = useDistanciaBarbearia();

  const handleLogout = async () => {
    Alert.alert('Sair', 'Deseja realmente desconectar do BarberPro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Configurações & Perfil</Text>
          <Text style={styles.headerSub}>Recursos nativos integrados ao BarberPro</Text>
        </View>

        {/* Card do Usuário Logado */}
        <View style={styles.card}>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.nome?.charAt(0) || 'U'}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.nome || 'Usuário'}</Text>
              <Text style={styles.userEmail}>{user?.email || 'email@barberpro.com'}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{user?.nivel || 'Barbeiro'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Card de Geolocalização (Recurso Nativo Obrigatório do PDF) */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="location-outline" size={20} color={THEME.colors.primary} />
            <Text style={styles.cardTitle}>Localização da Barbearia</Text>
          </View>
          <Text style={styles.addressText}>{distanceInfo.address}</Text>
          <View style={styles.distanceBox}>
            <Ionicons name="navigate-outline" size={16} color={THEME.colors.success} />
            <Text style={styles.distanceText}>
              {distanceInfo.distanceKm !== null
                ? `Você está a ${distanceInfo.distanceKm} km da barbearia`
                : 'GPS ativo: calculando proximidade da unidade'}
            </Text>
          </View>
          <TouchableOpacity style={styles.btnSmall} onPress={carregarLocalizacao}>
            <Text style={styles.btnSmallText}>Atualizar Coordenadas GPS</Text>
          </TouchableOpacity>
        </View>

        {/* Informações do Sistema e Banco de Dados */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="server-outline" size={20} color={THEME.colors.primary} />
            <Text style={styles.cardTitle}>Compatibilidade & Banco de Dados</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Banco do Site:</Text>
            <Text style={styles.infoVal}>PostgreSQL / SQLite / MySQL</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Modo Offline:</Text>
            <Text style={[styles.infoVal, { color: THEME.colors.success }]}>
              Ativo (AsyncStorage)
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expediente:</Text>
            <Text style={styles.infoVal}>08:00 às 20:00</Text>
          </View>
        </View>

        {/* Botão de Logout */}
        <TouchableOpacity style={styles.btnLogout} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={THEME.colors.primary} />
          <Text style={styles.btnLogoutText}>Encerrar Sessão</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.bgBase,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  header: {
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  headerSub: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 18,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMain,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: THEME.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  userEmail: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(230, 57, 70, 0.15)',
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radius.pill,
    marginTop: 6,
  },
  badgeText: {
    color: THEME.colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  addressText: {
    fontSize: 13,
    color: THEME.colors.textMain,
    marginBottom: 10,
  },
  distanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(45, 198, 83, 0.1)',
    borderColor: 'rgba(45, 198, 83, 0.3)',
    borderWidth: 1,
    padding: 10,
    borderRadius: THEME.radius.sm,
    marginBottom: 12,
  },
  distanceText: {
    fontSize: 12,
    color: THEME.colors.success,
    fontWeight: '600',
  },
  btnSmall: {
    alignSelf: 'flex-start',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: THEME.radius.sm,
  },
  btnSmallText: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    borderBottomWidth: 1,
  },
  infoLabel: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  infoVal: {
    color: THEME.colors.textMain,
    fontSize: 12,
    fontWeight: '600',
  },
  btnLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.colors.dangerBg,
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: THEME.radius.sm,
    marginTop: 8,
  },
  btnLogoutText: {
    color: THEME.colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
});
