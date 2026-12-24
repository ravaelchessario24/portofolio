import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Download, Globe, X } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import {
  iconMap,
  pick,
  techBrandColors,
  techNames,
  type BlueprintProject,
  type Lang,
  type TechKey,
} from './blueprintData';
import { triggerHapticAndSound } from '../../lib/feedback';

export function ToolLogoTile({
  tech,
  size = 'sm',
}: {
  tech: TechKey;
  size?: 'sm' | 'md';
}) {
  const Icon = iconMap[tech];
  const label = techNames[tech] || tech;
  const brand = techBrandColors[tech] ?? { light: '#52525b', dark: '#a1a1aa' };

  if (!Icon) return null;

  const boxSize = size === 'md' ? 'w-8 h-8 rounded-[9px]' : 'w-7 h-7 rounded-[8px]';
  const iconSize = size === 'md' ? 'w-[16px] h-[16px]' : 'w-[14px] h-[14px]';

  return (
    <span
      title={label}
      aria-label={label}
      className={`group/tool relative inline-flex items-center justify-center shrink-0 ${boxSize} border border-black/[0.07] dark:border-white/[0.09] bg-neutral-100/90 dark:bg-neutral-800/80 transition-colors duration-150 hover:border-black/[0.18] dark:hover:border-white/[0.2] hover:bg-neutral-100 dark:hover:bg-neutral-800`}
      style={
        {
          '--tool-light': brand.light,
          '--tool-dark': brand.dark ?? brand.light,
        } as React.CSSProperties
      }
    >
      <Icon
        className={`${iconSize} text-[var(--tool-light)] dark:text-[var(--tool-dark)]`}
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-900 dark:bg-neutral-100 px-2 py-0.5 text-[10.5px] font-medium text-white dark:text-neutral-900 opacity-0 translate-y-1 transition-all duration-150 group-hover/tool:opacity-100 group-hover/tool:translate-y-0 z-30 shadow-sm"
      >
        {label}
      </span>
    </span>
  );
}

