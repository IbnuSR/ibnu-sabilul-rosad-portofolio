import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Code2, Layers, Pencil, Trash2, X } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/supabase';
import { TranslationStrings } from '../i18n/translations';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  t: TranslationStrings;
  isOwner: boolean;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectLightbox({
  project,
  onClose,
  t,
  isOwner,
  onEditProject,
  onDeleteProject,
}: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const liveUrl = project ? sanitizeExternalUrl(project.live_url) : '';
  const repoUrl = project ? sanitizeExternalUrl(project.repo_url) : '';
  const imageUrl = project ? sanitizeExternalUrl(project.image_url) : '';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200/80 shadow-2xl dark:border-zinc-800"
          >
            {/* Top Image or Architectural Fallback */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-600/15 via-sky-50/60 to-slate-100 p-8 text-center dark:from-indigo-950/45 dark:via-slate-900 dark:to-slate-950">
                  <Layers className="h-10 w-10 text-indigo-600 dark:text-sky-400" />
                  <p className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    {project.title}
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

              <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                aria-label={t.actions.close}
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-indigo-600"
              >
                <X className="h-5 w-5" />
              </motion.button>

              <div className="absolute right-6 bottom-5 left-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{project.period}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-300">{project.impact_metric}</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                  {project.title}
                </h2>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-6 p-6 sm:p-8">
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {project.summary}
              </p>

              <div className="rounded-xl border border-slate-200/80 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  System Architecture & Engineering Notes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {project.architecture_notes}
                </p>
              </div>

              {/* Unboxed Zero-Pill Tech Stack Metadata */}
              <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-slate-600 dark:text-slate-400">
                  {project.tech_stack.map((tech, idx) => (
                    <span key={tech} className="inline-flex items-center gap-2.5">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-sky-500">
                          ·
                        </span>
                      )}
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-3">
                  {liveUrl && (
                    <motion.a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className="btn-magnetic group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:from-indigo-700 hover:to-sky-700 whitespace-nowrap shrink-0"
                    >
                      <span>{t.actions.liveDemo}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.a>
                  )}
                  {repoUrl && (
                    <motion.a
                      href={repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className="btn-magnetic group inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-indigo-500 hover:text-indigo-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-400"
                    >
                      <Code2 className="h-3.5 w-3.5 transition-transform group-hover:rotate-12" />
                      <span>{t.actions.sourceCode}</span>
                    </motion.a>
                  )}
                </div>

                {isOwner && (
                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        onEditProject(project);
                        onClose();
                      }}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{t.actions.edit}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        onDeleteProject(project.id);
                        onClose();
                      }}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.actions.delete}</span>
                    </motion.button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
