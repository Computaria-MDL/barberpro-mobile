import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { parseDataHora } from './dateUtils';

// 1. HAPTICS: Vibração tátil em ações críticas
export const triggerHaptic = async (type: 'success' | 'warning' | 'error' | 'light' = 'light') => {
  try {
    switch (type) {
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'light':
      default:
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
    }
  } catch (err) {
    // Silencia se não suportado (ex: simulador)
  }
};

// 2. BIOMETRIA: Autenticação via Face ID ou Fingerprint
export const authenticateBiometric = async (): Promise<boolean> => {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Autentique-se no BarberPro',
      cancelLabel: 'Cancelar',
      disableDeviceFallback: false,
    });

    return result.success;
  } catch (err) {
    return false;
  }
};

// 3. GEOLOCALIZAÇÃO: Distância até a barbearia
const BARBEARIA_COORDS = {
  latitude: -23.55052,
  longitude: -46.633308,
};

export const getDistanceToBarberShop = async (): Promise<{ distanceKm: number | null; address: string }> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { distanceKm: null, address: 'Permissão de localização negada' };
    }

    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = location.coords;

    // Cálculo Haversine
    const toRad = (value: number) => (value * Math.PI) / 180;
    const R = 6371; // Raio da Terra em KM
    const dLat = toRad(BARBEARIA_COORDS.latitude - latitude);
    const dLon = toRad(BARBEARIA_COORDS.longitude - longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(latitude)) * Math.cos(toRad(BARBEARIA_COORDS.latitude)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = Math.round(R * c * 10) / 10;

    return {
      distanceKm,
      address: 'Rua das Barbearias, 123 - Centro',
    };
  } catch (err) {
    return { distanceKm: null, address: 'Rua das Barbearias, 123 - Centro' };
  }
};

// 4. NOTIFICAÇÕES: confirmação imediata + lembrete agendado 30 min antes do corte
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const garantirPermissaoNotificacao = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('agenda', {
      name: 'Agenda',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.status === 'granted') return true;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.status === 'granted';
};

export const scheduleAppointmentNotification = async (
  clientName: string,
  serviceName: string,
  data: string,
  horario: string
) => {
  try {
    if (!(await garantirPermissaoNotificacao())) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '✂️ BarberPro - Agendamento registrado',
        body: `${clientName}: ${serviceName} às ${horario}.`,
      },
      trigger: null,
    });

    const lembrete = new Date(parseDataHora(data, horario).getTime() - 30 * 60 * 1000);
    if (lembrete.getTime() > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Corte em 30 minutos',
          body: `${clientName}: ${serviceName} às ${horario}.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: lembrete,
          channelId: 'agenda',
        },
      });
    }
  } catch {
    // Sem suporte (ex.: emulador) — o app segue funcionando
  }
};
