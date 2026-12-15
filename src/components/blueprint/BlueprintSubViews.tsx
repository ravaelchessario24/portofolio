import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CornerDownLeft,
  Check,
  Copy,
  X,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Send,
  FolderGit2,
  Briefcase,
  Award,
  Tv,
  Download,
  Mail,
} from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedin } from 'react-icons/fa6';
import { triggerHapticAndSound } from '../../lib/feedback';
import { AboutPerchedTommy } from './ProfileCatPet';
import { RavaelSignature } from './RavaelSignature';
import {
  type Lang,
  type BlueprintProject,
  type ProjectCategory,
  type AnimeItem,
  blueprintProjects,
  projectCategories,
  projectCategoryLabels,
  blueprintExperiences,
  blueprintSkillGroups,
  blueprintHighlights,
  animeSections,
  animeStats,
  musicScenes,
  aboutNowPlaying,
  albums,
  techNames,
  iconMap,
  pick,
} from './blueprintData';
import { dashedX, dashedY, LazyLoopVideo, PointText } from './BlueprintHelpers';
import {
  IconAbout,
  IconContact,
  IconEducation,
  IconGlobe,
  IconHighlights,
  IconHome,
  IconMoon,
  IconProjects,
  IconResume,
  IconSearch,
  IconSkills,
  IconSun,
  IconWork,
} from './BlueprintIcons';
import { Bookshelf3D } from './Bookshelf3D';
import { AppleMusicCard } from './AppleMusicCard';

export type BlueprintView =
  | 'home'
  | 'projects'
  | 'project-detail'
  | 'experience'
  | 'highlights'
  | 'anime'
  | 'contact';

/* ============================================================================
   1. PROJECT DETAIL VIEW (Interactive Slides OR Full HD Video Demo)
   ============================================================================ */
