import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { triggerHaptic } from '../services/nativeFeatures';
import { getAgendamentosLocal, updateStatusAgendamentoLocal } from '../services/offlineStorage';
import { Agendamento } from '../types';

// Custom Hook: centraliza carga, filtro por perfil (Admin x Barbeiro), refresh e mudança de status.
export function useAgendamentos() {
  const { user } = useAuth();
  const [todos, setTodos] = useState<Agendamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      setTodos(await getAgendamentosLocal());
    } catch {
      setErro('Não foi possível carregar os agendamentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Recarrega sempre que a aba ganha foco
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const atualizar = useCallback(async () => {
    setRefreshing(true);
    await carregar();
    setRefreshing(false);
  }, [carregar]);

  const alterarStatus = useCallback(
    async (id: number, status: 'Confirmado' | 'Cancelado') => {
      await triggerHaptic(status === 'Confirmado' ? 'success' : 'warning');
      await updateStatusAgendamentoLocal(id, status);
      await carregar();
    },
    [carregar]
  );

  const agendamentos = useMemo(
    () =>
      user?.nivel === 'Barbeiro' && user.id_barbeiro
        ? todos.filter((a) => a.id_barbeiro === user.id_barbeiro)
        : todos,
    [todos, user]
  );

  return { agendamentos, loading, refreshing, erro, atualizar, alterarStatus };
}
