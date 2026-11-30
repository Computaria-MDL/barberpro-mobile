import { Ionicons } from '@expo/vector-icons';
import React, { useRef } from 'react';
import { Animated, PanResponder, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { THEME } from '../constants/theme';
import { triggerHaptic } from '../services/nativeFeatures';

const LIMIAR = 90;

type Props = {
  enabled?: boolean;
  onSwipeRight?: () => void; // arrastar → confirmar
  onSwipeLeft?: () => void; // arrastar ← cancelar
  onPress?: () => void;
  children: React.ReactNode;
};

// Gesto de arrastar (PanResponder nativo do RN, sem dependências extras).
export default function SwipeableCard({ enabled = true, onSwipeRight, onSwipeLeft, onPress, children }: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const ref = useRef({ enabled, onSwipeRight, onSwipeLeft });
  ref.current = { enabled, onSwipeRight, onSwipeLeft };

  const voltar = () => Animated.spring(translateX, { toValue: 0, useNativeDriver: false }).start();

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        ref.current.enabled && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: Animated.event([null, { dx: translateX }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > LIMIAR) {
          triggerHaptic('success');
          ref.current.onSwipeRight?.();
        } else if (g.dx < -LIMIAR) {
          triggerHaptic('warning');
          ref.current.onSwipeLeft?.();
        }
        voltar();
      },
      onPanResponderTerminate: voltar,
    })
  ).current;

  const opacidadeConfirmar = translateX.interpolate({ inputRange: [0, LIMIAR], outputRange: [0, 1], extrapolate: 'clamp' });
  const opacidadeCancelar = translateX.interpolate({ inputRange: [-LIMIAR, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View>
      {enabled && (
        <>
          <Animated.View style={[styles.bg, styles.bgConfirm, { opacity: opacidadeConfirmar }]}>
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={styles.bgText}>Confirmar</Text>
          </Animated.View>
          <Animated.View style={[styles.bg, styles.bgCancel, { opacity: opacidadeCancelar }]}>
            <Text style={styles.bgText}>Cancelar</Text>
            <Ionicons name="close-circle" size={22} color="#fff" />
          </Animated.View>
        </>
      )}
      <Animated.View style={{ transform: [{ translateX }] }} {...pan.panHandlers}>
        <TouchableOpacity activeOpacity={0.92} onPress={onPress}>
          {children}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: THEME.radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  bgConfirm: { backgroundColor: THEME.colors.success, justifyContent: 'flex-start' },
  bgCancel: { backgroundColor: THEME.colors.danger, justifyContent: 'flex-end' },
  bgText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
