import { Link, useParams } from 'react-router-dom';
import { useMetricas } from '../api/metricas';
import { useProjeto } from '../api/projetos';
import type { CycleTimeEtapa, MetricasResponse, ThroughputSemana } from '../api/types';
import { Skeleton } from '../components/feedback/Skeleton';
import { ErrorState } from '../components/feedback/ErrorState';
import { EmptyState } from '../components/feedback/EmptyState';
import { formatData } from '../lib/date';
import { mensagemErro } from '../lib/problem';

const nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

/** Hours as a mono metric, "—" when the backend has no sample. */
function horas(h?: number): string {
  return h == null ? '—' : `${nf1.format(h)} h`;
}

/** Week bucket label. Accepts an ISO date (week start) or an opaque string. */
function formatSemana(s: string): string {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : formatData(s);
}

export function MetricasPage() {
  const { id } = useParams<{ id: string }>();
  const projetoId = Number(id);
  const projeto = useProjeto(projetoId);
  const metricas = useMetricas(projetoId);

  return (
    <div className="flex h-full flex-col">
      <div className="z-10 flex shrink-0 items-center justify-between border-b border-hairline bg-panel px-6 py-2 shadow-card">
        <div className="flex items-baseline gap-2">
          <Link to="/" className="text-12 text-steel transition-colors hover:text-ink">
            Projetos
          </Link>
          <span className="text-muted">/</span>
          <Link to={`/projetos/${projetoId}`} className="text-15 text-ink transition-colors hover:text-accent">
            {projeto.data?.nome ?? 'Projeto'}
          </Link>
          {projeto.data && <span className="font-mono text-11 text-muted">{projeto.data.slug}</span>}
          <span className="text-muted">/</span>
          <h1 className="text-15 font-medium text-ink">Métricas</h1>
        </div>
        <Link to={`/projetos/${projetoId}`} className="text-12 text-accent hover:underline">
          ← Board
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-5xl px-6 py-8">
          {metricas.isPending ? (
            <MetricasSkeleton />
          ) : metricas.isError ? (
            <ErrorState message={mensagemErro(metricas.error)} onRetry={() => metricas.refetch()} />
          ) : (
            <MetricasConteudo data={metricas.data} />
          )}
        </div>
      </div>
    </div>
  );
}

function MetricasConteudo({ data }: { data: MetricasResponse }) {
  const throughputTotal = data.throughputSemanal.reduce((s, w) => s + w.concluidas, 0);
  const { acuracia } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi rotulo="Lead time médio" valor={horas(data.leadTimeMedioHoras)} nota="entrada → conclusão" />
        <Kpi
          rotulo="Throughput"
          valor={String(throughputTotal)}
          nota={`concluídas em ${data.throughputSemanal.length} sem.`}
        />
        <Kpi
          rotulo="Tarefas bloqueadas"
          valor={String(data.tarefasBloqueadas)}
          nota="no momento"
          alerta={data.tarefasBloqueadas > 0}
        />
        <Kpi
          rotulo="Acurácia da estimativa"
          valor={acuracia.razaoMediaGastoEstimado == null ? '—' : `${nf2.format(acuracia.razaoMediaGastoEstimado)}×`}
          nota={acuracia.amostra > 0 ? `${acuracia.amostra} tarefa(s)` : 'sem amostra'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Painel titulo="Cycle time por etapa" descricao="Tempo médio que uma tarefa passa em cada etapa.">
          <CycleTimeChart etapas={data.cycleTimePorEtapa} />
        </Painel>

        <Painel titulo="Throughput semanal" descricao="Tarefas concluídas por semana.">
          <ThroughputChart semanas={data.throughputSemanal} />
        </Painel>
      </div>

      <Painel titulo="Acurácia da estimativa" descricao="Horas gastas comparadas às estimadas nas tarefas concluídas.">
        <AcuraciaResumo
          amostra={acuracia.amostra}
          estimadas={acuracia.horasEstimadasTotal}
          gastas={acuracia.horasGastasTotal}
          razao={acuracia.razaoMediaGastoEstimado}
        />
      </Painel>
    </div>
  );
}

