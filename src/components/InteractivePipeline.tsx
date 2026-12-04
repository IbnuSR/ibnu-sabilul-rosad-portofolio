import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Cpu, Database, Lock, Server } from 'lucide-react';

interface PipelineNode {
  id: string;
  label: string;
  role: string;
  latency: string;
  throughput: string;
  codeSnippet: string;
  icon: typeof Server;
}

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'edge',
    label: 'Edge Gateway',
    role: 'TLS Termination & Rate Limiter',
    latency: '3.2 ms',
    throughput: '18.4k req/s',
    codeSnippet: 'limit(ip, { window: "10s", max: 120 })',
    icon: Server,
  },
  {
    id: 'auth',
    label: 'Auth & RLS Guard',
    role: 'JWT Verification & Policy Context',
    latency: '4.1 ms',
    throughput: '16.9k req/s',
    codeSnippet: 'CREATE POLICY "owner" USING (auth.uid() = id)',
    icon: Lock,
  },
  {
    id: 'worker',
    label: 'Go Worker Pool',
    role: 'Idempotent Event Stream Processor',
    latency: '11.4 ms',
    throughput: '14.2k msg/s',
    codeSnippet: 'select { case job := <-ch: process(ctx, job) }',
    icon: Cpu,
  },
  {
    id: 'db',
    label: 'Supabase Postgres',
    role: 'Primary Ledger + Read Replicas',
    latency: '7.8 ms',
    throughput: '9.8k tx/s',
    codeSnippet: 'BEGIN ISOLATION LEVEL SERIALIZABLE; COMMIT;',
    icon: Database,
  },
];

interface InteractivePipelineProps {
  title: string;
  subtitle: string;
  simulateLabel: string;
}

export function InteractivePipeline({
  title,
  subtitle,
  simulateLabel,
}: InteractivePipelineProps) {
  const [selectedId, setSelectedId] = useState<string>('worker');
  const [pulseStep, setPulseStep] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [burstTick, setBurstTick] = useState<number>(0);

  useEffect(() => {
    if (!isSimulating) return;
    const timer = window.setInterval(() => {
      setPulseStep((prev) => (prev + 1) % PIPELINE_NODES.length);
    }, 1100);
    return () => window.clearInterval(timer);
  }, [isSimulating]);

  const activeNode = PIPELINE_NODES.find((n) => n.id === selectedId) ?? PIPELINE_NODES[0];

  const handleSimulateBurst = () => {
    setIsSimulating(true);
    setPulseStep(0);
    setSelectedId(PIPELINE_NODES[0].id);
    setBurstTick((c) => c + 1);
  };

  return (
    <div className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 pb-4 dark:border-zinc-800/80">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={handleSimulateBurst}
            className="btn-magnetic inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/90 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 whitespace-nowrap shrink-0 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-sky-300 dark:hover:bg-indigo-900/60"
          >
            <motion.span
              key={burstTick}
              initial={{ rotate: -25, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 16 }}
              className="inline-flex"
            >
              <Activity className="h-3.5 w-3.5" />
            </motion.span>
            <span>{simulateLabel}</span>
          </motion.button>
        </div>

        {/* Interactive Node Topology */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PIPELINE_NODES.map((node, index) => {
            const Icon = node.icon;
            const isSelected = node.id === selectedId;
            const isPulsing = isSimulating && pulseStep === index;

            return (
              <motion.button
                key={node.id}
                type="button"
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedId(node.id);
                  setIsSimulating(false);
                }}
                className={`group relative flex flex-col items-start rounded-xl border p-3 text-start transition-colors duration-200 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/75 dark:border-sky-500/80 dark:bg-indigo-950/40'
                    : 'border-slate-200/80 bg-white/60 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-800'
                }`}
              >
                {isPulsing && (
                  <motion.span
                    layoutId="pipeline-active-ring"
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-sky-500/75"
                  />
                )}
                <div className="flex w-full items-center justify-between">
                  <motion.span
                    animate={
                      isSelected
                        ? { scale: [1, 1.25, 1], rotate: [0, -10, 10, 0] }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex"
                  >
                    <Icon
                      className={`h-4 w-4 transition-colors ${
                        isSelected || isPulsing
                          ? 'text-indigo-600 dark:text-sky-400'
                          : 'text-slate-500 group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-sky-400'
                      }`}
                    />
                  </motion.span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                    {node.latency}
                  </span>
                </div>
                <span className="mt-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {node.label}
                </span>
                <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {node.throughput}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspection Panel */}
      <motion.div
        key={activeNode.id}
        initial={{ opacity: 0.7, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-5 rounded-xl border border-indigo-950/30 bg-slate-950 p-4 text-slate-100 dark:border-slate-800"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-medium text-slate-200">{activeNode.label}</span>
          <span className="font-mono tabular-nums text-sky-400">
            {activeNode.latency} · {activeNode.throughput}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">{activeNode.role}</p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900/90 px-3 py-2 font-mono text-xs text-sky-300">
          <code>{activeNode.codeSnippet}</code>
        </pre>
      </motion.div>
    </div>
  );
}
