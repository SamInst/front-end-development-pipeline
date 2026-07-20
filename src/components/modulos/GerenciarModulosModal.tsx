import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Field } from '../ui/Field';
import { Menu } from '../ui/Menu';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { Skeleton } from '../feedback/Skeleton';
import { ErrorState } from '../feedback/ErrorState';
import { EmptyState } from '../feedback/EmptyState';
import {
  useModulos,
  useCriarModulo,
  useAtualizarModulo,
  useExcluirModulo,
} from '../../api/modulos';
import type { ModuloRequest, ModuloResponse } from '../../api/types';
import { hexToRgba } from '../../lib/color';
import { mensagemErro } from '../../lib/problem';

const schema = z.object({
  nome: z.string().min(1, 'Informe o nome').max(150),
  descricao: z.string().max(2000).optional(),
  cor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida'),
});
type FormValues = z.infer<typeof schema>;

function toBody(values: FormValues, arquivado?: boolean): ModuloRequest {
  return {
    nome: values.nome.trim(),
    cor: values.cor,
    descricao: values.descricao?.trim() ? values.descricao.trim() : undefined,
    arquivado,
  };
}

export function GerenciarModulosModal({
  open,
  onClose,
  projetoId,
}: {
  open: boolean;
  onClose: () => void;
  projetoId: number;
}) {
  const modulos = useModulos(projetoId);

  return (
    <Modal open={open} onClose={onClose} title="Gerenciar módulos">
      <div className="grid gap-4">
        <section>
          {modulos.isPending ? (
            <div className="grid gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-11" />
              ))}
            </div>
          ) : modulos.isError ? (
            <ErrorState message={mensagemErro(modulos.error)} onRetry={() => modulos.refetch()} />
          ) : modulos.data.length === 0 ? (
            <EmptyState title="Nenhum módulo ainda" description="Adicione o primeiro abaixo." />
          ) : (
            <ul className="divide-y divide-hairline rounded border border-hairline">
              {modulos.data.map((m) => (
                <ModuloRow key={m.id} modulo={m} projetoId={projetoId} />
              ))}
            </ul>
          )}
        </section>

        <section className="border-t border-hairline pt-4">
          <h3 className="mb-2 text-12 font-medium text-steel">Novo módulo</h3>
          <NovoModuloForm projetoId={projetoId} />
        </section>
      </div>
    </Modal>
  );
}

function NovoModuloForm({ projetoId }: { projetoId: number }) {
  const { toast } = useToast();
  const criar = useCriarModulo(projetoId);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { cor: '#6366F1' } });

  const onSubmit = handleSubmit((values) => {
    criar.mutate(toBody(values), {
      onSuccess: (m) => {
        toast({ title: 'Módulo criado', message: m.nome, variant: 'success' });
        reset({ cor: '#6366F1', nome: '', descricao: '' });
      },
      onError: (error) =>
        toast({ title: 'Não foi possível criar', message: mensagemErro(error), variant: 'error' }),
    });
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid grid-cols-[1fr_4.5rem] gap-3">
        <Field label="Nome" error={errors.nome?.message}>
          <Input placeholder="Autenticação" {...register('nome')} invalid={!!errors.nome} />
        </Field>
        <Field label="Cor" error={errors.cor?.message}>
          <input type="color" className="h-9 w-full rounded border border-hairline bg-panel" {...register('cor')} />
        </Field>
      </div>
      <Field label="Descrição" error={errors.descricao?.message}>
        <Input placeholder="Opcional" {...register('descricao')} />
      </Field>
      <div className="flex justify-end">
        <Button size="sm" onClick={onSubmit} disabled={criar.isPending}>
          Adicionar módulo
        </Button>
      </div>
    </form>
  );
}

