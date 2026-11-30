import AsyncStorage from '@react-native-async-storage/async-storage';
import { Agendamento, Barbeiro, Cliente, Servico, Usuario } from '../types';
import { hojeLocal, horarioParaMinutos } from './dateUtils';

const KEYS = {
  CLIENTES: '@barberpro:clientes',
  BARBEIROS: '@barberpro:barbeiros',
  SERVICOS: '@barberpro:servicos',
  AGENDAMENTOS: '@barberpro:agendamentos',
  USUARIO: '@barberpro:usuario_logado',
  ULTIMO_USUARIO: '@barberpro:ultimo_usuario',
  SYNC_QUEUE: '@barberpro:sync_queue',
};

// Dados semente idênticos aos do SQL/db.php original
const SEED_BARBEIROS: Barbeiro[] = [
  { id_barbeiro: 1, nome: 'Carlos Mendes', especialidade: 'Degradê e Barba' },
  { id_barbeiro: 2, nome: 'Rafael Lima', especialidade: 'Corte Clássico e Navalha' },
  { id_barbeiro: 3, nome: 'Diego Santos', especialidade: 'Pigmentação e Desenhos' },
];

const SEED_SERVICOS: Servico[] = [
  { id_servico: 1, nome_servico: 'Corte Simples', valor: 35.0, tempo_duracao: 30 },
  { id_servico: 2, nome_servico: 'Corte + Barba', valor: 55.0, tempo_duracao: 50 },
  { id_servico: 3, nome_servico: 'Barba Completa', valor: 30.0, tempo_duracao: 30 },
  { id_servico: 4, nome_servico: 'Corte Degradê', valor: 45.0, tempo_duracao: 40 },
  { id_servico: 5, nome_servico: 'Hidratação Capilar', valor: 40.0, tempo_duracao: 35 },
];

const SEED_CLIENTES: Cliente[] = [
  { id_cliente: 1, nome: 'João Silva', cpf: '12345678901', telefone: '(11) 99999-0001' },
  { id_cliente: 2, nome: 'Pedro Almeida', cpf: '98765432100', telefone: '(11) 98888-0002' },
  { id_cliente: 3, nome: 'Lucas Ferreira', cpf: '55544433322', telefone: '(11) 97777-0003' },
];

const getTodayString = (offsetDays = 0) => hojeLocal(offsetDays);

const SEED_AGENDAMENTOS: Agendamento[] = [
  {
    id_agendamento: 1,
    id_cliente: 1,
    id_barbeiro: 1,
    id_servico: 2,
    data_agendamento: getTodayString(),
    horario: '09:00',
    status: 'Confirmado',
    nome_cliente: 'João Silva',
    cpf_cliente: '12345678901',
    telefone_cliente: '(11) 99999-0001',
    nome_barbeiro: 'Carlos Mendes',
    nome_servico: 'Corte + Barba',
    valor: 55.0,
    tempo_duracao: 50,
  },
  {
    id_agendamento: 2,
    id_cliente: 2,
    id_barbeiro: 2,
    id_servico: 1,
    data_agendamento: getTodayString(),
    horario: '10:00',
    status: 'Pendente',
    nome_cliente: 'Pedro Almeida',
    cpf_cliente: '98765432100',
    telefone_cliente: '(11) 98888-0002',
    nome_barbeiro: 'Rafael Lima',
    nome_servico: 'Corte Simples',
    valor: 35.0,
    tempo_duracao: 30,
  },
  {
    id_agendamento: 3,
    id_cliente: 3,
    id_barbeiro: 3,
    id_servico: 3,
    data_agendamento: getTodayString(),
    horario: '11:00',
    status: 'Pendente',
    nome_cliente: 'Lucas Ferreira',
    cpf_cliente: '55544433322',
    telefone_cliente: '(11) 97777-0003',
    nome_barbeiro: 'Diego Santos',
    nome_servico: 'Barba Completa',
    valor: 30.0,
    tempo_duracao: 30,
  },
  {
    id_agendamento: 4,
    id_cliente: 1,
    id_barbeiro: 1,
    id_servico: 4,
    data_agendamento: getTodayString(),
    horario: '14:00',
    status: 'Pendente',
    nome_cliente: 'João Silva',
    cpf_cliente: '12345678901',
    telefone_cliente: '(11) 99999-0001',
    nome_barbeiro: 'Carlos Mendes',
    nome_servico: 'Corte Degradê',
    valor: 45.0,
    tempo_duracao: 40,
  },
  {
    id_agendamento: 5,
    id_cliente: 2,
    id_barbeiro: 2,
    id_servico: 5,
    data_agendamento: getTodayString(1),
    horario: '09:30',
    status: 'Pendente',
    nome_cliente: 'Pedro Almeida',
    cpf_cliente: '98765432100',
    telefone_cliente: '(11) 98888-0002',
    nome_barbeiro: 'Rafael Lima',
    nome_servico: 'Hidratação Capilar',
    valor: 40.0,
    tempo_duracao: 35,
  },
];

