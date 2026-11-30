import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants/theme';
import { dateToString, formatarDataBR, parseDataHora } from '../services/dateUtils';

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const diasDaSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type Props = {
  data: string;
  onFechar: () => void;
  onSelecionar: (data: string) => void;
};

export function CalendarioAgendamento({ data, onFechar, onSelecionar }: Props) {
  const [mes, setMes] = useState(() => parseDataHora(data, '12:00'));
  const ano = mes.getFullYear();
  const indiceMes = mes.getMonth();
  const inicio = new Date(ano, indiceMes, 1).getDay();
  const totalDias = new Date(ano, indiceMes + 1, 0).getDate();
  const totalCelulas = Math.ceil((inicio + totalDias) / 7) * 7;

  return (
    <Modal transparent animationType="fade" onRequestClose={onFechar}>
      <View style={styles.fundo}>
        <View style={styles.cartao} accessibilityViewIsModal>
          <Text style={styles.titulo}>Escolha a data</Text>
          <View style={styles.cabecalho}>
            <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior"
              style={styles.seta} onPress={() => setMes(new Date(ano, indiceMes - 1, 1))}>
              <Ionicons name="chevron-back" size={22} color={THEME.colors.textMain} />
            </Pressable>
            <Text accessibilityLiveRegion="polite" style={styles.mes}>{meses[indiceMes]} {ano}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês"
              style={styles.seta} onPress={() => setMes(new Date(ano, indiceMes + 1, 1))}>
              <Ionicons name="chevron-forward" size={22} color={THEME.colors.textMain} />
            </Pressable>
          </View>
          <View style={styles.grade}>
            {diasDaSemana.map((dia) => (
              <Text key={dia} style={[styles.celula, styles.semana]}>{dia}</Text>
            ))}
            {Array.from({ length: totalCelulas }, (_, indice) => {
              const dia = indice - inicio + 1;
              if (dia < 1 || dia > totalDias) return <View key={indice} style={styles.celula} />;
              const valor = dateToString(new Date(ano, indiceMes, dia));
              const selecionado = valor === data;
              return (
                <Pressable key={indice} accessibilityRole="button"
                  accessibilityLabel={formatarDataBR(valor)} accessibilityState={{ selected: selecionado }}
                  style={[styles.celula, selecionado && styles.selecionado]} onPress={() => onSelecionar(valor)}>
                  <Text style={[styles.dia, selecionado && styles.diaSelecionado]}>{dia}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable accessibilityRole="button" style={styles.cancelar} onPress={onFechar}>
            <Text style={styles.dia}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16, backgroundColor: '#0009' },
  cartao: { width: '100%', maxWidth: 380, padding: 16, borderRadius: 16, backgroundColor: THEME.colors.bgCardSolid },
  titulo: { color: THEME.colors.textMain, fontWeight: '800', fontSize: 18 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  seta: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  mes: { color: THEME.colors.textMain, fontSize: 16, fontWeight: '700' },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  celula: { width: '14.28%', height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  semana: { textAlign: 'center', textAlignVertical: 'center', lineHeight: 44, color: THEME.colors.textMuted },
  dia: { color: THEME.colors.textMain, fontSize: 15 },
  selecionado: { backgroundColor: THEME.colors.primary },
  diaSelecionado: { color: '#fff', fontWeight: '700' },
  cancelar: { alignSelf: 'flex-end', padding: 12, marginTop: 8 },
});
