import type { StatusProjeto } from './types';

/** Central query-key factory so invalidations stay consistent. */
export const keys = {
  projetos: (status?: StatusProjeto) => ['projetos', status ?? 'all'] as const,
  projetosRoot: ['projetos'] as const,
  projeto: (id: number) => ['projeto', id] as const,
  board: (projetoId: number) => ['board', projetoId] as const,
  metricas: (projetoId: number) => ['metricas', projetoId] as const,
  etapas: (projetoId: number) => ['etapas', projetoId] as const,
  modulos: (projetoId: number) => ['modulos', projetoId] as const,
  tarefa: (id: number) => ['tarefa', id] as const,
  usuarios: ['usuarios'] as const,
};
