export interface Cliente {
  id_cliente: number;
  nome: string;
  cpf: string;
  telefone: string;
}

export interface Barbeiro {
  id_barbeiro: number;
  nome: string;
  especialidade: string;
}

export interface Servico {
  id_servico: number;
  nome_servico: string;
  valor: number;
  tempo_duracao: number; // minutos
}

export type StatusAgendamento = 'Pendente' | 'Confirmado' | 'Cancelado';

export interface Agendamento {
  id_agendamento: number;
  id_cliente: number;
  id_barbeiro: number;
  id_servico: number;
  data_agendamento: string; // YYYY-MM-DD
  horario: string; // HH:MM
  status: StatusAgendamento;
  nome_cliente?: string;
  cpf_cliente?: string;
  telefone_cliente?: string;
  nome_barbeiro?: string;
  nome_servico?: string;
  valor?: number;
  tempo_duracao?: number;
}

export interface Usuario {
  id_usuario: number;
  nome: string;
  email: string;
  nivel: 'Admin' | 'Barbeiro';
  id_barbeiro: number | null;
}

export interface StatsDashboard {
  total: number;
  confirmados: number;
  pendentes: number;
  cancelados: number;
  receita: number;
}
