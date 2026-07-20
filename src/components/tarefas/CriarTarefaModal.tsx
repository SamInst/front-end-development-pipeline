import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { TarefaFormFields } from './TarefaFormFields';
import { parseNumeroOpcional, tarefaSchema, textoOpcional, type TarefaFormValues } from './tarefaForm';
import { useCriarTarefa } from '../../api/tarefas';
import { useModulos } from '../../api/modulos';
import { useUsuarios } from '../../api/usuarios';
import { useUsuarioAtualId } from '../../hooks/useUsuarioAtual';
import { datetimeLocalParaIso } from '../../lib/date';
import { mensagemErro } from '../../lib/problem';
import type { TarefaCreateRequest } from '../../api/types';

export interface CriarTarefaModalProps {
  open: boolean;
  onClose: () => void;
  projetoId: number;
  onCriada?: (tarefaId: number) => void;
}

export function CriarTarefaModal({ open, onClose, projetoId, onCriada }: CriarTarefaModalProps) {
  const { toast } = useToast();
  const modulos = useModulos(projetoId);
  const usuarios = useUsuarios();
  const autorId = useUsuarioAtualId();
  const criar = useCriarTarefa(projetoId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TarefaFormValues>({
    resolver: zodResolver(tarefaSchema),
    defaultValues: { prioridade: 'MEDIA' },
  });

  const semModulos = modulos.data !== undefined && modulos.data.length === 0;

  const onSubmit = handleSubmit((values) => {
    if (autorId === undefined) {
      toast({ title: 'Não foi possível criar', message: 'Nenhum usuário disponível.', variant: 'error' });
      return;
    }
    const body: TarefaCreateRequest = {
      moduloId: Number(values.moduloId),
      titulo: values.titulo,
      descricao: textoOpcional(values.descricao),
      prioridade: values.prioridade,
      autorId,
      designadoId: parseNumeroOpcional(values.designadoId),
      inicioPrevisto: datetimeLocalParaIso(values.inicioPrevisto),
      fimPrevisto: datetimeLocalParaIso(values.fimPrevisto),
      estimativaHoras: parseNumeroOpcional(values.estimativaHoras),
    };
    criar.mutate(body, {
      onSuccess: (tarefa) => {
        toast({ title: 'Tarefa criada', message: tarefa.codigo, variant: 'success' });
        reset({ prioridade: 'MEDIA' });
        onClose();
        onCriada?.(tarefa.id);
      },
      onError: (error) => toast({ title: 'Não foi possível criar', message: mensagemErro(error), variant: 'error' }),
    });
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar tarefa"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={criar.isPending || semModulos || autorId === undefined}>
            Criar tarefa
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
        />
        {semModulos && <p className="mt-3 text-11 text-warn">Crie um módulo antes de criar tarefas.</p>}
      </form>
    </Modal>
  );
}
