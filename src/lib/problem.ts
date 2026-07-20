import { ApiError } from '../api/client';

/** Extracts a human message from any thrown value, preferring ProblemDetail.detail. */
export function mensagemErro(error: unknown): string {
  if (error instanceof ApiError) {
    return error.problem.detail ?? error.problem.title ?? 'Erro inesperado';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Erro inesperado';
}
