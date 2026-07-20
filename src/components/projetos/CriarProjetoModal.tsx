import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Field } from '../ui/Field';
import { useToast } from '../ui/Toast';
import { useCriarProjeto } from '../../api/projetos';
import { useUsuarios } from '../../api/usuarios';
import { mensagemErro } from '../../lib/problem';
import type { ProjetoRequest } from '../../api/types';

const schema = z.object({
  nome: z.string().min(1, 'Informe o nome').max(150),
  slug: z
    .string()
    .regex(/^[A-Z][A-Z0-9]{1,59}$/, 'Só letras maiúsculas e dígitos, ex: ISTOEP'),
  descricao: z.string().max(2000).optional(),
  cor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida'),
  status: z.enum(['ATIVO', 'PAUSADO', 'CONCLUIDO', 'ARQUIVADO']),
  ownerId: z.coerce.number().int().positive('Selecione um responsável'),
});

type FormValues = z.input<typeof schema>;

export function CriarProjetoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const { data: usuarios } = useUsuarios();
  const criar = useCriarProjeto();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cor: '#6366F1', status: 'ATIVO' },
  });

  // Single-user app: default the owner to the first user once loaded.
  useEffect(() => {
    const first = usuarios?.[0];
    if (first) setValue('ownerId', first.id);
  }, [usuarios, setValue]);

  const onSubmit = handleSubmit((values) => {
    const body: ProjetoRequest = {
      nome: values.nome,
      slug: values.slug,
      cor: values.cor,
      status: values.status,
      ownerId: Number(values.ownerId),
      descricao: values.descricao?.trim() ? values.descricao.trim() : undefined,
    };
    criar.mutate(body, {
      onSuccess: (projeto) => {
        toast({ title: 'Projeto criado', message: projeto.slug, variant: 'success' });
        reset({ cor: '#6366F1', status: 'ATIVO' });
        onClose();
      },
      onError: (error) => toast({ title: 'Não foi possível criar', message: mensagemErro(error), variant: 'error' }),
    });
  });

  const semUsuarios = usuarios !== undefined && usuarios.length === 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar projeto"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={criar.isPending || semUsuarios}>
            Criar projeto
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid gap-3">
        <Field label="Nome" error={errors.nome?.message}>
          <Input placeholder="Isto É Pousada" {...register('nome')} invalid={!!errors.nome} />
        </Field>

        <Field label="Slug" error={errors.slug?.message}>
          <Input
            placeholder="ISTOEP"
            {...register('slug')}
            invalid={!!errors.slug}
            onChange={(e) => setValue('slug', e.target.value.toUpperCase())}
          />
        </Field>

        <Field label="Descrição" error={errors.descricao?.message}>
          <Input placeholder="Opcional" {...register('descricao')} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Cor" error={errors.cor?.message}>
            <input type="color" className="h-9 w-full rounded border border-hairline bg-panel" {...register('cor')} />
          </Field>
          <Field label="Status" error={errors.status?.message}>
            <Select {...register('status')}>
              <option value="ATIVO">Ativo</option>
              <option value="PAUSADO">Pausado</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="ARQUIVADO">Arquivado</option>
            </Select>
          </Field>
        </div>

        <Field label="Responsável" error={errors.ownerId?.message}>
          <Select {...register('ownerId')} invalid={!!errors.ownerId} disabled={semUsuarios}>
            {usuarios?.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome}
              </option>
            ))}
          </Select>
        </Field>

        {semUsuarios && (
          <p className="text-11 text-warn">Crie um usuário antes de criar um projeto.</p>
        )}
      </form>
    </Modal>
  );
}
