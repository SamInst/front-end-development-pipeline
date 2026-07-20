import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Field } from '../ui/Field';
import type { ModuloResponse, UsuarioResponse } from '../../api/types';
import type { TarefaFormValues } from './tarefaForm';

export interface TarefaFormFieldsProps {
  register: UseFormRegister<TarefaFormValues>;
  errors: FieldErrors<TarefaFormValues>;
  modulos: ModuloResponse[];
  usuarios: UsuarioResponse[];
  showHorasGastas?: boolean;
}

export function TarefaFormFields({ register, errors, modulos, usuarios, showHorasGastas }: TarefaFormFieldsProps) {
  return (
    <div className="grid gap-3">
      <Field label="Título" error={errors.titulo?.message}>
        <Input placeholder="Descreva a tarefa" {...register('titulo')} invalid={!!errors.titulo} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Módulo" error={errors.moduloId?.message}>
          <Select {...register('moduloId')} invalid={!!errors.moduloId}>
            <option value="">Selecione…</option>
            {modulos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Prioridade" error={errors.prioridade?.message}>
          <Select {...register('prioridade')}>
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica</option>
          </Select>
        </Field>
      </div>

      <Field label="Responsável" error={errors.designadoId?.message}>
        <Select {...register('designadoId')}>
          <option value="">Ninguém</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nome}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Início previsto" error={errors.inicioPrevisto?.message}>
          <Input type="datetime-local" {...register('inicioPrevisto')} />
        </Field>
        <Field label="Fim previsto" error={errors.fimPrevisto?.message}>
          <Input type="datetime-local" {...register('fimPrevisto')} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Estimativa (h)" error={errors.estimativaHoras?.message}>
          <Input type="number" step="0.5" min="0" {...register('estimativaHoras')} />
        </Field>
        {showHorasGastas && (
          <Field label="Horas gastas" error={errors.horasGastas?.message}>
            <Input type="number" step="0.5" min="0" {...register('horasGastas')} />
          </Field>
        )}
      </div>

      <Field label="Descrição" error={errors.descricao?.message}>
        <Textarea rows={4} placeholder="Opcional" {...register('descricao')} />
      </Field>
    </div>
  );
}
