import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { THEME } from '../../constants/theme';
import { triggerHaptic } from '../../services/nativeFeatures';
import { getAgendamentosLocal, updateStatusAgendamentoLocal } from '../../services/offlineStorage';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [focused, setFocused] = useState(false);
  const [codigo, setCodigo] = useState('');
  const { width: telaW, height: telaH } = useWindowDimensions();
  const [camKey, setCamKey] = useState(0);
  const [caixa, setCaixa] = useState({ w: 0, h: 0 }); // área visível real da tela
  const ALVO = 240;
  const remontou = useRef(false);

  // Remonta a câmera uma única vez depois que ela fica pronta (contorna preview parcial no Android)
  const aoCameraPronta = () => {
    if (remontou.current) return;
    remontou.current = true;
    setTimeout(() => setCamKey((k) => k + 1), 500);
  };

  // Monta a câmera só quando a aba está em foco (evita preview preto ao voltar para a aba)
  useFocusEffect(
    useCallback(() => {
      remontou.current = false;
      setScanned(false);
      // Pequeno atraso evita o preview preto da câmera no Android logo após trocar de aba
      const t = setTimeout(() => setFocused(true), 300);
      return () => {
        clearTimeout(t);
        setFocused(false);
      };
    }, [])
  );

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned || processing) return;

    setScanned(true);
    setProcessing(true);
    await triggerHaptic('success');

    try {
      // Suporta múltiplos formatos de QR Code
      const rawText = (data || '').trim();
      let idAgendamento: number | null = null;

      // 1. Número direto: "2"
      if (/^\d+$/.test(rawText)) {
        idAgendamento = parseInt(rawText, 10);
      } 
      // 2. Tag BarberPro: "BARBERPRO:AGENDAMENTO:2"
      else if (rawText.includes('BARBERPRO')) {
        const match = rawText.match(/\d+/);
        if (match) idAgendamento = parseInt(match[0], 10);
      }
      // 3. URL do sistema: "/agendamentos/form.php?id=2"
      else if (rawText.includes('id=')) {
        const match = rawText.match(/id=(\d+)/);
        if (match) idAgendamento = parseInt(match[1], 10);
      }

      const lista = await getAgendamentosLocal();

      // Se encontrou um ID numérico reconhecido
      if (idAgendamento) {
        const ag = lista.find((a) => a.id_agendamento === idAgendamento);
        if (ag) {
          await updateStatusAgendamentoLocal(idAgendamento, 'Confirmado');
          await triggerHaptic('success');
          Alert.alert(
            '✅ Check-in Confirmado!',
            `Cliente: ${ag.nome_cliente}\nServiço: ${ag.nome_servico}\nHorário: ${ag.horario}\nStatus: Confirmado.`
          );
          return;
        }
      }

      // Se não for um ID específico, busca por nome de cliente contido no QR
      const agPorNome = lista.find(
        (a) => rawText.toLowerCase().includes(a.nome_cliente.toLowerCase())
      );

      if (agPorNome) {
        await updateStatusAgendamentoLocal(agPorNome.id_agendamento, 'Confirmado');
        await triggerHaptic('success');
        Alert.alert(
          '✅ Check-in Confirmado!',
          `Cliente: ${agPorNome.nome_cliente}\nServiço: ${agPorNome.nome_servico}\nHorário: ${agPorNome.horario}\nStatus: Confirmado.`
        );
        return;
      }

      // Caso o QR lido seja qualquer outro texto
      Alert.alert(
        'QR Code Detectado',
        `Conteúdo lido: "${rawText}"\nNenhum agendamento pendente correspondente foi encontrado na fila local.`
      );
    } catch (err) {
      Alert.alert('Erro', 'Falha ao processar check-in do agendamento.');
    } finally {
      setProcessing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator color={THEME.colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Ionicons name="camera-outline" size={64} color={THEME.colors.primary} />
        <Text style={styles.permissionTitle}>Acesso à Câmera Necessário</Text>
        <Text style={styles.permissionDesc}>
          Para ler o QR Code de check-in dos clientes quando chegarem à barbearia, conceda permissão de câmera.
        </Text>
        <TouchableOpacity style={styles.btnPerm} onPress={requestPermission}>
          <Text style={styles.btnPermText}>Permitir Câmera</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const topo = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

  return (
    <View
      style={styles.container}
      onLayout={(e) => setCaixa({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {/* Câmera em tela cheia (não depende de medir a área) */}
      {focused && (
        <CameraView
          key={camKey}
          style={{ position: 'absolute', top: 0, left: 0, width: telaW, height: telaH }}
          facing="back"
          onCameraReady={aoCameraPronta}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        />
      )}

      {/* Quadrado de mira no meio da tela */}
      {caixa.w > 0 && (
        <View
          pointerEvents="none"
          style={[
            styles.scanTarget,
            {
              position: 'absolute',
              width: ALVO,
              height: ALVO,
              left: (caixa.w - ALVO) / 2,
              top: (caixa.h - ALVO) / 2,
            },
          ]}
        />
      )}

      <View style={[styles.header, { paddingTop: 16 + topo }]}>
        <Text style={styles.headerTitle}>Check-in via QR Code</Text>
        <Text style={styles.headerDesc}>Aponte a câmera para o QR Code do cliente.</Text>
      </View>

      <View style={styles.footer}>
        {scanned && (
          <TouchableOpacity
            style={styles.btnScanAgain}
            onPress={() => {
              triggerHaptic('light');
              setScanned(false);
            }}
          >
            <Ionicons name="scan-outline" size={20} color="#fff" />
            <Text style={styles.btnScanAgainText}>Escanear Próximo Cliente</Text>
          </TouchableOpacity>
        )}
        <View style={styles.manualRow}>
          <TextInput
            style={styles.manualInput}
            placeholder="Ou digite o nº do agendamento"
            placeholderTextColor={THEME.colors.textMuted}
            keyboardType="number-pad"
            value={codigo}
            onChangeText={setCodigo}
          />
          <TouchableOpacity
            style={styles.manualBtn}
            onPress={() => {
              if (codigo.trim()) {
                setScanned(false);
                handleBarCodeScanned({ data: codigo.trim() });
                setCodigo('');
              }
            }}
          >
            <Text style={styles.btnScanAgainText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.bgBase,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.colors.bgBase,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: THEME.colors.bgBase,
    gap: 16,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.textMain,
    textAlign: 'center',
  },
  permissionDesc: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  btnPerm: {
    backgroundColor: THEME.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: THEME.radius.sm,
    marginTop: 8,
  },
  btnPermText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: 'rgba(20,20,22,0.85)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.textMain,
  },
  headerDesc: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanTarget: {
    width: 240,
    height: 240,
    borderColor: THEME.colors.primary,
    borderWidth: 2,
    borderRadius: THEME.radius.md,
    backgroundColor: 'transparent',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    gap: 10,
    backgroundColor: 'rgba(20,20,22,0.85)',
  },
  manualRow: { flexDirection: 'row', gap: 8 },
  manualInput: {
    flex: 1,
    color: THEME.colors.textMain,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  manualBtn: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius.sm,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  btnScanAgain: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: THEME.radius.sm,
    gap: 8,
  },
  btnScanAgainText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
