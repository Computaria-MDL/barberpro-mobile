import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { THEME } from '../constants/theme';
import { formatarDataBR } from '../services/dateUtils';
import { triggerHaptic } from '../services/nativeFeatures';
import { getAgendamentoByIdLocal, updateStatusAgendamentoLocal } from '../services/offlineStorage';
import { Agendamento } from '../types';

const maskCpf = (cpf?: string) => (cpf && cpf.length === 11 ? `${cpf.slice(0, 3)}.***.***-${cpf.slice(9)}` : '—');

export default function ModalDetalhes() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [ag, setAg] = useState<Agendamento | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ativo = true;
    getAgendamentoByIdLocal(Number(id)).then((r) => {
      if (ativo) {
        setAg(r);
        setLoading(false);
      }
    });
    return () => {
      ativo = false;
    };
  }, [id]);

  const alterar = async (status: 'Confirmado' | 'Cancelado') => {
    if (!ag) return;
    await triggerHaptic(status === 'Confirmado' ? 'success' : 'warning');
    await updateStatusAgendamentoLocal(ag.id_agendamento, status);
    setAg({ ...ag, status });
  };

  const ligar = () => {
    const digitos = (ag?.telefone_cliente || '').replace(/\D/g, '');
    if (digitos) Linking.openURL(`tel:${digitos}`);
  };

  if (loading) {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator color={THEME.colors.primary} />
      </View>
    );
  }

  if (!ag) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={styles.muted}>Agendamento não encontrado.</Text>
        <TouchableOpacity style={styles.btnClose} onPress={() => router.back()}>
          <Text style={styles.btnCloseText}>Voltar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const cor =
    ag.status === 'Confirmado' ? THEME.colors.success : ag.status === 'Pendente' ? THEME.colors.warning : THEME.colors.danger;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.title}>Agendamento #{ag.id_agendamento}</Text>
          <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="close" size={26} color={THEME.colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={[styles.badge, { borderColor: cor }]}>
          <Text style={[styles.badgeText, { color: cor }]}>{ag.status}</Text>
        </View>

        <View style={styles.card}>
          <Linha label="Cliente" valor={ag.nome_cliente || '—'} />
          <Linha label="CPF" valor={maskCpf(ag.cpf_cliente)} />
          <Linha label="Telefone" valor={ag.telefone_cliente || '—'} />
        </View>

        <View style={styles.card}>
          <Linha label="Serviço" valor={ag.nome_servico || '—'} />
          <Linha label="Barbeiro" valor={ag.nome_barbeiro || '—'} />
          <Linha label="Data" valor={formatarDataBR(ag.data_agendamento)} />
          <Linha label="Horário" valor={ag.horario} />
          <Linha label="Duração" valor={`${ag.tempo_duracao ?? 30} min`} />
          <Linha label="Valor" valor={`R$ ${(ag.valor ?? 0).toFixed(2).replace('.', ',')}`} />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Código do QR de check-in</Text>
          <Text style={styles.code}>{`BARBERPRO:AGENDAMENTO:${ag.id_agendamento}`}</Text>
        </View>

        {!!ag.telefone_cliente && (
          <TouchableOpacity style={styles.btnCall} onPress={ligar}>
            <Ionicons name="call-outline" size={18} color="#fff" />
            <Text style={styles.btnText}>Ligar para o cliente</Text>
          </TouchableOpacity>
        )}

        {ag.status === 'Pendente' && (
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: THEME.colors.success }]} onPress={() => alterar('Confirmado')}>
              <Text style={styles.btnText}>Confirmar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: THEME.colors.danger }]} onPress={() => alterar('Cancelado')}>
              <Text style={styles.btnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Linha = ({ label, valor }: { label: string; valor: string }) => (
  <View style={styles.linha}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.valor}>{valor}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.bgBase },
  center: { justifyContent: 'center', alignItems: 'center', gap: 16 },
  container: { padding: 20, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: THEME.colors.textMain, fontSize: 20, fontWeight: '800' },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: THEME.radius.pill, paddingHorizontal: 14, paddingVertical: 4 },
  badgeText: { fontWeight: '800', fontSize: 12 },
  card: { backgroundColor: THEME.colors.bgCardSolid, borderColor: THEME.colors.border, borderWidth: 1, borderRadius: THEME.radius.md, padding: 16, gap: 10 },
  linha: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: THEME.colors.textMuted, fontSize: 12 },
  valor: { color: THEME.colors.textMain, fontSize: 14, fontWeight: '600' },
  code: { color: THEME.colors.textMain, fontFamily: 'monospace', fontSize: 13 },
  muted: { color: THEME.colors.textMuted },
  actions: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, paddingVertical: 14, borderRadius: THEME.radius.sm, alignItems: 'center' },
  btnCall: { flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', paddingVertical: 14, borderRadius: THEME.radius.sm, backgroundColor: THEME.colors.bgHover },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  btnClose: { backgroundColor: THEME.colors.primary, paddingVertical: 12, paddingHorizontal: 24, borderRadius: THEME.radius.sm },
  btnCloseText: { color: '#fff', fontWeight: '700' },
});
