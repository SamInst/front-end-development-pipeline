import { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Badge } from './ui/Badge';
import { Avatar } from './ui/Avatar';
import { Menu } from './ui/Menu';
import { Modal } from './ui/Modal';
import { useToast } from './ui/Toast';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-hairline py-8">
      <h2 className="mb-4 text-12 uppercase tracking-wider text-steel">{title}</h2>
      {children}
    </section>
  );
}

const TOKENS = [
  ['--ink', '#16191C'],
  ['--steel', '#5C6672'],
  ['--hairline', '#E2E4E7'],
  ['--surface', '#F8F8F7'],
  ['--panel', '#FFFFFF'],
  ['--accent', '#1F6F5C'],
  ['--warn', '#C2410C'],
] as const;

const SCALE = [11, 12, 13, 15, 18, 24, 32] as const;

export function Styleguide() {
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <header className="mb-6">
        <h1 className="text-32">Esteira de desenvolvimento — sistema de interface</h1>
        <p className="mt-1 text-13 text-steel">
          Primitivos e tokens. O cromo é acromático; cor é dado.
        </p>
      </header>

      <Section title="Cores">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TOKENS.map(([name, hex]) => (
            <div key={name} className="rounded border border-hairline bg-panel p-2">
              <div className="h-10 w-full rounded border border-hairline" style={{ background: hex }} />
              <div className="mt-2 font-mono text-11 text-ink">{name}</div>
              <div className="font-mono text-11 text-steel">{hex}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografia">
        <div className="space-y-1">
          {SCALE.map((size) => (
            <div key={size} className="flex items-baseline gap-4">
              <span className="w-10 shrink-0 font-mono text-11 text-steel">{size}</span>
              <span style={{ fontSize: `${size}px` }} className={size >= 24 ? 'font-display' : 'font-sans'}>
                Esteira — etapa, módulo, tarefa
              </span>
            </div>
          ))}
          <div className="flex items-baseline gap-4 pt-2">
            <span className="w-10 shrink-0 font-mono text-11 text-steel">mono</span>
            <span className="font-mono text-13">ISTOEP-142 · 2026-07-17 · 3/5</span>
          </div>
        </div>
      </Section>

      <Section title="Botões">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Criar tarefa</Button>
          <Button variant="secondary">Cancelar</Button>
          <Button variant="ghost">Editar</Button>
          <Button variant="danger">Excluir</Button>
          <Button variant="primary" size="sm">
            Pequeno
          </Button>
          <Button variant="secondary" disabled>
            Desabilitado
          </Button>
        </div>
      </Section>

      <Section title="Campos">
        <div className="grid max-w-md gap-3">
          <Input placeholder="Título da tarefa" />
          <Input placeholder="Com erro" invalid defaultValue="valor inválido" />
          <Select defaultValue="MEDIA">
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica</option>
          </Select>
        </div>
      </Section>

      <Section title="Badges e chips">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Neutro</Badge>
          <Badge variant="accent">Ativo</Badge>
          <Badge variant="warn">Bloqueada</Badge>
          <Badge color="#0EA5E9">frontend</Badge>
          <Badge color="#8B5CF6">urgente</Badge>
          <Badge color="#22C55E">pronto</Badge>
        </div>
      </Section>

      <Section title="Avatares">
        <div className="flex items-center gap-3">
          <Avatar nome="Sam Diniz" size="sm" />
          <Avatar nome="Sam Diniz" size="md" />
          <Avatar nome="Vicente Baby" size="md" />
        </div>
      </Section>

      <Section title="Menu">
        <Menu
          label="Ações"
          trigger={<span className="rounded border border-hairline bg-panel px-2.5 py-1.5 text-13">Ações ▾</span>}
          actions={[
            { label: 'Editar', onSelect: () => toast({ message: 'Editar', variant: 'info' }) },
            { label: 'Duplicar', onSelect: () => toast({ message: 'Duplicar', variant: 'info' }) },
            { label: 'Excluir', danger: true, onSelect: () => toast({ message: 'Excluída', variant: 'error' }) },
          ]}
        />
      </Section>

      <Section title="Modal">
        <Button variant="secondary" onClick={() => setModalOpen(true)}>
          Abrir modal
        </Button>
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Criar projeto"
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  setModalOpen(false);
                  toast({ title: 'Projeto criado', message: 'ISTOEP', variant: 'success' });
                }}
              >
                Criar projeto
              </Button>
            </>
          }
        >
          <p className="text-steel">Feche com Escape, clique fora ou nos botões.</p>
        </Modal>
      </Section>

      <Section title="Toasts">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast({ title: 'Tarefa criada', message: 'ISTOEP-143', variant: 'success' })}>
            Sucesso
          </Button>
          <Button variant="secondary" onClick={() => toast({ title: 'Não foi possível mover', message: 'Limite WIP da etapa seria excedido', variant: 'error' })}>
            Erro
          </Button>
          <Button variant="secondary" onClick={() => toast({ message: 'Sincronizado', variant: 'info' })}>
            Info
          </Button>
        </div>
      </Section>

      <Section title="Assinatura — a esteira">
        <p className="mb-6 text-13 text-steel">
          Estações sobre um trilho. Sólido antes da primeira etapa final, hairline depois.
        </p>
        <div className="relative pt-6">
          <div className="absolute left-0 right-0 top-6 flex">
            <div className="h-px flex-1 bg-steel" />
            <div className="h-px flex-1 bg-hairline" />
          </div>
          <div className="relative grid grid-cols-4">
            {['A fazer', 'Em desenvolvimento', 'Homologação', 'Produção'].map((nome, i) => (
              <div key={nome} className="flex flex-col items-start gap-1 pr-4">
                <span className="h-2 w-2 bg-ink" style={{ marginTop: '-4px' }} aria-hidden />
                <span className="text-13 text-ink">{nome}</span>
                <span className="font-mono text-11 text-steel">{[7, 4, 2, 9][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
