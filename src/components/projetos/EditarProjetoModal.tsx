import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Field } from '../ui/Field';
import { useToast } from '../ui/Toast';
import { useAtualizarProjeto } from '../../api/projetos';
import { mensagemErro } from '../../lib/problem';
import type { ProjetoRequest, ProjetoResponse } from '../../api/types';

const schema = z.object({
  nome: z.string().min(1, 'Informe o nome').max(150),
  descricao: z.string().max(2000).optional(),
});

type FormValues = z.input<typeof schema>;

export interface EditarProjetoModalProps {
  open: boolean;
  onClose: () => void;
  projeto: ProjetoResponse;
}

/**
 * Edits a project's name and description only. Slug, color, status, owner and
 * dates ride along unchanged — the PUT contract wants the whole ProjetoRequest,
 * so we merge the edited fields back onto the existing project.
 */
export function EditarProjetoModal({ open, onClose, projeto }: EditarProjetoModalProps) {
  const { toast } = useToast();
  const atualizar = useAtualizarProjeto(projeto.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nome: projeto.nome, descricao: projeto.descricao ?? '' },
  });

  // Re-seed the form whenever the modal opens or the target project changes.
  useEffect(() => {
    if (open) reset({ nome: projeto.nome, descricao: projeto.descricao ?? '' });
  }, [open, projeto.id, projeto.nome, projeto.descricao, reset]);

  const onSubmit = handleSubmit((values) => {
    const body: ProjetoRequest = {
      nome: values.nome.trim(),
      slug: projeto.slug,
      cor: projeto.cor,
      status: projeto.status,
      ownerId: projeto.ownerId,
      dataInicio: projeto.dataInicio,
      dataFim: projeto.dataFim,
      descricao: values.descricao?.trim() ? values.descricao.trim() : undefined,
    };
    atualizar.mutate(body, {
      onSuccess: (atualizado) => {
        toast({ title: 'Projeto atualizado', message: atualizado.slug, variant: 'success' });
        onClose();
      },
      onError: (error) =>
        toast({ title: 'Não foi possível salvar', message: mensagemErro(error), variant: 'error' }),
    });
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar projeto"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={atualizar.isPending || !isDirty}>
            Salvar alterações
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid gap-3">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-11 text-muted">{projeto.slug}</span>
          <span className="text-11 text-muted">· slug não pode ser alterado</span>
        </div>

        <Field label="Nome" error={errors.nome?.message}>
          <Input placeholder="Isto É Pousada" {...register('nome')} invalid={!!errors.nome} autoFocus />
        </Field>

        <Field label="Descrição" error={errors.descricao?.message}>
          <Textarea placeholder="Opcional" rows={4} {...register('descricao')} invalid={!!errors.descricao} />
        </Field>
      </form>
    </Modal>
  );
}