export const initStorage = async () => {
  const ag = await AsyncStorage.getItem(KEYS.AGENDAMENTOS);
  if (!ag) {
    await AsyncStorage.setItem(KEYS.AGENDAMENTOS, JSON.stringify(SEED_AGENDAMENTOS));
    await AsyncStorage.setItem(KEYS.BARBEIROS, JSON.stringify(SEED_BARBEIROS));
    await AsyncStorage.setItem(KEYS.SERVICOS, JSON.stringify(SEED_SERVICOS));
    await AsyncStorage.setItem(KEYS.CLIENTES, JSON.stringify(SEED_CLIENTES));
  }
};

export const getAgendamentosLocal = async (): Promise<Agendamento[]> => {
  await initStorage();
  const raw = await AsyncStorage.getItem(KEYS.AGENDAMENTOS);
  return raw ? JSON.parse(raw) : [];
};

export const updateStatusAgendamentoLocal = async (id: number, status: 'Confirmado' | 'Cancelado'): Promise<boolean> => {
  const list = await getAgendamentosLocal();
  const updated = list.map((item) => (item.id_agendamento === id ? { ...item, status } : item));
  await AsyncStorage.setItem(KEYS.AGENDAMENTOS, JSON.stringify(updated));
  return true;
};

export const createAgendamentoLocal = async (
  novo: Omit<Agendamento, 'id_agendamento'>
): Promise<Agendamento> => {
  const list = await getAgendamentosLocal();
  const id_agendamento = list.length > 0 ? Math.max(...list.map((a) => a.id_agendamento)) + 1 : 1;
  const agendamentoCompleto: Agendamento = {
    ...novo,
    id_agendamento,
  };
  list.unshift(agendamentoCompleto);
  await AsyncStorage.setItem(KEYS.AGENDAMENTOS, JSON.stringify(list));
  return agendamentoCompleto;
};

export const getBarbeirosLocal = async (): Promise<Barbeiro[]> => {
  await initStorage();
  const raw = await AsyncStorage.getItem(KEYS.BARBEIROS);
  return raw ? JSON.parse(raw) : [];
};

export const getServicosLocal = async (): Promise<Servico[]> => {
  await initStorage();
  const raw = await AsyncStorage.getItem(KEYS.SERVICOS);
  return raw ? JSON.parse(raw) : [];
};

export const getClientesLocal = async (): Promise<Cliente[]> => {
  await initStorage();
  const raw = await AsyncStorage.getItem(KEYS.CLIENTES);
  return raw ? JSON.parse(raw) : [];
};

export const saveAuthSession = async (user: Usuario) => {
  await AsyncStorage.setItem(KEYS.USUARIO, JSON.stringify(user));
};

export const getAuthSession = async (): Promise<Usuario | null> => {
  const raw = await AsyncStorage.getItem(KEYS.USUARIO);
  return raw ? JSON.parse(raw) : null;
};

export const clearAuthSession = async () => {
  await AsyncStorage.removeItem(KEYS.USUARIO);
};

export const getAgendamentoByIdLocal = async (id: number): Promise<Agendamento | null> => {
  const list = await getAgendamentosLocal();
  return list.find((a) => a.id_agendamento === id) ?? null;
};

// Último usuário que entrou com senha: usado pela biometria para reabrir a sessão
export const saveLastUser = async (user: Usuario) => {
  await AsyncStorage.setItem(KEYS.ULTIMO_USUARIO, JSON.stringify(user));
};

export const getLastUser = async (): Promise<Usuario | null> => {
  const raw = await AsyncStorage.getItem(KEYS.ULTIMO_USUARIO);
  return raw ? JSON.parse(raw) : null;
};

// Conflito por SOBREPOSIÇÃO de intervalos (início + duração) do mesmo barbeiro no mesmo dia
export const encontrarConflito = (
  lista: Agendamento[],
  novo: { id_barbeiro: number; data_agendamento: string; horario: string; duracao: number }
): Agendamento | undefined => {
  const ini = horarioParaMinutos(novo.horario);
  const fim = ini + novo.duracao;
  return lista.find((a) => {
    if (a.id_barbeiro !== novo.id_barbeiro || a.data_agendamento !== novo.data_agendamento) return false;
    if (a.status === 'Cancelado') return false;
    const aIni = horarioParaMinutos(a.horario);
    const aFim = aIni + (a.tempo_duracao || 30);
    return ini < aFim && aIni < fim;
  });
};