export function ProjectShowcaseCard({
  project,
  lang,
  withBase,
  isWide = false,
  onInspect,
}: {
  project: BlueprintProject;
  lang: Lang;
  withBase: (p: string) => string;
  isWide?: boolean;
  onInspect: (slug: string) => void;
}) {
  const name = pick(project.shortName, lang);
  const subtitle = pick(project.subtitle, lang);
  const summary = pick(project.cardSummary, lang);
  const statusLabel = pick(project.statusLabel, lang);
  const statusColor =
    project.statusTone === 'workbook'
      ? 'text-sky-600 dark:text-sky-400'
      : 'text-emerald-600 dark:text-emerald-400';
  const statusDot =
    project.statusTone === 'workbook' ? 'bg-sky-500' : 'bg-emerald-500';

  const cardTech = project.homeTech ?? project.tech.slice(0, 5);
  const primaryDownload = project.downloads?.[0];

  return (
    <article
      data-project-card={project.slug}
      data-bp="card"
      role="button"
      tabIndex={0}
      onClick={() => {
        triggerHapticAndSound('tap');
        onInspect(project.slug);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerHapticAndSound('tap');
          onInspect(project.slug);
        }
      }}
      className={`group rounded-[18px] border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#18181a] p-3.5 sm:p-4 flex flex-col cursor-pointer transition-colors duration-200 hover:border-black/[0.17] dark:hover:border-white/[0.2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
        isWide ? 'md:col-span-2' : ''
      }`}
    >
      {/* Subtle Architectural Dot-Mat Studio Stage */}
      <div
        className={`bp-studio-mat relative w-full ${
          isWide ? 'aspect-[16/10] md:aspect-[2.25/1]' : 'aspect-[16/10]'
        } rounded-[12px] overflow-hidden border border-black/[0.06] dark:border-white/[0.07] flex items-end justify-center pt-4 sm:pt-5 px-4 sm:px-5`}
      >
        <div
          style={
            project.previewBg
              ? { backgroundColor: project.previewBg }
              : { backgroundColor: '#ffffff' }
          }
          className="w-full h-full rounded-t-[9px] overflow-hidden border border-b-0 border-black/[0.08] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.16),0_2px_6px_-2px_rgba(0,0,0,0.06)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1"
        >
          <img
            src={withBase(project.src)}
            alt={name}
            loading="lazy"
            decoding="async"
            className={`w-full h-full block ${
              project.previewFit === 'contain'
                ? 'object-contain object-center p-2 sm:p-2.5'
                : 'object-cover object-top'
            }`}
          />
        </div>
      </div>

      {/* Quiet Editorial Card Body */}
      <div className="mt-3.5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] leading-snug text-neutral-900 dark:text-neutral-100 group-hover:underline">
              {name}
            </h3>
            <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400 mt-0.5">
              {subtitle}
            </p>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1.5 text-[11.5px] font-medium pt-0.5 ${statusColor}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
            <span>{statusLabel}</span>
          </span>
        </div>

        <p className="mt-2.5 text-[13px] leading-[1.58] text-neutral-600 dark:text-neutral-400">
          {summary}
        </p>

        {/* Footer Row: Tool Logos Only + Direct Live/Download & GitHub Actions */}
        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {cardTech.map((t) => (
              <ToolLogoTile key={t} tech={t} size="sm" />
            ))}
          </div>

          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                title={
                  project.liveLabel
                    ? pick(project.liveLabel, lang)
                    : lang === 'id'
                      ? 'Buka Aplikasi'
                      : 'Open Live App'
                }
                aria-label={`${name} live app`}
                onClick={() => triggerHapticAndSound('tap')}
                className="w-7 h-7 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1c1c1f] text-neutral-600 dark:text-neutral-300 inline-flex items-center justify-center transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-black/[0.18] dark:hover:border-white/[0.22] hover:text-neutral-950 dark:hover:text-white"
              >
                <Globe className="w-3.5 h-3.5 stroke-[1.8]" />
              </a>
            ) : primaryDownload ? (
              <a
                href={withBase(primaryDownload.file)}
                download
                title={pick(primaryDownload.label, lang)}
                aria-label={pick(primaryDownload.label, lang)}
                onClick={() => triggerHapticAndSound('tap')}
                className="w-7 h-7 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1c1c1f] text-neutral-600 dark:text-neutral-300 inline-flex items-center justify-center transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-black/[0.18] dark:hover:border-white/[0.22] hover:text-neutral-950 dark:hover:text-white"
              >
                <Download className="w-3.5 h-3.5 stroke-[1.9]" />
              </a>
            ) : null}

            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                title={lang === 'id' ? 'Buka di GitHub' : 'Open on GitHub'}
                aria-label={`${name} on GitHub`}
                onClick={() => triggerHapticAndSound('tap')}
                className="w-7 h-7 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1c1c1f] text-neutral-600 dark:text-neutral-300 inline-flex items-center justify-center transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-black/[0.18] dark:hover:border-white/[0.22] hover:text-neutral-950 dark:hover:text-white"
              >
                <SiGithub className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectInspectorModal({
  project,
  lang,
  withBase,
  onClose,
}: {
  project: BlueprintProject | null;
  lang: Lang;
  withBase: (p: string) => string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project || typeof document === 'undefined') return null;

  const name = pick(project.shortName, lang);
  const subtitle = pick(project.subtitle, lang);
  const statusLabel = pick(project.statusLabel, lang);
  const paragraphs = project.modalParagraphs[lang];
  const primaryDownload = project.downloads?.[0];
  const statusColor =
    project.statusTone === 'workbook'
      ? 'text-sky-600 dark:text-sky-400'
      : 'text-emerald-600 dark:text-emerald-400';
  const statusDot =
    project.statusTone === 'workbook' ? 'bg-sky-500' : 'bg-emerald-500';

  return createPortal(
    <div
      data-project-modal={project.slug}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Frosted Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-neutral-950/35 dark:bg-black/65 backdrop-blur-sm animate-[fadeIn_180ms_ease_forwards]"
      />

      {/* Focused Project Inspector Sheet */}
      <div className="relative z-10 w-full max-w-[540px] max-h-[88vh] overflow-y-auto rounded-[22px] border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#18181a] text-neutral-900 dark:text-neutral-100 shadow-2xl animate-[bpSheetIn_240ms_cubic-bezier(0.22,1,0.36,1)_forwards]">
        {/* Clean Studio Preview Showcase */}
        <div className="bp-studio-mat relative px-6 pt-7 pb-6 border-b border-black/[0.07] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              triggerHapticAndSound('tap');
              onClose();
            }}
            aria-label={lang === 'id' ? 'Tutup' : 'Close'}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border border-black/[0.09] dark:border-white/[0.12] bg-white/95 dark:bg-[#1c1c1f]/95 text-neutral-600 dark:text-neutral-300 inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white"
          >
            <X className="w-4 h-4 stroke-[1.9]" />
          </button>

          <div
            style={
              project.previewBg
                ? { backgroundColor: project.previewBg }
                : { backgroundColor: '#ffffff' }
            }
            className={`mx-auto max-w-[400px] ${
              project.previewFit === 'contain' ? 'aspect-[2.1/1]' : 'aspect-[16/10]'
            } rounded-[11px] overflow-hidden border border-black/[0.08] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.22)] dark:shadow-[0_16px_38px_-12px_rgba(0,0,0,0.65)]`}
          >
            <img
              src={withBase(project.src)}
              alt={name}
              className={`w-full h-full block ${
                project.previewFit === 'contain'
                  ? 'object-contain object-center p-2.5'
                  : 'object-cover object-top'
              }`}
            />
          </div>
        </div>

        {/* Flowing Modal Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3
                id="project-modal-title"
                className="text-[20px] font-semibold tracking-[-0.02em] leading-snug text-neutral-900 dark:text-neutral-100"
              >
                {name}
              </h3>
              <p className="text-[13.5px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                {subtitle}
              </p>
            </div>
            <span
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border border-black/[0.08] dark:border-white/[0.1] ${statusColor}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
              <span>{statusLabel}</span>
            </span>
          </div>

          <div className="space-y-2.5 text-[13.5px] leading-[1.65] text-neutral-600 dark:text-neutral-300">
            {paragraphs.map((par, i) => (
              <p key={i} className="m-0">
                {par}
              </p>
            ))}
          </div>

          {/* Built With — Tool Logos Only */}
          <div className="pt-1 space-y-2">
            <div className="text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">
              {lang === 'id' ? 'Dibuat dengan' : 'Built with'}
            </div>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <ToolLogoTile key={t} tech={t} size="md" />
              ))}
            </div>
          </div>

          {/* Direct Action Footer: Open Live / Download + View on GitHub */}
          <div className="pt-4 border-t border-black/[0.07] dark:border-white/[0.08] flex flex-wrap items-center gap-2.5">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHapticAndSound('tap')}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 transition-opacity hover:opacity-85"
              >
                <Globe className="w-3.5 h-3.5 stroke-[1.8]" />
                <span>
                  {project.liveLabel
                    ? pick(project.liveLabel, lang)
                    : lang === 'id'
                      ? 'Buka Aplikasi'
                      : 'Open Live App'}
                </span>
              </a>
            ) : primaryDownload ? (
              <a
                href={withBase(primaryDownload.file)}
                download
                onClick={() => triggerHapticAndSound('tap')}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 transition-opacity hover:opacity-85"
              >
                <Download className="w-3.5 h-3.5 stroke-[1.9]" />
                <span>{pick(primaryDownload.label, lang)}</span>
              </a>
            ) : null}

            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHapticAndSound('tap')}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-medium border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1c1c1f] text-neutral-900 dark:text-neutral-100 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <SiGithub className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Buka via GitHub' : 'Open on GitHub'}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
