// Utilitários de data/hora no fuso LOCAL do aparelho (evita o bug do toISOString() em UTC)
export type FiltroPeriodo = 'hoje' | 'semana' | 'mes' | 'todos';

const pad = (n: number) => String(n).padStart(2, '0');

export const dateToString = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const hojeLocal = (offsetDays = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return dateToString(d);
};

export const horarioParaMinutos = (horario: string): number => {
  const [h, m] = horario.split(':').map(Number);
  return h * 60 + (m || 0);
};

export const horarioValido = (horario: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);

export const parseDataHora = (data: string, horario: string): Date => {
  const [y, mo, d] = data.split('-').map(Number);
  const [h, mi] = horario.split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi || 0, 0);
};

export const dentroDoPeriodo = (data: string, periodo: FiltroPeriodo): boolean => {
  if (periodo === 'todos') return true;
  if (periodo === 'hoje') return data === hojeLocal();
  const hoje = new Date();
  if (periodo === 'mes') return data.startsWith(`${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}`);
  // semana: domingo a sábado da semana atual
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay());
  const fim = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 6);
  return data >= dateToString(inicio) && data <= dateToString(fim);
};

export const formatarDataBR = (data: string): string => {
  const [y, m, d] = data.split('-');
  return `${d}/${m}/${y}`;
};