function Kpi({ rotulo, valor, nota, alerta }: { rotulo: string; valor: string; nota: string; alerta?: boolean }) {
  return (
    <div className="rounded-md border border-hairline bg-panel p-3.5 shadow-card">
      <div className="text-11 font-medium uppercase tracking-[0.08em] text-muted">{rotulo}</div>
      <div className={`mt-1.5 font-mono text-24 tabular-nums ${alerta ? 'text-warn' : 'text-ink'}`}>{valor}</div>
      <div className="mt-1 text-12 text-steel">{nota}</div>
    </div>
  );
}

function Painel({ titulo, descricao, children }: { titulo: string; descricao: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-hairline bg-panel p-4 shadow-card">
      <h2 className="text-15 font-medium text-ink">{titulo}</h2>
      <p className="mt-0.5 text-12 text-steel">{descricao}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function CycleTimeChart({ etapas }: { etapas: CycleTimeEtapa[] }) {
  if (etapas.length === 0) {
    return <EmptyState title="Nada aqui ainda" description="As etapas aparecem quando houver tarefas medidas." />;
  }
  const max = Math.max(...etapas.map((e) => e.horasMedia ?? 0), 1);

  return (
    <div className="space-y-2.5">
      {etapas.map((e) => {
        const pct = ((e.horasMedia ?? 0) / max) * 100;
        return (
          <div key={e.etapaId} className="grid grid-cols-[9rem_1fr_4rem] items-center gap-3">
            <div className="truncate text-13 text-ink" title={e.etapaNome}>
              {e.etapaNome}
            </div>
            <div className="h-2 rounded-full bg-hairline" role="presentation">
              <div className="h-2 rounded-full bg-steel" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-right font-mono text-12 text-steel">{horas(e.horasMedia)}</div>
          </div>
        );
      })}
    </div>
  );
}

function ThroughputChart({ semanas }: { semanas: ThroughputSemana[] }) {
  if (semanas.length === 0) {
    return <EmptyState title="Nada aqui ainda" description="Conclua tarefas para ver o ritmo semanal." />;
  }
  const max = Math.max(...semanas.map((w) => w.concluidas), 1);

  return (
    <div className="flex h-40 items-end gap-2" role="img" aria-label="Tarefas concluídas por semana">
      {semanas.map((w) => {
        const pct = (w.concluidas / max) * 100;
        return (
          <div key={w.semana} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div className="font-mono text-11 text-steel">{w.concluidas}</div>
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-sm bg-ink"
                style={{ height: `${Math.max(pct, w.concluidas > 0 ? 4 : 0)}%` }}
              />
            </div>
            <div className="font-mono text-11 text-steel">{formatSemana(w.semana)}</div>
          </div>
        );
      })}
    </div>
  );
}

function AcuraciaResumo({
  amostra,
  estimadas,
  gastas,
  razao,
}: {
  amostra: number;
  estimadas?: number;
  gastas?: number;
  razao?: number;
}) {
  if (amostra === 0) {
    return <EmptyState title="Nada aqui ainda" description="A acurácia aparece após concluir tarefas com estimativa." />;
  }

  const tendencia =
    razao == null ? null : razao > 1.05 ? 'acima do estimado' : razao < 0.95 ? 'abaixo do estimado' : 'no alvo';

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Dado rotulo="Estimadas" valor={horas(estimadas)} />
      <Dado rotulo="Gastas" valor={horas(gastas)} />
      <Dado rotulo="Razão média" valor={razao == null ? '—' : `${nf2.format(razao)}×`} />
      <Dado rotulo="Tendência" valor={tendencia ?? '—'} mono={false} />
    </div>
  );
}

function Dado({ rotulo, valor, mono = true }: { rotulo: string; valor: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-11 uppercase tracking-wide text-steel">{rotulo}</div>
      <div className={`mt-1 text-18 text-ink ${mono ? 'font-mono' : ''}`}>{valor}</div>
    </div>
  );
}

function MetricasSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
      <Skeleton className="h-28" />
    </div>
  );
}
