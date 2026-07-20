import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { TarefaFormFields } from './TarefaFormFields';
import { parseNumeroOpcional, tarefaSchema, textoOpcional, type TarefaFormValues } from './tarefaForm';
import { useAtualizarTarefa } from '../../api/tarefas';
import { useModulos } from '../../api/modulos';
import { useUsuarios } from '../../api/usuarios';
import { datetimeLocalParaIso, isoParaDatetimeLocal } from '../../lib/date';
import { mensagemErro } from '../../lib/problem';
import type { TarefaDetailResponse, TarefaUpdateRequest } from '../../api/types';

export interface EditarTarefaModalProps {
  open: boolean;
  onClose: () => void;
  projetoId: number;
  tarefa: TarefaDetailResponse;
}

export function EditarTarefaModal({ open, onClose, projetoId, tarefa }: EditarTarefaModalProps) {
  const { toast } = useToast();
  const modulos = useModulos(projetoId);
  const usuarios = useUsuarios();
  const atualizar = useAtualizarTarefa(projetoId);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TarefaFormValues>({
    resolver: zodResolver(tarefaSchema),
    defaultValues: {
      titulo: tarefa.titulo,
      moduloId: String(tarefa.moduloId),
      prioridade: tarefa.prioridade,
      designadoId: tarefa.designado ? String(tarefa.designado.id) : '',
      inicioPrevisto: isoParaDatetimeLocal(tarefa.inicioPrevisto),
      fimPrevisto: isoParaDatetimeLocal(tarefa.fimPrevisto),
      estimativaHoras: tarefa.estimativaHoras !== undefined ? String(tarefa.estimativaHoras) : '',
      horasGastas: String(tarefa.horasGastas),
      descricao: tarefa.descricao ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    const body: TarefaUpdateRequest = {
      moduloId: Number(values.moduloId),
      titulo: values.titulo,
      descricao: textoOpcional(values.descricao),
      prioridade: values.prioridade,
      designadoId: parseNumeroOpcional(values.designadoId),
      inicioPrevisto: datetimeLocalParaIso(values.inicioPrevisto),
      fimPrevisto: datetimeLocalParaIso(values.fimPrevisto),
      estimativaHoras: parseNumeroOpcional(values.estimativaHoras),
      horasGastas: parseNumeroOpcional(values.horasGastas),
    };
    atualizar.mutate(
      { id: tarefa.id, body },
      {
        onSuccess: () => {
          toast({ title: 'Tarefa atualizada', message: tarefa.codigo, variant: 'success' });
          onClose();
        },
        onError: (error) => toast({ title: 'Não foi possível salvar', message: mensagemErro(error), variant: 'error' }),
      },
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Editar ${tarefa.codigo}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={atualizar.isPending}>
            Salvar
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit}>
        <TarefaFormFields
          register={register}
          errors={errors}
          modulos={modulos.data ?? []}
          usuarios={usuarios.data ?? []}
          showHorasGastas
        />
      </form>
    </Modal>
  );
}
