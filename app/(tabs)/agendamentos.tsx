import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { THEME } from '../../constants/theme';
import SwipeableCard from '../../components/SwipeableCard';
import { useAgendamentos } from '../../hooks/useAgendamentos';
import { triggerHaptic } from '../../services/nativeFeatures';
import { StatusAgendamento } from '../../types';

export default function AgendamentosScreen() {
  const router = useRouter();
  const { agendamentos, loading, erro, refreshing, atualizar: onRefresh, alterarStatus: handleUpdateStatus } =
    useAgendamentos();
  const [statusFiltro, setStatusFiltro] = useState<'Todos' | StatusAgendamento>('Todos');
  const [busca, setBusca] = useState('');

  const filtrados = useMemo(() => {
    return agendamentos.filter((a) => {
      const matchStatus = statusFiltro === 'Todos' || a.status === statusFiltro;
      const matchBusca =
        !busca ||
        a.nome_cliente?.toLowerCase().includes(busca.toLowerCase()) ||
        a.nome_barbeiro?.toLowerCase().includes(busca.toLowerCase()) ||
        a.nome_servico?.toLowerCase().includes(busca.toLowerCase());
      return matchStatus && matchBusca;
    });
  }, [agendamentos, statusFiltro, busca]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agendamentos</Text>
        <Text style={styles.headerSub}>Gerenciamento de fila e status</Text>
      </View>

      {/* Campo de Busca Rápida */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={THEME.colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por cliente, barbeiro ou serviço..."
          placeholderTextColor={THEME.colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
        {busca ? (
          <TouchableOpacity onPress={() => setBusca('')}>
            <Ionicons name="close-circle" size={18} color={THEME.colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filtros em Abas */}
      <View style={styles.filterRow}>
        {(['Todos', 'Pendente', 'Confirmado', 'Cancelado'] as const).map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, statusFiltro === s && styles.filterChipActive]}
            onPress={() => {
              triggerHaptic('light');
              setStatusFiltro(s);
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                statusFiltro === s && styles.filterChipTextActive,
              ]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista com FlatList Otimizada (Exigência do PDF) */}
      <FlatList
        data={filtrados}
        keyExtractor={(item) => item.id_agendamento.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={THEME.colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {loading ? (
              <ActivityIndicator color={THEME.colors.primary} />
            ) : (
              <>
                <Ionicons name="alert-circle-outline" size={48} color={THEME.colors.textMuted} />
                <Text style={styles.emptyText}>{erro || 'Nenhum agendamento encontrado.'}</Text>
              </>
            )}
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <SwipeableCard
            enabled={item.status === 'Pendente'}
            onSwipeRight={() => handleUpdateStatus(item.id_agendamento, 'Confirmado')}
            onSwipeLeft={() => handleUpdateStatus(item.id_agendamento, 'Cancelado')}
            onPress={() => router.push({ pathname: '/modal-detalhes', params: { id: String(item.id_agendamento) } })}
          >
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.timeTag}>
                <Ionicons name="time-outline" size={14} color={THEME.colors.primary} />
                <Text style={styles.timeTagText}>
                  {item.horario} • {item.data_agendamento}
                </Text>
              </View>

              <View
                style={[
                  styles.badge,
                  item.status === 'Confirmado'
                    ? styles.badgeConfirmado
                    : item.status === 'Pendente'
                    ? styles.badgePendente
                    : styles.badgeCancelado,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    item.status === 'Confirmado'
                      ? { color: THEME.colors.success }
                      : item.status === 'Pendente'
                      ? { color: THEME.colors.warning }
                      : { color: THEME.colors.danger },
                  ]}
                >
                  {item.status}
                </Text>
              </View>
            </View>

            <Text style={styles.clientName}>{item.nome_cliente}</Text>
            {item.telefone_cliente ? (
              <Text style={styles.clientPhone}>📞 {item.telefone_cliente}</Text>
            ) : null}

            <View style={styles.detailsRow}>
              <Text style={styles.serviceName}>{item.nome_servico}</Text>
              <Text style={styles.servicePrice}>
                R$ {item.valor?.toFixed(2).replace('.', ',')}
              </Text>
            </View>

            <Text style={styles.barberName}>✂️ Barbeiro: {item.nome_barbeiro}</Text>

            {/* Ações Rápidas */}
            {item.status === 'Pendente' && (
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.btnConfirm}
                  onPress={() => handleUpdateStatus(item.id_agendamento, 'Confirmado')}
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
                  <Text style={styles.btnActionText}>Confirmar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnCancel}
                  onPress={() => handleUpdateStatus(item.id_agendamento, 'Cancelado')}
                >
                  <Ionicons name="close-circle-outline" size={16} color={THEME.colors.primary} />
                  <Text style={styles.btnCancelText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          </SwipeableCard>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.bgBase,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: THEME.colors.textMain,
    fontSize: 13,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: 'rgba(230, 57, 70, 0.2)',
    borderColor: THEME.colors.primary,
  },
  filterChipText: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: THEME.colors.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 12,
  },
  card: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 16,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeTagText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radius.pill,
  },
  badgeConfirmado: {
    backgroundColor: THEME.colors.successBg,
  },
  badgePendente: {
    backgroundColor: THEME.colors.warningBg,
  },
  badgeCancelado: {
    backgroundColor: THEME.colors.dangerBg,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  clientName: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.textMain,
  },
  clientPhone: {
    fontSize: 11,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  serviceName: {
    fontSize: 13,
    color: THEME.colors.primary,
    fontWeight: '600',
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.success,
  },
  barberName: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    borderTopColor: THEME.colors.border,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  btnConfirm: {
    flex: 1,
    backgroundColor: THEME.colors.success,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: THEME.radius.sm,
  },
  btnCancel: {
    flex: 1,
    backgroundColor: THEME.colors.dangerBg,
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: THEME.radius.sm,
  },
  btnActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  btnCancelText: {
    color: THEME.colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: THEME.colors.textMuted,
    fontSize: 14,
  },
});