function ModuloRow({ modulo, projetoId }: { modulo: ModuloResponse; projetoId: number }) {
  const [editando, setEditando] = useState(false);
  const [confirmandoExcluir, setConfirmandoExcluir] = useState(false);
  const { toast } = useToast();
  const atualizar = useAtualizarModulo(projetoId);
  const excluir = useExcluirModulo(projetoId);

  if (editando) {
    return (
      <li className="p-2.5">
        <EditarModuloForm
          modulo={modulo}
          projetoId={projetoId}
          onDone={() => setEditando(false)}
          onCancel={() => setEditando(false)}
        />
      </li>
    );
  }

  const alternarArquivo = () => {
    atualizar.mutate(
      {
        id: modulo.id,
        body: { nome: modulo.nome, cor: modulo.cor, descricao: modulo.descricao, arquivado: !modulo.arquivado },
      },
      {
        onSuccess: () =>
          toast({
            title: modulo.arquivado ? 'Módulo reativado' : 'Módulo arquivado',
            message: modulo.nome,
            variant: 'success',
          }),
        onError: (error) =>
          toast({ title: 'Não foi possível atualizar', message: mensagemErro(error), variant: 'error' }),
      },
    );
  };

  const confirmarExcluir = () => {
    excluir.mutate(modulo.id, {
      onSuccess: () => toast({ title: 'Módulo excluído', message: modulo.nome, variant: 'success' }),
      onError: (error) =>
        toast({ title: 'Não foi possível excluir', message: mensagemErro(error), variant: 'error' }),
    });
  };

  return (
    <li className="flex items-center gap-2.5 p-2.5" style={{ backgroundColor: hexToRgba(modulo.cor, 0.04) }}>
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: modulo.cor }} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`truncate text-13 ${modulo.arquivado ? 'text-steel line-through' : 'text-ink'}`}>
            {modulo.nome}
          </span>
          {modulo.arquivado && <Badge variant="neutral">Arquivado</Badge>}
        </div>
        {modulo.descricao && <p className="truncate text-11 text-steel">{modulo.descricao}</p>}
      </div>

      {confirmandoExcluir ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-11 text-steel">Excluir?</span>
          <Button size="sm" variant="danger" onClick={confirmarExcluir} disabled={excluir.isPending}>
            Confirmar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmandoExcluir(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <Menu
          label={`Ações do módulo ${modulo.nome}`}
          trigger={<span className="px-1 text-15 leading-none">⋯</span>}
          actions={[
            { label: 'Editar', onSelect: () => setEditando(true) },
            { label: modulo.arquivado ? 'Reativar' : 'Arquivar', onSelect: alternarArquivo },
            { label: 'Excluir', danger: true, onSelect: () => setConfirmandoExcluir(true) },
          ]}
        />
      )}
    </li>
  );
}

function EditarModuloForm({
  modulo,
  projetoId,
  onDone,
  onCancel,
}: {
  modulo: ModuloResponse;
  projetoId: number;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const atualizar = useAtualizarModulo(projetoId);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nome: modulo.nome, descricao: modulo.descricao ?? '', cor: modulo.cor },
  });

  const onSubmit = handleSubmit((values) => {
    // Carry the current archived state through — PUT replaces the whole module.
    atualizar.mutate(
      { id: modulo.id, body: toBody(values, modulo.arquivado) },
      {
        onSuccess: (m) => {
          toast({ title: 'Módulo atualizado', message: m.nome, variant: 'success' });
          onDone();
        },
        onError: (error) =>
          toast({ title: 'Não foi possível atualizar', message: mensagemErro(error), variant: 'error' }),
      },
    );
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid grid-cols-[1fr_4.5rem] gap-3">
        <Field label="Nome" error={errors.nome?.message}>
          <Input {...register('nome')} invalid={!!errors.nome} />
        </Field>
        <Field label="Cor" error={errors.cor?.message}>
          <input type="color" className="h-9 w-full rounded border border-hairline bg-panel" {...register('cor')} />
        </Field>
      </div>
      <Field label="Descrição" error={errors.descricao?.message}>
        <Input placeholder="Opcional" {...register('descricao')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button size="sm" onClick={onSubmit} disabled={atualizar.isPending}>
          Salvar
        </Button>
      </div>
    </form>
  );
}
