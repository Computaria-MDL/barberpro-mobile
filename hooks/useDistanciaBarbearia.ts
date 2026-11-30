import { useCallback, useEffect, useRef, useState } from 'react';
import { getDistanceToBarberShop } from '../services/nativeFeatures';

type Info = { distanceKm: number | null; address: string };

// Custom Hook: GPS + distância até a barbearia, com cleanup para não setar estado após desmontar.
export function useDistanciaBarbearia() {
  const [info, setInfo] = useState<Info>({ distanceKm: null, address: 'Calculando localização...' });
  const [loading, setLoading] = useState(true);
  const montado = useRef(true);

  const recarregar = useCallback(async () => {
    setLoading(true);
    const r = await getDistanceToBarberShop();
    if (montado.current) {
      setInfo(r);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    recarregar();
    return () => {
      montado.current = false;
    };
  }, [recarregar]);

  return { info, loading, recarregar };
}
