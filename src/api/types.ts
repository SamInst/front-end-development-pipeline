// Types hand-written to mirror the backend DTOs.
// NOTE: the API serializes with non_null inclusion, so nullable fields are
// OMITTED from the JSON rather than sent as null — hence they are optional (?).
// Longs arrive as numbers; timestamps/dates as ISO strings.

export type StatusProjeto = 'ATIVO' | 'PAUSADO' | 'CONCLUIDO' | 'ARQUIVADO';
export type PrioridadeTarefa = 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA';

// --- shared projections -----------------------------------------------------

export interface UsuarioResumo {
  id: number;
  nome: string;
  avatarUrl?: string;
}

export interface ProjetoResumo {
  id: number;
  nome: string;
  slug: string;
}

// --- responses --------------------------------------------------------------

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  avatarUrl?: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjetoResponse {
  id: number;
  nome: string;
  slug: string;
  descricao?: string;
  cor: string;
  status: StatusProjeto;
  dataInicio?: string;
  dataFim?: string;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface EtapaResponse {
  id: number;
  projetoId: number;
  nome: string;
  cor: string;
  ordem: number;
  wipLimite?: number;
  isInicial: boolean;
  isFinal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ModuloResponse {
  id: number;
  projetoId: number;
  nome: string;
  descricao?: string;
  cor: string;
  ordem: number;
  arquivado: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EtiquetaResponse {
  id: number;
  projetoId: number;
  nome: string;
  cor: string;
}

export interface ChecklistItemResponse {
  id: number;
  tarefaId: number;
  descricao: string;
  concluido: boolean;
  ordem: number;
  createdAt: string;
}

export interface ComentarioResponse {
  id: number;
  tarefaId: number;
  autor?: UsuarioResumo;
  conteudo: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistProgress {
  concluidos: number;
  total: number;
}

export interface TarefaCardResponse {
  id: number;
  codigo: string;
  titulo: string;
  prioridade: PrioridadeTarefa;
  designado?: UsuarioResumo;
  fimPrevisto?: string;
  bloqueada: boolean;
  etiquetas: EtiquetaResponse[];
  checklist: ChecklistProgress;
}

export interface TarefaDetailResponse {
  id: number;
  moduloId: number;
  etapaId: number;
  codigo: string;
  titulo: string;
  descricao?: string;
  prioridade: PrioridadeTarefa;
  ordem: number;
  autor?: UsuarioResumo;
  designado?: UsuarioResumo;
  inicioPrevisto?: string;
  fimPrevisto?: string;
  estimativaHoras?: number;
  inicioReal?: string;
  fimReal?: string;
  horasGastas: number;
  bloqueada: boolean;
  motivoBloqueio?: string;
  createdAt: string;
  updatedAt: string;
  etiquetas: EtiquetaResponse[];
  checklist: ChecklistItemResponse[];
  comentarios: ComentarioResponse[];
}

export interface BoardModulo {
  id: number;
  nome: string;
  cor: string;
  tarefas: TarefaCardResponse[];
}

export interface BoardEtapa {
  id: number;
  nome: string;
  ordem: number;
  cor: string;
  wipLimite?: number;
  isFinal: boolean;
  totalTarefas: number;
  modulos: BoardModulo[];
}

export interface BoardResponse {
  projeto: ProjetoResumo;
  etapas: BoardEtapa[];
}

export interface CycleTimeEtapa {
  etapaId: number;
  etapaNome: string;
  horasMedia?: number;
}

export interface ThroughputSemana {
  semana: string;
  concluidas: number;
}

export interface AcuraciaEstimativa {
  amostra: number;
  horasEstimadasTotal?: number;
  horasGastasTotal?: number;
  razaoMediaGastoEstimado?: number;
}

export interface MetricasResponse {
  cycleTimePorEtapa: CycleTimeEtapa[];
  leadTimeMedioHoras?: number;
  throughputSemanal: ThroughputSemana[];
  tarefasBloqueadas: number;
  acuracia: AcuraciaEstimativa;
}

// --- requests ---------------------------------------------------------------

export interface UsuarioRequest {
  nome: string;
  email: string;
  avatarUrl?: string;
}

export interface ProjetoRequest {
  nome: string;
  slug: string;
  descricao?: string;
  cor?: string;
  status?: StatusProjeto;
  dataInicio?: string;
  dataFim?: string;
  ownerId: number;
}

export interface EtapaRequest {
  nome: string;
  cor?: string;
  wipLimite?: number;
  isInicial?: boolean;
  isFinal?: boolean;
}

export interface EtapaReorderRequest {
  etapaIds: number[];
}

export interface ModuloRequest {
  nome: string;
  descricao?: string;
  cor?: string;
  // Backend note: PUT /modulos/{id} must accept `arquivado` so the manager can
  // archive/unarchive. ModuloResponse already exposes it; the request DTO/service
  // need to read it too (mirrors the /mover `moduloId` extension).
  arquivado?: boolean;
}

export interface TarefaCreateRequest {
  moduloId: number;
  titulo: string;
  descricao?: string;
  prioridade?: PrioridadeTarefa;
  autorId: number;
  designadoId?: number;
  inicioPrevisto?: string;
  fimPrevisto?: string;
  estimativaHoras?: number;
}

export interface TarefaUpdateRequest {
  moduloId: number;
  titulo: string;
  descricao?: string;
  prioridade: PrioridadeTarefa;
  designadoId?: number;
  inicioPrevisto?: string;
  fimPrevisto?: string;
  estimativaHoras?: number;
  horasGastas?: number;
}

export interface MoverTarefaRequest {
  etapaId: number;
  ordem: number;
  usuarioId: number;
  // Cross-module drops need this. The backend /mover does not accept it yet —
  // it will be added to the request DTO + service in Step 5 (drag and drop).
  moduloId?: number;
}

export interface BloqueioRequest {
  bloqueada: boolean;
  motivo?: string;
}

export interface TarefaReorderRequest {
  tarefaIds: number[];
}

export interface ComentarioRequest {
  autorId: number;
  conteudo: string;
}

export interface ChecklistItemRequest {
  descricao: string;
}

export interface ChecklistToggleRequest {
  concluido: boolean;
}

// --- error shape ------------------------------------------------------------

export interface ProblemDetailError {
  campo: string;
  mensagem: string;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: ProblemDetailError[];
}
