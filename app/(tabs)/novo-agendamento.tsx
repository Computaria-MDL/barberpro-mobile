import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarioAgendamento } from '../../components/CalendarioAgendamento';
import { THEME } from '../../constants/theme';
import { formatarDataBR, hojeLocal, horarioParaMinutos, horarioValido } from '../../services/dateUtils';
import { scheduleAppointmentNotification, triggerHaptic } from '../../services/nativeFeatures';
import {
  createAgendamentoLocal,
  encontrarConflito,
  getAgendamentosLocal,
  getBarbeirosLocal,
  getClientesLocal,
  getServicosLocal,
} from '../../services/offlineStorage';
import { Barbeiro, Cliente, Servico } from '../../types';

export default function NovoAgendamentoScreen() {
  const router = useRouter();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [barbeiros, setBarbeiros] = useState<Barbeiro[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);

  // Campos do formulário
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [barbeiroId, setBarbeiroId] = useState<number | null>(null);
  const [servicoId, setServicoId] = useState<number | null>(null);
  const [dataAgendamento, setDataAgendamento] = useState(hojeLocal());
  const [calendarioAberto, setCalendarioAberto] = useState(false);
  const [horario, setHorario] = useState('10:00');

  useEffect(() => {
    carregarListas();
  }, []);

  const carregarListas = async () => {
    const [cList, bList, sList] = await Promise.all([
      getClientesLocal(),
      getBarbeirosLocal(),
      getServicosLocal(),
    ]);
    setClientes(cList);
    setBarbeiros(bList);
    setServicos(sList);
    if (bList.length > 0) setBarbeiroId(bList[0].id_barbeiro);
    if (sList.length > 0) setServicoId(sList[0].id_servico);
  };

  const selecionarClienteExistente = (c: Cliente) => {
    triggerHaptic('light');
    setNomeCliente(c.nome);
    setCpfCliente(c.cpf);
    setTelefoneCliente(c.telefone);
  };

  const handleSalvar = async () => {
    if (!nomeCliente || !barbeiroId || !servicoId || !dataAgendamento || !horario) {
      Alert.alert('Campos Obrigatórios', 'Preencha o nome do cliente, serviço, barbeiro, data e horário.');
      return;
    }

    if (!horarioValido(horario)) {
      Alert.alert('Formato inválido', 'Use o horário no formato HH:MM.');
      return;
    }

    const servicoSel = servicos.find((s) => s.id_servico === servicoId);
    const duracao = servicoSel?.tempo_duracao || 30;

    // Expediente padrão da barbearia (configuracao: 08:00 às 20:00)
    const ini = horarioParaMinutos(horario);
    if (ini < 8 * 60 || ini + duracao > 20 * 60) {
      await triggerHaptic('error');
      Alert.alert('Fora do expediente', 'A barbearia atende das 08:00 às 20:00. O serviço precisa terminar até 20:00.');
      return;
    }

    // Conflito por sobreposição de intervalos (horário + duração do serviço)
    const agendamentos = await getAgendamentosLocal();
    const conflito = encontrarConflito(agendamentos, {
      id_barbeiro: barbeiroId,
      data_agendamento: dataAgendamento,
      horario,
      duracao,
    });

    if (conflito) {
      await triggerHaptic('error');
      Alert.alert(
        'Choque de Horários',
        `O barbeiro já tem ${conflito.nome_servico} às ${conflito.horario} (${conflito.tempo_duracao ?? 30} min), que se sobrepõe a este horário.`
      );
      return;
    }

    const barbeiroObj = barbeiros.find((b) => b.id_barbeiro === barbeiroId);
    const servicoObj = servicos.find((s) => s.id_servico === servicoId);

    await createAgendamentoLocal({
      id_cliente: 999,
      id_barbeiro: barbeiroId,
      id_servico: servicoId,
      data_agendamento: dataAgendamento,
      horario: horario,
      status: 'Pendente',
      nome_cliente: nomeCliente,
      cpf_cliente: cpfCliente,
      telefone_cliente: telefoneCliente,
      nome_barbeiro: barbeiroObj?.nome || '',
      nome_servico: servicoObj?.nome_servico || '',
      valor: servicoObj?.valor || 0,
      tempo_duracao: servicoObj?.tempo_duracao || 30,
    });

    // Dispara notificação local no smartphone e feedback tátil
    await triggerHaptic('success');
    await scheduleAppointmentNotification(nomeCliente, servicoObj?.nome_servico || '', dataAgendamento, horario);

    Alert.alert('Sucesso!', 'Agendamento salvo com sucesso no BarberPro.', [
      { text: 'OK', onPress: () => router.push('/(tabs)/agendamentos') },
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Novo Agendamento</Text>
          <Text style={styles.headerSubtitle}>Validação em tempo real e prevenção de choques</Text>
        </View>

        {/* Clientes Rápidos Cadastrados */}
        <View style={styles.quickClients}>
          <Text style={styles.labelSection}>PREENCHIMENTO RÁPIDO (CLIENTES CADASTRADOS):</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            {clientes.map((c) => (
              <TouchableOpacity
                key={c.id_cliente}
                style={styles.clientChip}
                onPress={() => selecionarClienteExistente(c)}
              >
                <Ionicons name="person-circle-outline" size={16} color={THEME.colors.primary} />
                <Text style={styles.clientChipText}>{c.nome}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Card Formulário */}
        <View style={styles.card}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>NOME DO CLIENTE *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Carlos Eduardo"
              placeholderTextColor={THEME.colors.textMuted}
              value={nomeCliente}
              onChangeText={setNomeCliente}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>CPF</Text>
              <TextInput
                style={styles.input}
                placeholder="000.000.000-00"
                placeholderTextColor={THEME.colors.textMuted}
                value={cpfCliente}
                onChangeText={setCpfCliente}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>WHATSAPP / TEL</Text>
              <TextInput
                style={styles.input}
                placeholder="(11) 99999-9999"
                placeholderTextColor={THEME.colors.textMuted}
                value={telefoneCliente}
                onChangeText={setTelefoneCliente}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Seleção de Barbeiro */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>BARBEIRO RESPONSÁVEL *</Text>
            <View style={styles.optionsGrid}>
              {barbeiros.map((b) => (
                <TouchableOpacity
                  key={b.id_barbeiro}
                  style={[
                    styles.optionButton,
                    barbeiroId === b.id_barbeiro && styles.optionButtonActive,
                  ]}
                  onPress={() => {
                    triggerHaptic('light');
                    setBarbeiroId(b.id_barbeiro);
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      barbeiroId === b.id_barbeiro && styles.optionTextActive,
                    ]}
                  >
                    {b.nome}
                  </Text>
                  <Text style={styles.optionSub}>{b.especialidade}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Seleção de Serviço */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>SERVIÇO *</Text>
            <View style={styles.optionsGrid}>
              {servicos.map((s) => (
                <TouchableOpacity
                  key={s.id_servico}
                  style={[
                    styles.optionButton,
                    servicoId === s.id_servico && styles.optionButtonActive,
                  ]}
                  onPress={() => {
                    triggerHaptic('light');
                    setServicoId(s.id_servico);
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      servicoId === s.id_servico && styles.optionTextActive,
                    ]}
                  >
                    {s.nome_servico}
                  </Text>
                  <Text style={styles.optionSub}>
                    R$ {s.valor.toFixed(2).replace('.', ',')} ({s.tempo_duracao} min)
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Data e Horário */}
          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>DATA</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={'Selecionar data. ' + formatarDataBR(dataAgendamento)}
                style={[styles.input, styles.dateButton]}
                onPress={() => {
                  Keyboard.dismiss();
                  setCalendarioAberto(true);
                }}
              >
                <Text style={styles.dateText}>{formatarDataBR(dataAgendamento)}</Text>
                <Ionicons name="calendar-outline" size={17} color={THEME.colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>HORÁRIO (HH:MM)</Text>
              <TextInput
                style={styles.input}
                value={horario}
                onChangeText={setHorario}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.btnSubmit} onPress={handleSalvar}>
            <Ionicons name="calendar" size={18} color="#fff" />
            <Text style={styles.btnSubmitText}>SALVAR AGENDAMENTO</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      {calendarioAberto && (
        <CalendarioAgendamento
          data={dataAgendamento}
          onFechar={() => setCalendarioAberto(false)}
          onSelecionar={(data) => {
            setDataAgendamento(data);
            setCalendarioAberto(false);
          }}
        />
      )}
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
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  headerSubtitle: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  quickClients: {
    marginBottom: 16,
  },
  labelSection: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  chipsScroll: {
    flexDirection: 'row',
  },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: THEME.radius.pill,
    marginRight: 8,
  },
  clientChipText: {
    color: THEME.colors.textMain,
    fontSize: 12,
  },
  card: {
    backgroundColor: THEME.colors.bgCardSolid,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.md,
    padding: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  dateText: { color: THEME.colors.textMain, fontSize: 14 },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
    color: THEME.colors.textMain,
    fontSize: 14,
  },
  optionsGrid: {
    gap: 8,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    padding: 10,
  },
  optionButtonActive: {
    borderColor: THEME.colors.primary,
    backgroundColor: 'rgba(230, 57, 70, 0.15)',
  },
  optionText: {
    color: THEME.colors.textMain,
    fontSize: 13,
    fontWeight: '700',
  },
  optionTextActive: {
    color: THEME.colors.primary,
  },
  optionSub: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  btnSubmit: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: THEME.radius.sm,
    marginTop: 10,
  },
  btnSubmitText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 1,
  },
});
