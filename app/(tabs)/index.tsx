import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { THEME } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useAgendamentos } from '../../hooks/useAgendamentos';
import { dentroDoPeriodo, FiltroPeriodo } from '../../services/dateUtils';
import { triggerHaptic } from '../../services/nativeFeatures';
import { StatsDashboard } from '../../types';

export default function DashboardScreen() {
  const { user } = useAuth();
  const [periodo, setPeriodo] = useState<FiltroPeriodo>('hoje');
  const { agendamentos, refreshing, atualizar: onRefresh, alterarStatus } = useAgendamentos();

  // Filtro de período (hoje / semana / mês / todos) no fuso local
  const agendamentosFiltrados = useMemo(
    () => agendamentos.filter((a) => dentroDoPeriodo(a.data_agendamento, periodo)),
    [agendamentos, periodo]
  );

  // Cálculo das estatísticas igual ao Dashboard Web
  const stats: StatsDashboard = useMemo(() => {
    const total = agendamentosFiltrados.length;
    const confirmados = agendamentosFiltrados.filter((a) => a.status === 'Confirmado').length;
    const pendentes = agendamentosFiltrados.filter((a) => a.status === 'Pendente').length;
    const cancelados = agendamentosFiltrados.filter((a) => a.status === 'Cancelado').length;
    const receita = agendamentosFiltrados
      .filter((a) => a.status === 'Confirmado')
      .reduce((acc, curr) => acc + (curr.valor || 0), 0);

    return { total, confirmados, pendentes, cancelados, receita };
  }, [agendamentosFiltrados]);

  const handleConfirmar = (id: number) => alterarStatus(id, 'Confirmado');
  const handleCancelar = (id: number) => alterarStatus(id, 'Cancelado');

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={THEME.colors.primary}
          />
        }
      >
        {/* Topbar com identificação do usuário */}
        <View style={styles.topbar}>
          <View>
            <Text style={styles.greeting}>Olá, {user?.nome || 'Profissional'}</Text>
            <Text style={styles.brandSubtitle}>BARBERPRO DASHBOARD</Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{user?.nivel || 'Barbeiro'}</Text>
          </View>
        </View>

        {/* Filtros em Chip (Hoje, Semana, Mês, Todos) */}
        <View style={styles.filterBar}>
          {(['hoje', 'semana', 'mes', 'todos'] as FiltroPeriodo[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, periodo === f && styles.chipActive]}
              onPress={() => {
                triggerHaptic('light');
                setPeriodo(f);
              }}
            >
              <Text style={[styles.chipText, periodo === f && styles.chipTextActive]}>
                {f === 'hoje' ? 'Hoje' : f === 'semana' ? 'Semana' : f === 'mes' ? 'Mês' : 'Todos'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Grid de Cards de Estatísticas com Glassmorphism */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TOTAL</Text>
            <Text style={styles.statValue}>{stats.total}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CONFIRMADOS</Text>
            <Text style={[styles.statValue, { color: THEME.colors.success }]}>
              {stats.confirmados}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>PENDENTES</Text>
            <Text style={[styles.statValue, { color: THEME.colors.warning }]}>
              {stats.pendentes}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CANCELADOS</Text>
            <Text style={[styles.statValue, { color: THEME.colors.danger }]}>
              {stats.cancelados}
            </Text>
          </View>
        </View>

        {/* Card Grande de Receita (Compatível com BarberPro Web) */}
        <View style={[styles.card, styles.revenueCard]}>
          <View style={styles.revenueHeader}>
            <Text style={styles.revenueLabel}>FATURAMENTO CONFIRMADO</Text>
            <Ionicons name="cash-outline" size={20} color={THEME.colors.success} />
          </View>
          <Text style={styles.revenueValue}>
            R$ {stats.receita.toFixed(2).replace('.', ',')}
          </Text>
        </View>

        {/* Seção Próximos Atendimentos */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Agenda do Período</Text>
          <Text style={styles.sectionCount}>{agendamentosFiltrados.length} atendimento(s)</Text>
        </View>

        {agendamentosFiltrados.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-clear-outline" size={40} color={THEME.colors.textMuted} />
            <Text style={styles.emptyText}>Nenhum agendamento para este período.</Text>
          </View>
        ) : (
          agendamentosFiltrados.map((item) => (
            <View key={item.id_agendamento} style={styles.appointmentCard}>
              <View style={styles.appointmentTimeCol}>
                <Text style={styles.appointmentTime}>{item.horario}</Text>
                <Text style={styles.appointmentDate}>{item.data_agendamento.slice(5)}</Text>
              </View>

              <View style={styles.appointmentInfoCol}>
                <Text style={styles.clientName}>{item.nome_cliente}</Text>
                <Text style={styles.serviceName}>
                  {item.nome_servico} • R$ {item.valor?.toFixed(2).replace('.', ',')}
                </Text>
                <Text style={styles.barberName}>✂️ {item.nome_barbeiro}</Text>
              </View>

              <View style={styles.appointmentActionsCol}>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'Confirmado'
                      ? styles.badgeConfirmado
                      : item.status === 'Pendente'
                      ? styles.badgePendente
                      : styles.badgeCancelado,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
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

                {item.status === 'Pendente' && (
                  <View style={styles.quickActionRow}>
                    <TouchableOpacity
                      style={styles.actionBtnSuccess}
                      onPress={() => handleConfirmar(item.id_agendamento)}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtnDanger}
                      onPress={() => handleCancelar(item.id_agendamento)}
                    >
                      <Ionicons name="close" size={16} color={THEME.colors.primary} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          ))
        )}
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
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  topbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.colors.primary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: 'rgba(230, 57, 70, 0.15)',
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radius.pill,
  },
  roleBadgeText: {
    color: THEME.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: 'rgba(230, 57, 70, 0.2)',
    borderColor: THEME.colors.primary,
  },
  chipText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: THEME.colors.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 16,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  card: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 18,
    marginBottom: 24,
  },
  revenueCard: {
    borderColor: 'rgba(45, 198, 83, 0.3)',
  },
  revenueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  revenueLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    letterSpacing: 1,
  },
  revenueValue: {
    fontSize: 30,
    fontWeight: '900',
    color: THEME.colors.success,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  sectionCount: {
    fontSize: 12,
    color: THEME.colors.textMuted,
  },
  emptyCard: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 36,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    color: THEME.colors.textMuted,
    fontSize: 13,
  },
  appointmentCard: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  appointmentTimeCol: {
    borderRightColor: THEME.colors.border,
    borderRightWidth: 1,
    paddingRight: 12,
    marginRight: 12,
    alignItems: 'center',
  },
  appointmentTime: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  appointmentDate: {
    fontSize: 10,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  appointmentInfoCol: {
    flex: 1,
  },
  clientName: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMain,
  },
  serviceName: {
    fontSize: 12,
    color: THEME.colors.primary,
    marginTop: 2,
  },
  barberName: {
    fontSize: 11,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  appointmentActionsCol: {
    alignItems: 'flex-end',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtnSuccess: {
    backgroundColor: THEME.colors.success,
    width: 28,
    height: 28,
    borderRadius: THEME.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnDanger: {
    backgroundColor: THEME.colors.dangerBg,
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    width: 28,
    height: 28,
    borderRadius: THEME.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