export function ProjectDetailView({
  project,
  lang,
  withBase,
  onBack,
  onOpenLightbox,
}: {
  project: BlueprintProject;
  lang: Lang;
  withBase: (p: string) => string;
  onBack: () => void;
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = project.gallery;
  const currentSlide = slides[activeSlide] || slides[0];
  const categoryLabel = pick(projectCategoryLabels[project.category], lang);

  useEffect(() => {
    setActiveSlide(0);
  }, [project.slug]);

  return (
    <div className="w-full pb-20">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {project.status === 'live'
                  ? lang === 'id'
                    ? 'Selesai & Aktif'
                    : 'Live & Verified'
                  : project.status}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-neutral-100 dark:bg-neutral-800/90 text-neutral-700 dark:text-neutral-300 border border-neutral-300/70 dark:border-neutral-700">
                {categoryLabel}
              </span>
              <span className="text-xs font-mono text-neutral-500">
                {project.year}
              </span>
            </div>
            <h1 className="mt-2 text-xl md:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              {pick(project.title, lang)}
            </h1>
            <p className="mt-1 text-xs md:text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
              {pick(project.description, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90 transition"
              >
                <span>
                  {project.liveLabel
                    ? pick(project.liveLabel, lang)
                    : lang === 'id'
                      ? 'Buka Live Demo'
                      : 'Open Live Demo'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {project.downloads?.map((d, idx) => {
              const isPrimaryDownload = !project.live && idx === 0;
              return (
                <a
                  key={d.file}
                  href={withBase(d.file)}
                  download
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    isPrimaryDownload
                      ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90'
                      : 'border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{pick(d.label, lang)}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full h-[1px] my-2" style={dashedX} />

      {/* Interactive Media Showcase (Video Demo OR Multi-Slide Screenshot Viewer) */}
      <div className="px-4 md:px-6 py-4">
        {project.videoSrc ? (
          <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/60 p-3 md:p-4">
            <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-[#efefeb] dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
              <video
                src={withBase(project.videoSrc)}
                poster={withBase(project.src)}
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={pick(project.title, lang)}
                className="w-full h-full object-contain"
              />
            </div>
            {project.videoCaption && (
              <p className="mt-3 text-xs font-mono text-neutral-600 dark:text-neutral-300">
                <span className="font-semibold text-neutral-900 dark:text-white">[Video]</span>{' '}
                {pick(project.videoCaption, lang)}
              </p>
            )}
          </div>
        ) : currentSlide ? (
          <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/60 p-3 md:p-4">
            <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 group">
              <img
                src={withBase(currentSlide.src)}
                alt={pick(currentSlide.caption, lang)}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    withBase(currentSlide.src),
                    pick(project.title, lang),
                    pick(currentSlide.caption, lang),
                  )
                }
                className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-neutral-900/80 text-white text-xs font-mono backdrop-blur-sm opacity-90 hover:opacity-100 transition cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                {lang === 'id' ? 'Perbesar' : 'Zoom'}
              </button>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-neutral-900/75 text-white flex items-center justify-center hover:bg-neutral-900 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-neutral-900/75 text-white flex items-center justify-center hover:bg-neutral-900 transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-mono text-neutral-600 dark:text-neutral-300">
                <span className="font-semibold text-neutral-900 dark:text-white">
                  [{activeSlide + 1}/{slides.length}]
                </span>{' '}
                {pick(currentSlide.caption, lang)}
              </p>
            </div>

            {/* Thumbnail Strip */}
            <div
              className={`mt-3 grid gap-2 ${
                slides.length === 6 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5'
              }`}
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`relative aspect-[16/10] rounded-md overflow-hidden border transition cursor-pointer ${
                    idx === activeSlide
                      ? 'border-neutral-900 dark:border-white ring-2 ring-neutral-900/20 dark:ring-white/20'
                      : 'border-neutral-300 dark:border-neutral-700 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={withBase(slide.src)}
                    alt={`Slide ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Key Metrics */}
      {project.metrics && project.metrics.length > 0 && (
        <>
          <div className="w-full h-[1px] my-2" style={dashedX} />
          <div className="px-4 md:px-6 py-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
              {lang === 'id' ? 'Metrik & Hasil Utama' : 'Key Metrics & Outcomes'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {project.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40"
                >
                  <div className="text-lg md:text-xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                    {m.value}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {pick(m.label, lang)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="w-full h-[1px] my-2" style={dashedX} />

      {/* Case Study Breakdown */}
      <div className="px-4 md:px-6 py-4 space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
          {lang === 'id' ? 'Ringkasan Studi Kasus & Implementasi' : 'Case Study & Implementation'}
        </h2>
        <div className="space-y-3 text-xs md:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {project.longDescription[lang].map((paragraph, idx) => (
            <p key={idx}>
              <PointText text={paragraph} />
            </p>
          ))}
        </div>
      </div>

      <div className="w-full h-[1px] my-2" style={dashedX} />

      {/* Tech Stack */}
      <div className="px-4 md:px-6 py-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
          {lang === 'id' ? 'Teknologi yang Digunakan' : 'Technologies & Stack'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {project.tech.map((techKey) => {
            const Icon = iconMap[techKey];
            return (
              <span
                key={techKey}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300/80 dark:border-neutral-700"
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {techNames[techKey] || techKey}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ALL PROJECTS VIEW (/projects)
   ============================================================================ */
export function AllProjectsView({
  lang,
  withBase,
  onBack,
  onSelectProject,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  onBack: () => void;
  onSelectProject: (slug: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('all');

  const filteredProjects =
    selectedCategory === 'all'
      ? blueprintProjects
      : blueprintProjects.filter((p) => p.category === selectedCategory);

  return (
    <div className="w-full pb-20">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>
        <h1 className="mt-3 text-xl md:text-2xl font-bold tracking-tight">
          {lang === 'id' ? 'Semua Proyek & Studi Kasus' : 'All Projects & Case Studies'}
        </h1>

        {/* Category Filter Buttons */}
        <div
          role="tablist"
          aria-label={lang === 'id' ? 'Filter Kategori Proyek' : 'Filter Project Categories'}
          className="mt-3 flex flex-wrap items-center gap-1.5"
        >
          {projectCategories.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            const count =
              cat.key === 'all'
                ? blueprintProjects.length
                : blueprintProjects.filter((p) => p.category === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  if (selectedCategory !== cat.key) {
                    triggerHapticAndSound('switch');
                    setSelectedCategory(cat.key);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-mono border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white font-semibold shadow-xs'
                    : 'bg-white/80 dark:bg-neutral-900/70 text-neutral-600 dark:text-neutral-400 border-neutral-300/80 dark:border-neutral-700/80 hover:border-neutral-500 dark:hover:border-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <span>{pick(cat.label, lang)}</span>
                <span
                  className={`text-[10px] ${
                    isSelected
                      ? 'text-white/75 dark:text-neutral-950/65'
                      : 'text-neutral-400 dark:text-neutral-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full h-[1px]" style={dashedX} />

      <div className="grid grid-cols-1 md:grid-cols-2 relative">
        {filteredProjects.length > 1 && (
          <div
            className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] pointer-events-none"
            style={dashedY}
          />
        )}
        {filteredProjects.map((project) => {
          const categoryLabel = pick(projectCategoryLabels[project.category], lang);
          const displayedTech = project.homeTech ?? project.tech;
          return (
            <div
              key={project.slug}
              onClick={() => onSelectProject(project.slug)}
              className="group p-5 transition-colors hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 border-b border-neutral-200/90 dark:border-neutral-800 cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 mb-4">
                {project.videoSrc ? (
                  <LazyLoopVideo
                    src={withBase(project.videoSrc)}
                    poster={withBase(project.src)}
                    ariaLabel={pick(project.title, lang)}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : (
                  <img
                    src={withBase(project.src)}
                    alt={pick(project.title, lang)}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    {project.status === 'live'
                      ? lang === 'id'
                        ? 'Selesai & Aktif'
                        : 'Live & Verified'
                      : project.status}
                  </span>
                  <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                    {categoryLabel}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-400 tabular-nums">
                  {project.year}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-neutral-900 dark:text-neutral-100 group-hover:underline">
                {pick(project.title, lang)}
              </h2>
              <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {pick(project.description, lang)}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {displayedTech.map((t) => {
                  const Icon = iconMap[t];
                  return (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
                    >
                      {Icon && <Icon className="w-3 h-3" />}
                      {techNames[t] || t}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   3. EXPERIENCE TIMELINE VIEW (/experience)
   ============================================================================ */
export function ExperienceTimelineView({
  lang,
  withBase,
  onBack,
  onOpenLightbox,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  onBack: () => void;
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  return (
    <div className="w-full pb-20">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>
        <h1 className="mt-3 text-xl md:text-2xl font-bold tracking-tight">
          {lang === 'id' ? 'Riwayat Pengalaman & Dokumentasi' : 'Experience Timeline & Documentation'}
        </h1>
        <p className="mt-1 text-xs md:text-sm text-neutral-500 dark:text-neutral-400">
          {lang === 'id'
            ? 'Kontribusi saya di lapangan dan di balik layar, lengkap dengan dokumentasi kegiatannya.'
            : 'My contributions in the field and behind the screen, with the activity documentation to match.'}
        </p>
      </div>

      <div className="w-full h-[1px]" style={dashedX} />

      <div className="px-4 md:px-6 py-6 space-y-6">
        {blueprintExperiences.map((exp) => (
          <div
            key={exp.id}
            className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 p-4 md:p-5 bg-neutral-50/40 dark:bg-neutral-900/30"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {exp.srcDark ? (
                  <>
                    <img
                      src={withBase(exp.src)}
                      alt={pick(exp.title, lang)}
                      className={`w-11 h-11 rounded-lg border border-neutral-300 dark:border-neutral-700 block dark:hidden ${
                        exp.imageFit === 'contain'
                          ? 'object-contain p-1 bg-white'
                          : 'object-cover bg-white'
                      }`}
                    />
                    <img
                      src={withBase(exp.srcDark)}
                      alt={pick(exp.title, lang)}
                      className={`w-11 h-11 rounded-lg border border-neutral-300 dark:border-neutral-700 hidden dark:block ${
                        exp.imageFit === 'contain'
                          ? 'object-contain p-1 bg-neutral-900'
                          : 'object-cover bg-neutral-900'
                      }`}
                    />
                  </>
                ) : (
                  <img
                    src={withBase(exp.src)}
                    alt={pick(exp.title, lang)}
                    className={`w-11 h-11 rounded-lg border border-neutral-300 dark:border-neutral-700 ${
                      exp.imageFit === 'contain'
                        ? 'object-contain p-1 bg-white dark:bg-neutral-900'
                        : 'object-cover bg-white'
                    }`}
                  />
                )}
                <div>
                  <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                    {pick(exp.title, lang)}
                  </h2>
                  <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    {pick(exp.role, lang)} ·{' '}
                    <span className="font-mono text-neutral-500">{pick(exp.type, lang)}</span>
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right font-mono text-xs text-neutral-500">
                <div>{pick(exp.dates, lang)}</div>
                <div>{pick(exp.location, lang)}</div>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-xs md:text-sm text-neutral-700 dark:text-neutral-300 list-disc pl-5">
              {exp.points[lang].map((pt, i) => (
                <li key={i} className="leading-relaxed">
                  <PointText text={pt} />
                </li>
              ))}
            </ul>

            {exp.photos && exp.photos.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 mb-2">
                  {lang === 'id' ? 'Dokumentasi Foto' : 'Photo Documentation'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {exp.photos.map((photo) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() =>
                        onOpenLightbox(
                          withBase(photo.src),
                          `${pick(exp.title, lang)} · ${pick(exp.role, lang)}`,
                          pick(photo.caption, lang),
                        )
                      }
                      className="group relative aspect-[16/10] rounded-lg overflow-hidden border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 cursor-zoom-in"
                    >
                      <img
                        src={withBase(photo.src)}
                        alt={pick(photo.caption, lang)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {exp.tech.map((t, idx) => {
                const label = pick(t, lang);
                return (
                  <span
                    key={`${label}-${idx}`}
                    className="px-2.5 py-0.5 text-[11px] font-mono rounded bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   4. ALL HIGHLIGHTS VIEW (/highlights - 2 Verified Training Certifications)
   ============================================================================ */
export function AllHighlightsView({
  lang,
  withBase,
  onBack,
  onOpenLightbox,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  onBack: () => void;
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  return (
    <div className="w-full pb-20">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>
        <h1 className="mt-3 text-xl md:text-2xl font-bold tracking-tight">
          {lang === 'id'
            ? 'Highlights: Sertifikasi Pelatihan Profesional'
            : 'Highlights: Professional Training Certifications'}
        </h1>
      </div>

      <div className="w-full h-[1px]" style={dashedX} />

      <div className="px-4 md:px-6 py-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {blueprintHighlights.map((item) => (
          <div
            key={item.id}
            onClick={() =>
              onOpenLightbox(withBase(item.image), pick(item.title, lang), item.badge)
            }
            className="group rounded-xl border border-neutral-200/90 dark:border-neutral-800 overflow-hidden bg-neutral-50/50 dark:bg-neutral-900/40 hover:border-neutral-500 transition cursor-zoom-in"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-950">
              <img
                src={withBase(item.image)}
                alt={pick(item.title, lang)}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider rounded bg-black/75 text-white backdrop-blur-sm">
                {item.badge}
              </span>
            </div>
            <div className="p-4">
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                {pick(item.title, lang)}
              </h2>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   5. ALL MOVIES & MUSIC VIEW (/anime)
   ============================================================================ */
const ABOUT_ROLLING_ARTISTS = [
  'Hindia',
  'Perunggu',
  '.Feast',
  'Tulus',
  'Frank Ocean',
  'Kendrick Lamar',
  'Travis Scott',
  'Bruno Mars',
  'The Weeknd',
  'Daniel Caesar',
  'Rex Orange County',
  'Bad Bunny',
] as const;

export function AllAnimeMusicView({
  lang,
  withBase,
  isDark = false,
  onBack,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  isDark?: boolean;
  onBack: () => void;
}) {
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [isPhotoSwapped, setIsPhotoSwapped] = useState(false);
  const [artistAnim, setArtistAnim] = useState<{
    idx: number;
    prevIdx: number | null;
    tick: number;
  }>({ idx: 0, prevIdx: null, tick: 0 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setArtistAnim((prev) => ({
        idx: (prev.idx + 1) % ABOUT_ROLLING_ARTISTS.length,
        prevIdx: prev.idx,
        tick: prev.tick + 1,
      }));
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const advanceRollingArtist = () => {
    triggerHapticAndSound('tap');
    setArtistAnim((prev) => ({
      idx: (prev.idx + 1) % ABOUT_ROLLING_ARTISTS.length,
      prevIdx: prev.idx,
      tick: prev.tick + 1,
    }));
  };

  const handleSwapAboutPhoto = () => {
    triggerHapticAndSound('tap');
    setIsPhotoSwapped((prev) => !prev);
  };

  const mainPhotoSrc = withBase(
    isPhotoSwapped ? 'images/ravael-then.webp' : 'images/ravael-now.webp',
  );
  const insetPhotoSrc = withBase(
    isPhotoSwapped ? 'images/ravael-now.webp' : 'images/ravael-then.webp',
  );
  const mainPhotoLabel = isPhotoSwapped ? 'Then' : 'Now';
  const insetPhotoLabel = isPhotoSwapped ? 'Now' : 'Then';

  const artistMeasureRef = useRef<HTMLSpanElement>(null);
  const [artistWidth, setArtistWidth] = useState<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const el = artistMeasureRef.current;
      if (el) {
        const w = Math.ceil(el.getBoundingClientRect().width);
        if (w > 0) setArtistWidth(w);
      }
    };
    measure();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      let cancelled = false;
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
      return () => {
        cancelled = true;
      };
    }
  }, [artistAnim.idx]);

  const rollingArtistSlot = (
    <button
      type="button"
      data-about-artist-rotator="true"
      onClick={advanceRollingArtist}
      aria-label={
        lang === 'id'
          ? 'Klik untuk ganti artis favorit berikutnya'
          : 'Click to cycle favorite artist'
      }
      style={artistWidth ? { width: `${artistWidth}px` } : undefined}
      className="relative inline-flex items-baseline overflow-hidden h-[1.45em] leading-[1.45em] -mb-[0.26em] font-medium text-neutral-900 dark:text-neutral-100 cursor-pointer text-left align-baseline transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none"
    >
      {/* Hidden exact-width measurer for current artist only */}
      <span
        ref={artistMeasureRef}
        aria-hidden="true"
        className="invisible pointer-events-none whitespace-nowrap shrink-0"
      >
        {ABOUT_ROLLING_ARTISTS[artistAnim.idx]}
      </span>
      {artistAnim.prevIdx !== null && (
        <span
          key={`prev-${artistAnim.tick}`}
          aria-hidden="true"
          className="hero-role-exit whitespace-nowrap"
        >
          {ABOUT_ROLLING_ARTISTS[artistAnim.prevIdx]}
        </span>
      )}
      <span
        key={`cur-${artistAnim.tick}`}
        className={`${artistAnim.tick > 0 ? 'hero-role-enter ' : ''}absolute left-0 top-0 whitespace-nowrap`}
      >
        {ABOUT_ROLLING_ARTISTS[artistAnim.idx]}
      </span>
    </button>
  );

  return (
    <div className="w-full pb-20">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>
        <h1 className="mt-3 text-xl md:text-2xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
          {lang === 'id' ? 'Tentang Diriku' : 'About Me'}
        </h1>
      </div>

      <div className="w-full h-[1px]" style={dashedX} />

      {/* ====================================================================
          ABOUT ME EDITORIAL SPLIT (Option B: Fun Story + Tommy Beside Name + Signature + Centered Then/Now Deck)
          ==================================================================== */}
      <section
        data-about-story="true"
        className="px-4 md:px-6 py-7 sm:py-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-y-6 sm:gap-y-4 sm:gap-x-6 items-start">
          {/* Block 1: Editorial Story + Tommy Beside Name + Hairline Meta (Top-Left on Desktop, 1st on Mobile) */}
          <div className="sm:col-span-7 sm:col-start-1 sm:row-start-1 space-y-4">
            <div>
              <p className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                {lang === 'id' ? 'DI BALIK LAYAR' : 'THE PERSON BEHIND THE SCREEN'}
              </p>

              {/* Headline with Stationary Expressive Tommy Sitting Right Beside "Ravael." */}
              <h2 className="mt-2 text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-neutral-950 dark:text-neutral-50 inline-flex items-end flex-wrap">
                <span>
                  {lang === 'id' ? 'Hai, aku Ravael.' : "Hi, I'm Ravael."}
                </span>
                <AboutPerchedTommy lang={lang} />
              </h2>
            </div>

            <div className="space-y-3 text-[13.5px] sm:text-[14px] leading-[1.72] text-neutral-600 dark:text-neutral-400">
              {lang === 'id' ? (
                <>
                  <p>
                    Berawal dari bocah Tangerang berkaus{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Ben 10 merah
                    </span>{' '}
                    yang yakin betul semua hal bisa dipahami asal cukup sering diutak-atik.
                    Sekarang masih dengan energi baju merah yang sama, cuma sedikit lebih tinggi,
                    dan di tengah perjalanan sempat lulus{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Cum Laude
                    </span>{' '}
                    S1 Teknologi Informasi dari ITB Ahmad Dahlan Jakarta (IPK 3,77).
                  </p>
                  <p>
                    Hari-hariku diisi dengan mengubah tumpukan data mentah jadi cerita yang jernih,
                    menjaga sistem tetap tenang tanpa drama, dan merangkai sudut internet yang
                    rapi seperti halaman ini. Begitu laptop ditutup, biasanya aku lagi berburu es
                    kopi enak, nonton balapan F1 di Minggu malam, muter LANY atau{' '}
                    {rollingArtistSlot}, atau tenggelam dalam film dan buku favorit.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Started out as a kid in Tangerang rocking a{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      red Ben 10 tee
                    </span>
                    , genuinely convinced I could figure out how anything worked if I poked at it
                    long enough. Same red-shirt energy, just a little taller now, and somewhere
                    along the way I graduated{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Cum Laude
                    </span>{' '}
                    in Information Technology from ITB Ahmad Dahlan Jakarta (3.77 GPA).
                  </p>
                  <p>
                    These days I love turning messy rows of data into clear stories, keeping
                    everyday systems calm under pressure, and crafting clean little corners of the
                    internet like this one. Once the laptop closes, you&apos;ll usually catch me
                    hunting for good iced coffee, watching Formula 1 Sundays, replaying LANY or{' '}
                    {rollingArtistSlot}, and getting lost in a great film or book.
                  </p>
                </>
              )}
            </div>

            {/* Clean 2-Row Hairline Info (Based in & Education only) */}
            <div className="pt-1">
              <div
                className="flex items-center justify-between py-2 text-xs"
                style={{ borderTop: '1px solid rgba(120, 120, 128, 0.16)' }}
              >
                <span className="font-mono text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'Domisili' : 'Based in'}
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  Tangerang, Indonesia
                </span>
              </div>
              <div
                className="flex items-center justify-between py-2 text-xs"
                style={{
                  borderTop: '1px solid rgba(120, 120, 128, 0.16)',
                  borderBottom: '1px solid rgba(120, 120, 128, 0.16)',
                }}
              >
                <span className="font-mono text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'Pendidikan' : 'Education'}
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {lang === 'id' ? 'S.Kom · IPK 3,77' : 'B.Sc. IT · 3.77 GPA'}
                </span>
              </div>
            </div>
          </div>

          {/* Block 2: Top-Aligned Interactive Tap-to-Swap Then & Now Photo Deck (Right on Desktop, 2nd on Mobile) */}
          <div className="sm:col-span-5 sm:col-start-8 sm:row-start-1 sm:row-span-2 self-start max-w-[300px] sm:max-w-none mx-auto sm:mx-0 w-full">
            <div className="relative pb-6 pl-4">
              {/* Primary Portrait Card */}
              <button
                type="button"
                data-about-photo-main="true"
                data-swapped={isPhotoSwapped ? 'true' : 'false'}
                onClick={handleSwapAboutPhoto}
                aria-label={
                  lang === 'id'
                    ? 'Tukar foto masa kecil dan sekarang'
                    : 'Swap childhood and current photo'
                }
                className="group relative block w-full aspect-[4/5] rounded-2xl overflow-hidden border border-black/[0.09] dark:border-white/[0.12] bg-neutral-100 dark:bg-neutral-900 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.28)] cursor-pointer text-left transition-transform duration-300 active:scale-[0.985]"
              >
                <img
                  key={mainPhotoSrc}
                  src={mainPhotoSrc}
                  alt={mainPhotoLabel}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono bg-white/88 dark:bg-neutral-950/80 text-neutral-900 dark:text-neutral-100 border border-black/[0.06] dark:border-white/[0.1] backdrop-blur-md">
                  {mainPhotoLabel}
                </span>
              </button>

              {/* Clickable Overlapping Corner Inset Card (Then <-> Now) */}
              <button
                type="button"
                data-about-photo-inset="true"
                onClick={handleSwapAboutPhoto}
                aria-label={
                  lang === 'id'
                    ? 'Tampilkan foto lainnya di bingkai utama'
                    : 'Bring inset photo to main frame'
                }
                className="group absolute left-0 bottom-0 w-[46%] aspect-[4/5] rounded-xl overflow-hidden border-[3px] border-white dark:border-[#141414] ring-1 ring-black/[0.1] dark:ring-white/[0.14] bg-neutral-100 dark:bg-neutral-900 shadow-[0_14px_28px_-12px_rgba(0,0,0,0.38)] cursor-pointer text-left transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.97]"
              >
                <img
                  key={insetPhotoSrc}
                  src={insetPhotoSrc}
                  alt={insetPhotoLabel}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/90 dark:bg-neutral-950/82 text-neutral-900 dark:text-neutral-100 border border-black/[0.06] dark:border-white/[0.1] backdrop-blur-md">
                  {insetPhotoLabel}
                </span>
              </button>
            </div>
          </div>

          {/* Block 3: Animated Handwritten Signature (TTD) — Left Under Meta on Desktop, Centered After Photos on Mobile */}
          <div className="sm:col-span-7 sm:col-start-1 sm:row-start-2 flex justify-center sm:justify-start pt-1 sm:pt-0">
            <RavaelSignature lang={lang} />
          </div>
        </div>
      </section>

      <div className="w-full h-[1px]" style={dashedX} />

      {/* Sub-header for Films, Books & Music */}
      <div className="px-4 md:px-6 pt-5 pb-1">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          {lang === 'id' ? 'FILM, BUKU & MUSIK' : 'FILMS, BOOKS & MUSIC'}
        </p>
      </div>

      {/* Watchlist Stats */}
      <div className="px-4 md:px-6 py-4 grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800">
          <div className="text-xs font-mono text-neutral-500">
            {lang === 'id' ? 'Total Film & Serial Favorit' : 'Favorite Films & Series'}
          </div>
          <div className="text-base font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
            {animeStats.total} {lang === 'id' ? 'Judul' : 'Titles'}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800">
          <div className="text-xs font-mono text-neutral-500">
            {lang === 'id' ? 'Total Durasi Tontonan' : 'Total Watch Runtime'}
          </div>
          <div className="text-base font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
            ~{animeStats.hours} {lang === 'id' ? 'Jam' : 'Hrs'} ({animeStats.minutes.toLocaleString()}{' '}
            {lang === 'id' ? 'mnt' : 'min'})
          </div>
        </div>
      </div>

      {/* Movie Sections */}
      {animeSections.map((sec) => (
        <div key={sec.id} className="px-4 md:px-6 py-4">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {pick(sec.title, lang)}
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {sec.items
              .filter((a) => a.cover)
              .map((movie) => (
                <button
                  key={movie.title}
                  type="button"
                  onClick={() => setSelectedAnime(movie)}
                  className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-neutral-200/90 dark:border-neutral-800 text-left cursor-pointer bg-neutral-900"
                >
                  <img
                    src={withBase((movie.cover || '').replace(/^\//, ''))}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  {movie.year && (
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-mono text-white/90 backdrop-blur-sm">
                      {movie.year}
                    </span>
                  )}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <p className="text-xs font-semibold text-white leading-snug line-clamp-2">
                      {movie.title}
                    </p>
                    {movie.studio && (
                      <p className="text-[10px] text-white/70 truncate mt-0.5">{movie.studio}</p>
                    )}
                  </div>
                </button>
              ))}
          </div>
        </div>
      ))}

      <div className="w-full h-[1px] my-4" style={dashedX} />

      {/* Interactive 3D Bookshelf (Middle: Between Movies and Music) */}
      <div className="px-4 md:px-6 py-2">
        <Bookshelf3D lang={lang} withBase={withBase} />
      </div>

      <div className="w-full h-[1px] my-4" style={dashedX} />

      {/* Music Rotation & Clean Apple Music Card */}
      <div className="px-4 md:px-6 py-4 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {lang === 'id' ? 'Musik Favorit' : 'Favorite Music'}
            </h2>
          </div>
          <a
            href={aboutNowPlaying.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 transition"
          >
            Apple Music <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {musicScenes.map((s) => (
            <span
              key={s.scene}
              className="px-2.5 py-1 text-[11px] font-mono rounded-full border border-neutral-200/90 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300"
            >
              {s.scene}
            </span>
          ))}
        </div>

        <AppleMusicCard
          trackId="about-lany-stuck"
          title={aboutNowPlaying.title}
          artist={aboutNowPlaying.artist}
          coverSrc={withBase(aboutNowPlaying.cover.replace(/^\//, ''))}
          appleMusicUrl={aboutNowPlaying.appleMusicUrl}
          previewUrl={aboutNowPlaying.previewUrl}
          lang={lang}
        />

        {/* Albums Grid */}
        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
            {lang === 'id' ? 'Album & Rilisan dalam Rotasi' : 'Albums & Releases on Rotation'}
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {albums.map((alb) => {
              const albumHref =
                alb.appleMusicUrl ||
                `https://music.apple.com/id/search?term=${encodeURIComponent(`${alb.title} ${alb.artist}`)}`;
              return (
                <a
                  key={alb.id}
                  href={albumHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                <div className="aspect-square rounded-lg overflow-hidden border border-neutral-300 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                  <img
                    src={withBase(alb.cover.replace(/^\//, ''))}
                    alt={alb.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                  <p className="mt-1.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:underline">
                    {alb.title}
                  </p>
                  <p className="text-[10px] text-neutral-500 truncate">{alb.artist}</p>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Movie Detail Modal */}
      {selectedAnime && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedAnime(null)}
        >
          <div
            className="max-w-lg w-full rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex gap-4 p-4">
              {selectedAnime.cover && (
                <img
                  src={withBase(selectedAnime.cover.replace(/^\//, ''))}
                  alt={selectedAnime.title}
                  className="w-28 h-40 object-cover rounded-lg border border-neutral-300 dark:border-neutral-700 shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                      {selectedAnime.title}
                    </h3>
                    {selectedAnime.studio && (
                      <p className="text-xs text-neutral-500">{selectedAnime.studio}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAnime(null)}
                    className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-mono text-neutral-500">
                  {selectedAnime.year && <span>{selectedAnime.year}</span>}
                  {selectedAnime.episodes && selectedAnime.episodes > 1 ? (
                    <span>· {selectedAnime.episodes} eps</span>
                  ) : selectedAnime.runtime ? (
                    <span>· {selectedAnime.runtime} min</span>
                  ) : null}
                  {selectedAnime.score && <span>· ★ {(selectedAnime.score / 10).toFixed(1)}</span>}
                  {selectedAnime.note && <span>· {selectedAnime.note}</span>}
                </div>

                {selectedAnime.genres && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedAnime.genres.map((g) => (
                      <span
                        key={g}
                        className="px-2 py-0.5 text-[10px] font-mono rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {selectedAnime.synopsis && (
                  <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-4 leading-relaxed">
                    {selectedAnime.synopsis}
                  </p>
                )}

                {selectedAnime.url && (
                  <a
                    href={selectedAnime.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-mono text-neutral-900 dark:text-white hover:underline"
                  >
                    {lang === 'id' ? 'Referensi Film' : 'Film Reference'}{' '}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. CONTACT VIEW (/contact)
   ============================================================================ */
export function ContactPageView({
  lang,
  withBase,
  onBack,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  onBack: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] ${name || 'Recruiter / Collaborator'}`,
    );
    const body = encodeURIComponent(
      `Halo Ravael,\n\nNama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`,
    );
    window.location.href = `mailto:ravaelchessario@gmail.com?subject=${subject}&body=${body}`;
  };

  const copyDirectEmail = () => {
    navigator.clipboard?.writeText('ravaelchessario@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <div className="w-full">
      <div className="px-4 md:px-6 pt-6 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
        </button>

        <h1 className="mt-4 text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          {lang === 'id' ? 'Hubungi Saya' : 'Get in Touch'}
        </h1>
      </div>

      <div className="w-full h-[1px]" style={dashedX} />

      <div className="px-4 md:px-6 py-6 grid grid-cols-1 md:grid-cols-5 gap-6">
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
              {lang === 'id' ? 'Nama Lengkap / Perusahaan' : 'Full Name / Organization'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'id' ? 'Nama Anda / Tim Rekrutmen' : 'Your Name / Hiring Team'}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-transparent focus:outline-none focus:border-neutral-900 dark:focus:border-neutral-200"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
              {lang === 'id' ? 'Alamat Email' : 'Email Address'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-transparent focus:outline-none focus:border-neutral-900 dark:focus:border-neutral-200"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
              {lang === 'id' ? 'Pesan' : 'Message'}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Sampaikan posisi, kebutuhan tim, atau proyek yang ingin didiskusikan...'
                  : 'Share details about the role, team needs, or collaboration opportunity...'
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-transparent focus:outline-none focus:border-neutral-900 dark:focus:border-neutral-200 resize-y"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {lang === 'id' ? 'Kirim Pesan via Email' : 'Send Message'}
          </button>
        </form>

        {/* Direct Contact Channels */}
        <div className="md:col-span-2 space-y-3">
          <div className="p-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800">
            <div className="text-xs font-mono text-neutral-500">Email</div>
            <div className="mt-1 text-sm font-medium break-all">ravaelchessario@gmail.com</div>
            <button
              type="button"
              onClick={copyDirectEmail}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  {lang === 'id' ? 'Tersalin!' : 'Copied!'}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {lang === 'id' ? 'Salin Email' : 'Copy Email'}
                </>
              )}
            </button>
          </div>

          <a
            href="https://wa.me/6287744415565"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-500 transition"
          >
            <div className="text-xs font-mono text-neutral-500">WhatsApp</div>
            <div className="mt-1 text-sm font-medium flex items-center justify-between">
              <span>+62 877-4441-5565</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </div>
          </a>

          <a
            href="https://www.linkedin.com/in/ravaelchessario/"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-500 transition"
          >
            <div className="text-xs font-mono text-neutral-500">LinkedIn</div>
            <div className="mt-1 text-sm font-medium flex items-center justify-between">
              <span>Ravael Chessario</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </div>
          </a>

          <a
            href={withBase('files/CV_Ravael_Chessario.pdf')}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-500 transition"
          >
            <div className="text-xs font-mono text-neutral-500">Resume</div>
            <div className="mt-1 text-sm font-medium flex items-center justify-between">
              <span>{lang === 'id' ? 'Unduh Resume' : 'Download Resume'}</span>
              <IconResume className="w-4 h-4 shrink-0" />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   7. COMMAND MENU MODAL (⌘K / Ctrl+K)
   ============================================================================ */
type CommandCategory = 'all' | 'pages' | 'projects' | 'skills' | 'actions';

interface CommandItem {
  id: string;
  category: Exclude<CommandCategory, 'all'>;
  groupLabel: string;
  label: string;
  subtitle: string;
  keywords?: string;
  tone: 'emerald' | 'amber' | 'sky' | 'neutral';
  icon: React.ReactNode;
  external?: boolean;
  action: () => void;
}

export function CommandMenuModal({
  open,
  onClose,
  lang,
  isDark,
  onToggleTheme,
  onToggleLang,
  onNavigateView,
  onScrollToSection,
  onSelectProject,
  withBase,
}: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  isDark: boolean;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onNavigateView: (v: BlueprintView) => void;
  onScrollToSection: (id: string) => void;
  onSelectProject: (slug: string) => void;
  withBase: (p: string) => string;
}) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<CommandCategory>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveTab('all');
      setSelectedIdx(0);
    } else {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const pagesGroup = lang === 'id' ? 'Navigasi' : 'Navigation';
    const projectsGroup = lang === 'id' ? 'Proyek' : 'Projects';
    const skillsGroup = lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Stack';
    const actionsGroup = lang === 'id' ? 'Aksi & Tautan' : 'Actions & Links';

    const list: CommandItem[] = [
      {
        id: 'nav-home',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Beranda' : 'Home',
        subtitle: lang === 'id' ? 'Profil utama & ringkasan' : 'Profile overview & highlights',
        keywords: 'home beranda top atas ravael',
        tone: 'emerald',
        icon: <IconHome className="w-[17px] h-[17px]" />,
        action: () => {
          onNavigateView('home');
          onClose();
        },
      },
      {
        id: 'nav-exp',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Pengalaman' : 'Experience',
        subtitle: lang === 'id' ? 'Riwayat kerja, magang & organisasi' : 'Work, internship & campus roles',
        keywords: 'experience pengalaman kerja work donshiro paud',
        tone: 'emerald',
        icon: <IconWork className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('experience');
          onClose();
        },
      },
      {
        id: 'nav-projects',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Semua Proyek' : 'All Projects',
        subtitle: lang === 'id' ? 'Machine Learning, Data & Full-Stack' : 'Machine Learning, Data & Full-Stack',
        keywords: 'projects proyek portfolio karya',
        tone: 'emerald',
        icon: <IconProjects className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('projects');
          onClose();
        },
      },
      {
        id: 'nav-skills',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Technologies',
        subtitle: lang === 'id' ? 'Python, SQL, AI & Web Stack' : 'Python, SQL, AI & Web Stack',
        keywords: 'skills keahlian stack tech teknologi',
        tone: 'emerald',
        icon: <IconSkills className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('skills');
          onClose();
        },
      },
      {
        id: 'nav-edu',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Pendidikan & Sertifikasi' : 'Education & Certifications',
        subtitle: lang === 'id' ? 'S.Kom Cum Laude · IPK 3,77' : 'B.Sc. IT Cum Laude · GPA 3.77',
        keywords: 'education pendidikan kuliah itb sertifikat cert',
        tone: 'emerald',
        icon: <IconEducation className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('education');
          onClose();
        },
      },
      {
        id: 'nav-highlights',
        category: 'pages',
        groupLabel: pagesGroup,
        label: 'Highlights',
        subtitle: lang === 'id' ? 'Galeri sertifikasi pelatihan' : 'Training certification gallery',
        keywords: 'highlights sertifikat training bnsp',
        tone: 'emerald',
        icon: <IconHighlights className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('highlights');
          onClose();
        },
      },
      {
        id: 'nav-about',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Tentang Diriku' : 'About Me',
        subtitle: lang === 'id' ? 'Film, Rak Buku 3D, Musik & Memories' : 'Films, 3D Bookshelf, Music & Memories',
        keywords: 'about tentang film anime buku musik music lany memories',
        tone: 'emerald',
        icon: <IconAbout className="w-[17px] h-[17px]" />,
        action: () => {
          onScrollToSection('movies');
          onClose();
        },
      },
      {
        id: 'nav-contact',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Kontak' : 'Contact',
        subtitle: lang === 'id' ? 'Kirim pesan langsung ke Ravael' : 'Send a message to Ravael',
        keywords: 'contact kontak email hubungi pesan',
        tone: 'emerald',
        icon: <IconContact className="w-[17px] h-[17px]" />,
        action: () => {
          onNavigateView('contact');
          onClose();
        },
      },
    ];

    // Live Projects from blueprintProjects
    for (const proj of blueprintProjects) {
      const catLabel = pick(projectCategoryLabels[proj.category], lang);
      list.push({
        id: `proj-${proj.slug}`,
        category: 'projects',
        groupLabel: projectsGroup,
        label: pick(proj.title, lang),
        subtitle: `${catLabel} · ${(proj.homeTech ?? proj.tech.slice(0, 3))
          .slice(0, 3)
          .map((t) => techNames[t] || t)
          .join(', ')}`,
        keywords: `${proj.slug} ${catLabel} ${proj.tech.join(' ')}`,
        tone: 'amber',
        icon: <IconProjects className="w-[17px] h-[17px]" filled />,
        action: () => {
          onSelectProject(proj.slug);
          onClose();
        },
      });
    }

    // Live Skills from blueprintSkillGroups
    for (const grp of blueprintSkillGroups) {
      const grpName = pick(grp.group, lang);
      for (const sk of grp.skills) {
        const SkIcon = sk.icon;
        list.push({
          id: `skill-${sk.name}`,
          category: 'skills',
          groupLabel: skillsGroup,
          label: sk.name,
          subtitle: grpName,
          keywords: `${sk.name} ${grpName} skill keahlian`,
          tone: 'sky',
          icon: <SkIcon className="w-4 h-4" />,
          action: () => {
            onScrollToSection('skills');
            onClose();
          },
        });
      }
    }

    // Quick Actions & Links
    list.push(
      {
        id: 'act-resume',
        category: 'actions',
        groupLabel: actionsGroup,
        label: lang === 'id' ? 'Buka Resume' : 'Open Resume',
        subtitle: 'CV Muhammad Ravael Chessario Ramdoni',
        keywords: 'cv resume unduh download',
        tone: 'neutral',
        icon: <IconResume className="w-[17px] h-[17px]" />,
        external: true,
        action: () => {
          window.open(withBase('files/CV_Ravael_Chessario.pdf'), '_blank');
          onClose();
        },
      },
      {
        id: 'act-linkedin',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'LinkedIn',
        subtitle: 'Ravael Chessario',
        keywords: 'linkedin profil sosial',
        tone: 'neutral',
        icon: <FaLinkedin className="w-4 h-4" />,
        external: true,
        action: () => {
          window.open('https://www.linkedin.com/in/ravaelchessario/', '_blank');
          onClose();
        },
      },
      {
        id: 'act-instagram',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'Instagram',
        subtitle: '@ravaelchessario',
        keywords: 'instagram ig sosial',
        tone: 'neutral',
        icon: <FaInstagram className="w-4 h-4" />,
        external: true,
        action: () => {
          window.open('https://www.instagram.com/ravaelchessario/', '_blank');
          onClose();
        },
      },
      {
        id: 'act-discord',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'Discord',
        subtitle: lang === 'id' ? 'Profil Discord' : 'Discord Profile',
        keywords: 'discord chat',
        tone: 'neutral',
        icon: <FaDiscord className="w-4 h-4" />,
        external: true,
        action: () => {
          window.open('https://discord.com/users/1181626131166802054', '_blank');
          onClose();
        },
      },
      {
        id: 'act-whatsapp',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'WhatsApp',
        subtitle: '+62 877-4441-5565',
        keywords: 'whatsapp wa chat telepon',
        tone: 'neutral',
        icon: <Send className="w-4 h-4" />,
        external: true,
        action: () => {
          window.open('https://wa.me/6287744415565', '_blank');
          onClose();
        },
      },
      {
        id: 'act-theme',
        category: 'actions',
        groupLabel: actionsGroup,
        label: isDark
          ? lang === 'id'
            ? 'Ganti ke Mode Terang'
            : 'Switch to Light Mode'
          : lang === 'id'
            ? 'Ganti ke Mode Gelap'
            : 'Switch to Dark Mode',
        subtitle: lang === 'id' ? 'Preferensi tampilan' : 'Appearance preference',
        keywords: 'theme tema dark light gelap terang',
        tone: 'neutral',
        icon: isDark ? <IconSun className="w-[17px] h-[17px]" /> : <IconMoon className="w-[17px] h-[17px]" />,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-lang',
        category: 'actions',
        groupLabel: actionsGroup,
        label:
          lang === 'id'
            ? 'Ganti Bahasa ke English (EN)'
            : 'Switch Language to Bahasa Indonesia (ID)',
        subtitle: lang === 'id' ? 'Bahasa antarmuka' : 'Interface language',
        keywords: 'language bahasa id en english indonesia',
        tone: 'neutral',
        icon: <IconGlobe className="w-[17px] h-[17px]" />,
        action: () => {
          onToggleLang();
          onClose();
        },
      },
    );

    return list;
  }, [lang, isDark, onClose, onNavigateView, onScrollToSection, onSelectProject, onToggleLang, onToggleTheme, withBase]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      // In "All" without query, avoid flooding the list with 20+ individual skill rows — show top curated skills + all pages/projects/actions
      if (!q && activeTab === 'all' && item.category === 'skills') return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.toLowerCase().includes(q))
      );
    });
  }, [items, activeTab, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, activeTab]);

  // Keyboard navigation inside Command Palette
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        triggerHapticAndSound('tap');
        filtered[selectedIdx].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIdx]);

  if (!open) return null;

  const tabs: { key: CommandCategory; label: string }[] = [
    { key: 'all', label: lang === 'id' ? 'Semua' : 'All' },
    { key: 'pages', label: lang === 'id' ? 'Halaman' : 'Pages' },
    { key: 'projects', label: lang === 'id' ? 'Proyek' : 'Projects' },
    { key: 'skills', label: lang === 'id' ? 'Keahlian' : 'Skills' },
    { key: 'actions', label: lang === 'id' ? 'Aksi' : 'Actions' },
  ];

  // Preserve visual grouping while maintaining flat index for keyboard selection
  const groupedSections: { group: string; entries: { item: CommandItem; flatIdx: number }[] }[] = [];
  filtered.forEach((item, flatIdx) => {
    const existing = groupedSections.find((g) => g.group === item.groupLabel);
    if (existing) {
      existing.entries.push({ item, flatIdx });
    } else {
      groupedSections.push({ group: item.groupLabel, entries: [{ item, flatIdx }] });
    }
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-command-palette-v2="true"
      aria-label={lang === 'id' ? 'Pencarian & Perintah Cepat' : 'Quick Search & Commands'}
      className="fixed inset-0 z-50 bg-black/48 dark:bg-black/72 backdrop-blur-[6px] flex items-end sm:items-start justify-center sm:pt-[11vh] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="cmd-editorial-modal w-full max-w-[540px] rounded-[24px] bg-white/95 dark:bg-[#18181b]/95 backdrop-blur-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.34)] dark:shadow-[0_32px_84px_-16px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Spotlight Search Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800/90">
          <span className="w-8 h-8 rounded-xl bg-neutral-100 dark:bg-neutral-800/90 border border-neutral-200/70 dark:border-neutral-700/70 inline-flex items-center justify-center text-neutral-700 dark:text-neutral-200 shrink-0">
            <IconSearch className="w-[17px] h-[17px]" />
          </span>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'id'
                ? 'Cari proyek, keahlian, halaman...'
                : 'Search projects, skills, pages...'
            }
            className="w-full text-[14px] sm:text-[14.5px] bg-transparent focus:outline-none text-neutral-950 dark:text-neutral-50 placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-300/80 dark:hover:bg-neutral-700 transition cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-[10px] font-mono font-semibold rounded-lg bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400 border border-neutral-200/80 dark:border-neutral-700 transition cursor-pointer shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="px-3.5 py-2.5 border-b border-neutral-200/70 dark:border-neutral-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {tabs.map((t) => {
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                data-cmd-tab={t.key}
                onClick={() => {
                  triggerHapticAndSound('switch');
                  setActiveTab(t.key);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono whitespace-nowrap transition-all duration-150 cursor-pointer border ${
                  isActive
                    ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white font-semibold'
                    : 'bg-neutral-100/80 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200/80 dark:border-neutral-800 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Grouped Command & Search Results (Pure Monochrome Minimalism) */}
        <div
          data-lenis-prevent
          className="max-h-[52vh] sm:max-h-[340px] overflow-y-auto px-2.5 py-2 space-y-3"
        >
          {groupedSections.map((sec) => (
            <div key={sec.group}>
              <p className="px-2.5 pb-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                {sec.group}
              </p>
              <div className="space-y-0.5">
                {sec.entries.map(({ item, flatIdx }) => {
                  const isFocused = flatIdx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIdx(flatIdx)}
                      onClick={() => {
                        triggerHapticAndSound('tap');
                        item.action();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl text-left transition-colors duration-150 cursor-pointer ${
                        isFocused
                          ? 'bg-neutral-100 dark:bg-neutral-800/90'
                          : 'hover:bg-neutral-100/75 dark:hover:bg-neutral-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-[10px] inline-flex items-center justify-center shrink-0 border transition-colors duration-150 ${
                            isFocused
                              ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                              : 'bg-neutral-100/90 text-neutral-700 border-neutral-200/75 dark:bg-neutral-900 dark:text-neutral-300 dark:border-neutral-800'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12.5px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {item.label}
                          </span>
                          <span className="block text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                            {item.subtitle}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-lg transition-opacity ${
                          isFocused
                            ? 'opacity-100 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200'
                            : 'opacity-35 text-neutral-400'
                        }`}
                      >
                        {item.external ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <CornerDownLeft className="w-3 h-3" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-10 text-center space-y-1.5">
              <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                {lang === 'id' ? 'Tidak ada hasil yang cocok' : 'No matching results'}
              </p>
              <p className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                {lang === 'id'
                  ? 'Coba kata kunci seperti "CleanFlow", "Python", atau "Resume"'
                  : 'Try keywords like "CleanFlow", "Python", or "Resume"'}
              </p>
            </div>
          )}
        </div>

        {/* Footer Hints + Instant Theme & Language Switches */}
        <div className="px-4 py-2.5 bg-neutral-50/90 dark:bg-neutral-900/90 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-2 text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400">
          <div className="hidden sm:flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[9.5px]">
                ↑↓
              </kbd>
              {lang === 'id' ? 'pilih' : 'navigate'}
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[9.5px]">
                ↵
              </kbd>
              {lang === 'id' ? 'buka' : 'open'}
            </span>
          </div>

          <span className="sm:hidden">
            {filtered.length} {lang === 'id' ? 'hasil' : 'results'}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerHapticAndSound('switch');
                onToggleLang();
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition cursor-pointer"
            >
              <IconGlobe className="w-3 h-3" />
              <span>{lang.toUpperCase()}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHapticAndSound('switch');
                onToggleTheme();
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition cursor-pointer"
            >
              {isDark ? <IconSun className="w-3 h-3" /> : <IconMoon className="w-3 h-3" />}
              <span>{isDark ? (lang === 'id' ? 'Terang' : 'Light') : lang === 'id' ? 'Gelap' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
