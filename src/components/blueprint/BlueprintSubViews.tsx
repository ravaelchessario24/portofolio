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
import { FaDiscord, FaGithub, FaInstagram, FaLinkedin, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import type Lenis from 'lenis';
import { triggerHapticAndSound } from '../../lib/feedback';
import githubContribSnapshot from '../../content/github-contributions.json';
import { AboutPerchedTommy } from './ProfileCatPet';
import { RavaelSignature } from './RavaelSignature';
import { MemoriesFolder } from './MemoriesFolder';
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
            <div
              className={`relative w-full rounded-lg overflow-hidden bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 group ${
                slides.length > 1 ? 'aspect-[16/10]' : ''
              }`}
            >
              <img
                src={withBase(currentSlide.src)}
                alt={pick(currentSlide.caption, lang)}
                className={
                  slides.length > 1
                    ? 'w-full h-full object-contain'
                    : 'w-full h-auto block object-cover'
                }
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
                {slides.length > 1 && (
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    [{activeSlide + 1}/{slides.length}]{' '}
                  </span>
                )}
                {pick(currentSlide.caption, lang)}
              </p>
            </div>

            {/* Thumbnail Strip (Only shown for multi-slide galleries) */}
            {slides.length > 1 && (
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
            )}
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
              <div
                style={project.previewBg ? { backgroundColor: project.previewBg } : undefined}
                className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 mb-4"
              >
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
                    className={`w-full h-full ${
                      project.previewFit === 'contain'
                        ? 'object-contain object-center p-1.5'
                        : 'object-cover'
                    } group-hover:scale-[1.02] transition-transform duration-300`}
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
   4. ALL HIGHLIGHTS VIEW (/highlights - Achievements & Verified Certifications)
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
            ? 'Highlights: Pencapaian & Sertifikasi'
            : 'Highlights: Achievements & Certifications'}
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
  lenisRef,
  onBack,
}: {
  lang: Lang;
  withBase: (p: string) => string;
  isDark?: boolean;
  lenisRef: React.RefObject<Lenis | null>;
  onBack: () => void;
}) {
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [zoomedInlineMedia, setZoomedInlineMedia] = useState<'then' | 'now' | 'bike' | null>(null);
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

  useEffect(() => {
    if (!zoomedInlineMedia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedInlineMedia(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedInlineMedia]);

  const advanceRollingArtist = () => {
    triggerHapticAndSound('tap');
    setArtistAnim((prev) => ({
      idx: (prev.idx + 1) % ABOUT_ROLLING_ARTISTS.length,
      prevIdx: prev.idx,
      tick: prev.tick + 1,
    }));
  };

  const toggleInlineMedia = (which: 'then' | 'now' | 'bike') => {
    triggerHapticAndSound('tap');
    setZoomedInlineMedia((prev) => (prev === which ? null : which));
  };

  const thenPhotoSrc = withBase('images/ravael-then.webp');
  const nowPhotoSrc = withBase('images/ravael-now.webp');
  const bikeVideoSrc = withBase('videos/gowes-strava.mp4');
  const bikePosterSrc = withBase('videos/gowes-strava-poster.webp');

  const inlineThenPhoto = (
    <button
      type="button"
      data-inline-photo="then"
      onClick={() => toggleInlineMedia('then')}
      aria-label={lang === 'id' ? 'Perbesar foto masa kecil' : 'Zoom in childhood photo'}
      className="inline-photo-then relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <img
        src={thenPhotoSrc}
        alt="Ravael childhood"
        draggable={false}
        className="w-full h-full object-cover rounded-[8px]"
      />
    </button>
  );

  const inlineNowPhoto = (
    <button
      type="button"
      data-inline-photo="now"
      onClick={() => toggleInlineMedia('now')}
      aria-label={lang === 'id' ? 'Perbesar foto sekarang' : 'Zoom in current photo'}
      className="inline-photo-now relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <img
        src={nowPhotoSrc}
        alt="Ravael portrait"
        draggable={false}
        className="w-full h-full object-cover rounded-[8px]"
      />
    </button>
  );

  const inlineBikeVideo = (
    <button
      type="button"
      data-inline-photo="bike"
      onClick={() => toggleInlineMedia('bike')}
      aria-label={lang === 'id' ? 'Perbesar klip bersepeda' : 'Zoom in biking clip'}
      className="inline-photo-bike relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <video
        src={bikeVideoSrc}
        poster={bikePosterSrc}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        className="w-full h-full object-cover rounded-[8px] pointer-events-none"
      />
    </button>
  );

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
          ABOUT ME EDITORIAL STORY (Full-Width Type + Inline Micro-Frames + Looping Biking Video + Signature & Memories Folder Row)
          ==================================================================== */}
      <section
        data-about-story="true"
        className="px-4 md:px-6 py-7 sm:py-9"
      >
        <div className="w-full space-y-6">
          <div>
            <p className="text-[11px] sm:text-[11.5px] font-mono uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
              {lang === 'id' ? 'DI BALIK LAYAR' : 'THE PERSON BEHIND THE SCREEN'}
            </p>

            {/* Headline with Stationary Expressive Tommy Sitting Right Beside "Ravael." */}
            <h2 className="mt-2 text-[26px] sm:text-[30px] lg:text-[32px] font-semibold tracking-[-0.028em] leading-[1.18] text-neutral-950 dark:text-neutral-50 inline-flex items-end flex-wrap">
              <span>
                {lang === 'id' ? 'Hai, aku Ravael.' : "Hi, I'm Ravael."}
              </span>
              <AboutPerchedTommy lang={lang} />
            </h2>
          </div>

          <div className="space-y-4 text-[15px] sm:text-[16px] lg:text-[17px] leading-[1.9] text-neutral-600 dark:text-neutral-400">
            {lang === 'id' ? (
              <>
                <p>
                  Berawal dari bocah Tangerang berkaus{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    Ben 10 merah
                  </span>
                  {inlineThenPhoto}
                  yang yakin betul semua hal bisa dipahami asal cukup sering diutak-atik.
                  Sekarang masih dengan energi baju merah yang sama, cuma sedikit lebih tinggi,
                  dan di tengah perjalanan sempat lulus{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    Cum Laude
                  </span>{' '}
                  S1 Teknologi Informasi dari ITB Ahmad Dahlan Jakarta (IPK 3,77)
                  {inlineNowPhoto}.
                </p>
                <p>
                  Hari-hariku diisi dengan mengubah tumpukan data mentah jadi cerita yang jernih,
                  menjaga sistem tetap tenang tanpa drama, dan merangkai sudut internet yang
                  rapi seperti halaman ini. Begitu laptop ditutup, biasanya aku lagi berburu es
                  kopi enak, nonton balapan F1 di Minggu malam, muter LANY atau{' '}
                  {rollingArtistSlot}, tenggelam dalam film dan buku favorit, atau{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    terkadang bersepeda
                  </span>
                  {inlineBikeVideo}.
                </p>
              </>
            ) : (
              <>
                <p>
                  Started out as a kid in Tangerang rocking a{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    red Ben 10 tee
                  </span>
                  {inlineThenPhoto}, genuinely convinced I could figure out how anything worked
                  if I poked at it long enough. Same red-shirt energy, just a little taller now,
                  and somewhere along the way I graduated{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    Cum Laude
                  </span>{' '}
                  in Information Technology from ITB Ahmad Dahlan Jakarta (3.77 GPA)
                  {inlineNowPhoto}.
                </p>
                <p>
                  These days I love turning messy rows of data into clear stories, keeping
                  everyday systems calm under pressure, and crafting clean little corners of the
                  internet like this one. Once the laptop closes, you&apos;ll usually catch me
                  hunting for good iced coffee, watching Formula 1 Sundays, replaying LANY or{' '}
                  {rollingArtistSlot}, getting lost in a great film or book, or{' '}
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    sometimes biking
                  </span>
                  {inlineBikeVideo}.
                </p>
              </>
            )}
          </div>

          {/* Clean 2-Row Full-Width Hairline Info (Based in & Education) */}
          <div className="pt-1">
            <div
              className="flex items-center justify-between py-2.5 text-[13px] sm:text-[13.5px]"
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
              className="flex items-center justify-between py-2.5 text-[13px] sm:text-[13.5px]"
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

          {/* Animated Signature (Left) + Interactive Blue Memories Folder (Right) on BOTH Desktop & Mobile */}
          <div
            data-about-sig-memories-row="true"
            className="flex items-center justify-between gap-4 pt-2"
          >
            <RavaelSignature
              lang={lang}
              className="[&_svg]:w-[144px] sm:[&_svg]:w-[186px]"
            />
            <MemoriesFolder
              lang={lang}
              isDark={isDark}
              withBase={withBase}
              lenisRef={lenisRef}
              inline
            />
          </div>
        </div>
      </section>

      {/* Modest Spring Zoom Popover for Inline Photos & Looping Biking Video (Clean, No Text Badges) */}
      {zoomedInlineMedia && (
        <div
          role="dialog"
          aria-modal="true"
          data-inline-photo-zoom="true"
          aria-label={
            zoomedInlineMedia === 'bike'
              ? 'Biking clip preview'
              : 'About Me photo preview'
          }
          onClick={() => {
            triggerHapticAndSound('tap');
            setZoomedInlineMedia(null);
          }}
          className="fixed inset-0 z-50 bg-black/22 dark:bg-black/52 backdrop-blur-[3px] flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerHapticAndSound('tap');
              setZoomedInlineMedia(null);
            }}
            className="inline-photo-zoom-card relative w-[208px] sm:w-[228px] p-2 rounded-[20px] bg-white dark:bg-neutral-900 border border-black/[0.08] dark:border-white/[0.14] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.42)] cursor-zoom-out text-left focus:outline-none"
          >
            <div
              className={`relative ${
                zoomedInlineMedia === 'bike' ? 'aspect-square' : 'aspect-[4/5]'
              } w-full rounded-[13px] overflow-hidden bg-neutral-100 dark:bg-neutral-950`}
            >
              {zoomedInlineMedia === 'bike' ? (
                <video
                  src={bikeVideoSrc}
                  poster={bikePosterSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  disablePictureInPicture
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <img
                  src={zoomedInlineMedia === 'then' ? thenPhotoSrc : nowPhotoSrc}
                  alt="Ravael portrait"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </button>
        </div>
      )}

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
   7. EDITORIAL PORTFOLIO SPOTLIGHT SEARCH (⌘K / Ctrl+K / /)
   ============================================================================ */
type CommandCategory = 'all' | 'projects' | 'pages' | 'skills' | 'actions';

interface CommandPreview {
  summary: string;
  meta?: string;
  image?: string;
  previewFit?: 'cover' | 'contain';
  previewBg?: string;
  tags?: string[];
  ctaLabel: string;
  liveUrl?: string;
  isGithubContrib?: boolean;
}

interface CommandItem {
  id: string;
  category: Exclude<CommandCategory, 'all'>;
  groupLabel: string;
  label: string;
  subtitle: string;
  keywords?: string;
  icon: React.ReactNode;
  iconColorClass?: string;
  external?: boolean;
  preview: CommandPreview;
  action: () => void;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-200/70 dark:bg-amber-400/25 text-inherit rounded-[3px] px-0.5 font-semibold">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function CuriousTommyMini() {
  return (
    <svg
      viewBox="0 0 28 20"
      className="w-14 h-10 mx-auto"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Question mark beside Tommy's ear */}
      <rect x="23" y="2" width="3" height="1" fill="#d97706" />
      <rect x="25" y="3" width="1" height="2" fill="#d97706" />
      <rect x="24" y="5" width="1" height="1" fill="#d97706" />
      <rect x="24" y="7" width="1" height="1" fill="#d97706" />
      {/* Ears */}
      <rect x="4" y="4" width="3" height="3" fill="#c25e1e" />
      <rect x="5" y="5" width="1" height="2" fill="#f3a6b2" />
      <rect x="15" y="4" width="3" height="3" fill="#c25e1e" />
      <rect x="16" y="5" width="1" height="2" fill="#f3a6b2" />
      {/* Head */}
      <rect x="4" y="7" width="14" height="9" fill="#e58638" />
      <rect x="5" y="6" width="12" height="1" fill="#c25e1e" />
      {/* Forehead stripes */}
      <rect x="9" y="7" width="1" height="2" fill="#9a4412" />
      <rect x="12" y="7" width="1" height="2" fill="#9a4412" />
      {/* White muzzle */}
      <rect x="6" y="11" width="10" height="5" fill="#fff7ed" />
      {/* Curious wide eyes */}
      <rect x="7" y="10" width="2" height="2" fill="#18181b" />
      <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
      <rect x="13" y="10" width="2" height="2" fill="#18181b" />
      <rect x="13" y="10" width="1" height="1" fill="#ffffff" />
      {/* Nose & tiny 'o' mouth */}
      <rect x="10" y="12" width="2" height="1" fill="#e06d7d" />
      <rect x="10" y="14" width="2" height="1" fill="#7c2d12" />
      {/* Whiskers */}
      <rect x="2" y="12" width="2" height="1" fill="#78716c" />
      <rect x="18" y="12" width="2" height="1" fill="#78716c" />
      {/* Little paws */}
      <rect x="6" y="16" width="3" height="2" fill="#fff7ed" />
      <rect x="13" y="16" width="3" height="2" fill="#fff7ed" />
    </svg>
  );
}

function MiniTommyContribRow() {
  const swatches = [
    { bg: 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700', fill: null, crown: false },
    { bg: 'bg-[#fff7ed] dark:bg-[#2a1f16] border-[#fed7aa] dark:border-[#5c3a1e]', fill: '#f0b27a', crown: false },
    { bg: 'bg-[#ffedd5] dark:bg-[#3a2515] border-[#fdba74] dark:border-[#7c471e]', fill: '#e67e22', crown: false },
    { bg: 'bg-[#fed7aa] dark:bg-[#4c2b14] border-[#fb923c] dark:border-[#9a4d19]', fill: '#d35400', crown: false },
    { bg: 'bg-[#fde68a] dark:bg-[#523012] border-[#f59e0b] dark:border-[#d97706]', fill: '#c84b14', crown: true },
  ];
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {swatches.map((sw, i) => (
        <span
          key={i}
          className={`w-7 h-7 rounded-[7px] border inline-flex items-center justify-center ${sw.bg}`}
        >
          {sw.fill && (
            <svg viewBox="0 0 14 11" className="w-[18px] h-[14px]" shapeRendering="crispEdges">
              {sw.crown && <rect x="6" y="0" width="2" height="2" fill="#facc15" />}
              <rect x="2" y="2" width="2" height="2" fill={sw.fill} />
              <rect x="10" y="2" width="2" height="2" fill={sw.fill} />
              <rect x="2" y="4" width="10" height="6" fill={sw.fill} />
              <rect x="4" y="7" width="6" height="3" fill="#fff7ed" />
              <rect x="4" y="6" width="1" height="1" fill="#18181b" />
              <rect x="9" y="6" width="1" height="1" fill="#18181b" />
              <rect x="6" y="7" width="2" height="1" fill="#e06d7d" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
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
  const [scope, setScope] = useState<CommandCategory>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setScope('all');
      setSelectedIdx(0);
    } else {
      window.setTimeout(() => inputRef.current?.focus(), 35);
    }
  }, [open]);

  const contribTotal = githubContribSnapshot?.totalContributions ?? 162;

  const items = useMemo<CommandItem[]>(() => {
    const projectsGroup = lang === 'id' ? 'Proyek' : 'Projects';
    const pagesGroup = lang === 'id' ? 'Halaman' : 'Pages';
    const skillsGroup = lang === 'id' ? 'Keahlian' : 'Skills';
    const actionsGroup = lang === 'id' ? 'Tautan & Aksi' : 'Links & Actions';

    const list: CommandItem[] = [];

    // 1. Live Projects FIRST — opens the spotlight with Ravael's real work
    for (const proj of blueprintProjects) {
      const catLabel = pick(projectCategoryLabels[proj.category], lang);
      const topTech = (proj.homeTech ?? proj.tech.slice(0, 4))
        .slice(0, 4)
        .map((t) => techNames[t] || t);
      list.push({
        id: `proj-${proj.slug}`,
        category: 'projects',
        groupLabel: projectsGroup,
        label: pick(proj.title, lang),
        subtitle: `${catLabel}, ${proj.year}`,
        keywords: `${proj.slug} ${catLabel} ${proj.tech.join(' ')} ${pick(proj.description, lang)}`,
        icon: <IconProjects className="w-4 h-4" filled />,
        preview: {
          summary: pick(proj.description, lang),
          meta: `${catLabel}, ${proj.year}`,
          image: withBase(proj.src),
          previewFit: proj.previewFit,
          previewBg: proj.previewBg,
          tags: topTech,
          ctaLabel: lang === 'id' ? 'Buka studi kasus' : 'Open case study',
          liveUrl: proj.live,
        },
        action: () => {
          onSelectProject(proj.slug);
          onClose();
        },
      });
    }

    // 2. Navigation Pages & Sections
    list.push(
      {
        id: 'nav-home',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Beranda' : 'Home',
        subtitle: lang === 'id' ? 'Profil utama & ringkasan' : 'Profile overview and bio',
        keywords: 'home beranda top atas ravael profil',
        icon: <IconHome className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Kembali ke bagian paling atas beranda, profil Ravael, serta header lukisan dan langit dinamis.'
              : "Return to the top of Ravael's portfolio with the interactive header painting, live sky, and role summary.",
          meta: lang === 'id' ? 'Halaman utama' : 'Main landing',
          tags: ['Data Analyst', 'Data Scientist', 'IT Support'],
          ctaLabel: lang === 'id' ? 'Ke beranda' : 'Go to home',
        },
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
        subtitle: lang === 'id' ? 'Kerja, magang, dan organisasi' : 'Work, internships, and campus roles',
        keywords: 'experience pengalaman kerja work donshiro paud itb',
        icon: <IconWork className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Rekam jejak operasional di Donshiro, pengalaman administrasi & IT, hingga keterlibatan organisasi kampus.'
              : 'Hands-on operational work at Donshiro alongside administration, data support, and campus roles.',
          meta: lang === 'id' ? '3 peran tercatat' : '3 documented roles',
          tags: ['Donshiro', 'Administration', 'Operations'],
          ctaLabel: lang === 'id' ? 'Lihat pengalaman' : 'Jump to experience',
        },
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
        subtitle: lang === 'id' ? 'Machine Learning, Data, dan Full-Stack' : 'Machine Learning, Data, and Full-Stack',
        keywords: 'projects proyek portfolio karya studi kasus',
        icon: <IconProjects className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Kumpulan studi kasus utama mulai dari sentimen Mobile JKN, analisis 10.000 data Klinik Medinara, hingga CleanFlow.'
              : 'Selected case studies spanning Mobile JKN sentiment analytics, Klinik Medinara records, and CleanFlow.',
          meta: lang === 'id' ? `${blueprintProjects.length} proyek pilihan` : `${blueprintProjects.length} featured projects`,
          tags: ['Machine Learning', 'Data & Analytics', 'Full-Stack'],
          ctaLabel: lang === 'id' ? 'Buka daftar proyek' : 'Browse projects',
        },
        action: () => {
          onScrollToSection('projects');
          onClose();
        },
      },
      {
        id: 'nav-github-activity',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Kontribusi GitHub' : 'GitHub Contributions',
        subtitle:
          lang === 'id'
            ? `${contribTotal} kontribusi edisi Tommy`
            : `${contribTotal} contributions, Tommy edition`,
        keywords: 'github contributions graph tommy commits activity aktivitas',
        icon: <FaGithub className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Grafik aktivitas GitHub @ravaelchessario24 dengan ekspresi piksel Tommy yang bisa diinspeksi per hari.'
              : 'Live contribution matrix for @ravaelchessario24 rendered as expressive pixel Tommy tiles with daily inspection.',
          meta: lang === 'id' ? `${contribTotal} kontribusi tahun ini` : `${contribTotal} contributions this year`,
          ctaLabel: lang === 'id' ? 'Lihat grafik GitHub' : 'Jump to GitHub graph',
          isGithubContrib: true,
        },
        action: () => {
          onScrollToSection('activity');
          onClose();
        },
      },
      {
        id: 'nav-skills',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Technologies',
        subtitle: lang === 'id' ? 'Python, SQL, TypeScript, dan perangkat data' : 'Python, SQL, TypeScript, and data tools',
        keywords: 'skills keahlian stack tech teknologi bahasa',
        icon: <IconSkills className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Bahasa pemrograman, database, dan alat kerja harian yang dipakai untuk membangun produk data dan web.'
              : 'Core languages, databases, and day-to-day tooling used across analytics, engineering, and IT support.',
          meta: lang === 'id' ? 'Teknologi utama' : 'Core stack',
          tags: ['Python', 'SQL', 'JavaScript', 'TypeScript'],
          ctaLabel: lang === 'id' ? 'Lihat keahlian' : 'Jump to skills',
        },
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
        subtitle: lang === 'id' ? 'S.Kom Cum Laude, IPK 3,77' : 'B.Sc. IT Cum Laude, 3.77 GPA',
        keywords: 'education pendidikan kuliah itb ahmad dahlan sertifikat cert cum laude',
        icon: <IconEducation className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Lulusan Cum Laude Teknologi Informasi ITB Ahmad Dahlan Jakarta (IPK 3,77) beserta sertifikasi kompetensi.'
              : 'Graduated Cum Laude in Information Technology from ITB Ahmad Dahlan Jakarta (3.77 GPA) with verified certifications.',
          meta: lang === 'id' ? 'ITB Ahmad Dahlan Jakarta' : 'ITB Ahmad Dahlan Jakarta',
          tags: ['Cum Laude', 'GPA 3.77', 'BNSP'],
          ctaLabel: lang === 'id' ? 'Lihat pendidikan' : 'Jump to education',
        },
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
        subtitle: lang === 'id' ? 'Dokumentasi pelatihan & pencapaian' : 'Training gallery and milestones',
        keywords: 'highlights sertifikat training bnsp dokumentasi galeri',
        icon: <IconHighlights className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Momen pelatihan, sertifikasi, dan penyerahan program kerja lapangan yang terdokumentasi.'
              : 'Captured moments from technical training programs, certifications, and community program handovers.',
          meta: lang === 'id' ? `${blueprintHighlights.length} momen terpilih` : `${blueprintHighlights.length} selected moments`,
          ctaLabel: lang === 'id' ? 'Lihat highlights' : 'Jump to highlights',
        },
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
        subtitle: lang === 'id' ? 'Cerita, film, buku, dan musik' : 'Story, films, books, and music',
        keywords: 'about tentang film buku musik music lany hindia memories sepeda strava',
        icon: <IconAbout className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Sisi personal di balik layar: foto masa kecil sampai sekarang, klip bersepeda, rak buku 3D, film favorit, dan daftar putar.'
              : 'The person behind the screen: growing-up snapshots, biking clips, 3D bookshelf, favorite films, and records on repeat.',
          meta: lang === 'id' ? 'Halaman lengkap' : 'Full profile page',
          tags: ['Story', 'Films', 'Bookshelf', 'Music'],
          ctaLabel: lang === 'id' ? 'Buka About Me' : 'Open About Me',
        },
        action: () => {
          onNavigateView('anime');
          onClose();
        },
      },
      {
        id: 'nav-contact',
        category: 'pages',
        groupLabel: pagesGroup,
        label: lang === 'id' ? 'Kontak' : 'Contact',
        subtitle: lang === 'id' ? 'Kirim pesan langsung ke Ravael' : 'Send a message directly to Ravael',
        keywords: 'contact kontak email hubungi pesan kolaborasi hire',
        icon: <IconContact className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Terbuka untuk peran full-time, magang, freelance, maupun kolaborasi proyek data dan teknologi.'
              : 'Open to full-time roles, internships, freelance engagements, and data or product collaborations.',
          meta: 'ravaelchessario@gmail.com',
          tags: ['Full-time', 'Internship', 'Freelance'],
          ctaLabel: lang === 'id' ? 'Buka halaman kontak' : 'Open contact page',
        },
        action: () => {
          onNavigateView('contact');
          onClose();
        },
      },
    );

    // 3. Live Skills from blueprintSkillGroups — cross-referenced against actual projects
    for (const grp of blueprintSkillGroups) {
      const grpName = pick(grp.group, lang);
      for (const sk of grp.skills) {
        const SkIcon = sk.icon;
        const relatedProjects = blueprintProjects
          .filter((p) => {
            const techLower = p.tech.map((t) => (techNames[t] || t).toLowerCase());
            return techLower.some(
              (t) =>
                t.includes(sk.name.toLowerCase()) ||
                sk.name.toLowerCase().includes(t),
            );
          })
          .map((p) => {
            const raw = pick(p.title, lang);
            if (raw.toLowerCase().includes('mobile jkn')) return 'Mobile JKN';
            if (raw.toLowerCase().includes('klinik medinara')) return 'Klinik Medinara';
            return raw.split(':')[0].trim();
          });

        list.push({
          id: `skill-${sk.name}`,
          category: 'skills',
          groupLabel: skillsGroup,
          label: sk.name,
          subtitle: grpName,
          keywords: `${sk.name} ${grpName} skill keahlian teknologi`,
          icon: <SkIcon className="w-4 h-4" />,
          preview: {
            summary:
              relatedProjects.length > 0
                ? lang === 'id'
                  ? `Digunakan langsung pada proyek ${relatedProjects.join(', ')} dalam kategori ${grpName}.`
                  : `Applied directly across ${relatedProjects.join(', ')} under ${grpName}.`
                : lang === 'id'
                  ? `Bagian dari keahlian ${grpName} yang digunakan Ravael dalam pekerjaan sehari-hari.`
                  : `Part of Ravael's ${grpName.toLowerCase()} toolkit for analytics, engineering, and operations.`,
            meta: grpName,
            tags: relatedProjects.length > 0 ? relatedProjects : [grpName],
            ctaLabel: lang === 'id' ? 'Lihat di bagian Skills' : 'Jump to Skills',
          },
          action: () => {
            onScrollToSection('skills');
            onClose();
          },
        });
      }
    }

    // 4. Quick Actions & Verified Social Links (with official brand colors)
    list.push(
      {
        id: 'act-resume',
        category: 'actions',
        groupLabel: actionsGroup,
        label: lang === 'id' ? 'Buka Resume (PDF)' : 'Open Resume (PDF)',
        subtitle: 'CV Muhammad Ravael Chessario Ramdoni',
        keywords: 'cv resume unduh download pdf lamaran',
        icon: <IconResume className="w-4 h-4" />,
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Versi CV formal terbaru lengkap dengan pengalaman kerja, proyek data, pendidikan, dan sertifikasi.'
              : 'Latest formal resume covering work history, data and engineering projects, education, and certifications.',
          meta: 'CV_Ravael_Chessario.pdf',
          tags: ['PDF', 'Updated 2026'],
          ctaLabel: lang === 'id' ? 'Buka PDF di tab baru' : 'Open PDF in new tab',
        },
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
        keywords: 'linkedin profil sosial karir kerja',
        icon: <FaLinkedin className="w-4 h-4" />,
        iconColorClass: 'text-[#0A66C2]',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Terhubung secara profesional di LinkedIn untuk peluang kerja, magang, atau diskusi teknologi.'
              : 'Connect professionally on LinkedIn for full-time opportunities, internships, or data conversations.',
          meta: 'linkedin.com/in/ravaelchessario',
          ctaLabel: lang === 'id' ? 'Buka LinkedIn' : 'Open LinkedIn',
        },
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
        keywords: 'instagram ig sosial foto',
        icon: <FaInstagram className="w-4 h-4" />,
        iconColorClass: 'text-[#E4405F]',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Keseharian, fotografi kasual, dan update singkat dari Ravael.'
              : 'Everyday snapshots, casual photography, and short updates.',
          meta: '@ravaelchessario',
          ctaLabel: lang === 'id' ? 'Buka Instagram' : 'Open Instagram',
        },
        action: () => {
          window.open('https://www.instagram.com/ravaelchessario/', '_blank');
          onClose();
        },
      },
      {
        id: 'act-x',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'X (Twitter)',
        subtitle: '@youknwmynameis',
        keywords: 'x twitter sosial sosmed rvl youknwmynameis',
        icon: <FaXTwitter className="w-3.5 h-3.5" />,
        iconColorClass: 'text-neutral-950 dark:text-white',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Catatan singkat soal teknologi, F1, musik, dan eksperimen harian.'
              : 'Quick thoughts on tech, Formula 1, music, and side experiments.',
          meta: '@youknwmynameis',
          ctaLabel: lang === 'id' ? 'Buka X' : 'Open X',
        },
        action: () => {
          window.open('https://x.com/youknwmynameis', '_blank');
          onClose();
        },
      },
      {
        id: 'act-tiktok',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'TikTok',
        subtitle: '@youknwmynameis',
        keywords: 'tiktok video sosial sosmed youknwmynameis',
        icon: <FaTiktok className="w-3.5 h-3.5" />,
        iconColorClass: 'text-neutral-950 dark:text-white',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Klip video pendek dan momen santai di luar layar kerja.'
              : 'Short-form clips and off-duty moments.',
          meta: '@youknwmynameis',
          ctaLabel: lang === 'id' ? 'Buka TikTok' : 'Open TikTok',
        },
        action: () => {
          window.open('https://www.tiktok.com/@youknwmynameis', '_blank');
          onClose();
        },
      },
      {
        id: 'act-discord',
        category: 'actions',
        groupLabel: actionsGroup,
        label: 'Discord',
        subtitle: lang === 'id' ? 'Profil Discord' : 'Discord Profile',
        keywords: 'discord chat komunitas',
        icon: <FaDiscord className="w-4 h-4" />,
        iconColorClass: 'text-[#5865F2]',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Ngobrol santai soal coding, proyek sampingan, atau komunitas.'
              : 'Say hello on Discord for casual chats about code, projects, or ideas.',
          meta: 'Discord',
          ctaLabel: lang === 'id' ? 'Buka Discord' : 'Open Discord',
        },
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
        keywords: 'whatsapp wa chat telepon cepat',
        icon: <Send className="w-4 h-4" />,
        iconColorClass: 'text-[#25D366]',
        external: true,
        preview: {
          summary:
            lang === 'id'
              ? 'Jalur tercepat untuk menjadwalkan interview atau membicarakan kebutuhan proyek.'
              : 'Fastest direct line for interview scheduling or quick project inquiries.',
          meta: '+62 877-4441-5565',
          ctaLabel: lang === 'id' ? 'Chat di WhatsApp' : 'Message on WhatsApp',
        },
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
        subtitle: lang === 'id' ? 'Ubah tampilan siang atau malam' : 'Toggle daylight or night appearance',
        keywords: 'theme tema dark light gelap terang mode',
        icon: isDark ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Mengubah tema halaman sekaligus menyelaraskan pencahayaan langit dinamis dan rumput interaktif.'
              : 'Switches the full palette along with the dynamic sky shader and interactive footer grass.',
          meta: isDark ? (lang === 'id' ? 'Saat ini: Gelap' : 'Currently dark') : (lang === 'id' ? 'Saat ini: Terang' : 'Currently light'),
          ctaLabel: lang === 'id' ? 'Terapkan tema' : 'Switch appearance',
        },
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
            ? 'Ganti Bahasa ke English'
            : 'Switch Language to Bahasa Indonesia',
        subtitle: lang === 'id' ? 'Bahasa antarmuka portofolio' : 'Portfolio interface language',
        keywords: 'language bahasa id en english indonesia terjemahan',
        icon: <IconGlobe className="w-4 h-4" />,
        preview: {
          summary:
            lang === 'id'
              ? 'Beralih instan antara Bahasa Indonesia dan English di seluruh halaman, proyek, dan dialog Tommy.'
              : "Instantly switch every section, case study, and Tommy's dialogue between English and Indonesian.",
          meta: lang === 'id' ? 'Aktif: Bahasa Indonesia' : 'Active: English',
          ctaLabel: lang === 'id' ? 'Ganti bahasa' : 'Switch language',
        },
        action: () => {
          onToggleLang();
          onClose();
        },
      },
    );

    return list;
  }, [
    contribTotal,
    isDark,
    lang,
    onClose,
    onNavigateView,
    onScrollToSection,
    onSelectProject,
    onToggleLang,
    onToggleTheme,
    withBase,
  ]);

  const scopeOptions: { key: CommandCategory; label: string }[] = [
    { key: 'all', label: lang === 'id' ? 'Semua' : 'All' },
    { key: 'projects', label: lang === 'id' ? 'Proyek' : 'Projects' },
    { key: 'pages', label: lang === 'id' ? 'Halaman' : 'Pages' },
    { key: 'skills', label: lang === 'id' ? 'Keahlian' : 'Skills' },
    { key: 'actions', label: lang === 'id' ? 'Tautan' : 'Links' },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scoped = scope === 'all' ? items : items.filter((item) => item.category === scope);

    if (!q) {
      if (scope === 'all') {
        const spotlightIds = new Set([
          'nav-exp',
          'nav-github-activity',
          'nav-about',
          'nav-contact',
          'act-resume',
        ]);
        return scoped.filter(
          (item) => item.category === 'projects' || spotlightIds.has(item.id),
        );
      }
      return scoped;
    }

    return scoped.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.preview.summary.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.toLowerCase().includes(q)),
    );
  }, [items, query, scope]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, scope]);

  // Keep active keyboard-selected row smoothly visible inside scroll area
  useEffect(() => {
    if (!open) return;
    const node = optionRefs.current[selectedIdx];
    if (node) {
      node.scrollIntoView({ block: 'nearest' });
    }
  }, [open, selectedIdx]);

  // Keyboard navigation inside Spotlight Search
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

  const activeItem = filtered[selectedIdx] ?? filtered[0] ?? null;
  const quickSuggestions = ['CleanFlow', 'Python', 'Resume', 'GitHub'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-command-palette-v2="true"
      data-search-spotlight-v3="true"
      aria-label={lang === 'id' ? 'Pencarian Portofolio' : 'Portfolio Search'}
      className="fixed inset-0 z-50 bg-black/36 dark:bg-black/68 backdrop-blur-[8px] flex items-start justify-center pt-[4vh] sm:pt-[10vh] px-3 sm:px-5"
      onClick={onClose}
    >
      <div
        className="cmd-editorial-modal w-full max-w-[440px] md:max-w-[740px] rounded-[24px] bg-white/96 dark:bg-[#131315]/96 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.11] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.32)] dark:shadow-[0_32px_96px_-18px_rgba(0,0,0,0.88)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Editorial Input Row */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <IconSearch className="w-[18px] h-[18px] text-neutral-400 dark:text-neutral-500 shrink-0" />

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
              className="w-full text-[15px] sm:text-[16px] tracking-[-0.01em] bg-transparent focus:outline-none text-neutral-950 dark:text-neutral-50 placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
            />

            {query.trim() && (
              <span className="hidden sm:inline-flex shrink-0 text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
                {filtered.length}{' '}
                {lang === 'id' ? 'hasil' : filtered.length === 1 ? 'match' : 'matches'}
              </span>
            )}

            <button
              type="button"
              onClick={() => (query ? setQuery('') : onClose())}
              aria-label={query ? 'Clear search' : 'Close search'}
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Minimalist Scope Filter Rail */}
          <div
            role="tablist"
            aria-label={lang === 'id' ? 'Filter kategori pencarian' : 'Search scope'}
            className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {scopeOptions.map((opt) => {
              const isSelected = scope === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-search-scope={opt.key}
                  onClick={() => {
                    triggerHapticAndSound('switch');
                    setScope(opt.key);
                    inputRef.current?.focus();
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] leading-none transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 ${
                    isSelected
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 font-medium'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100/80 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body: Full-Width Centered Empty State OR Two-Pane Results + Live Editorial Inspector */}
        {filtered.length === 0 ? (
          <div className="min-h-[300px] sm:min-h-[350px] flex flex-col items-center justify-center px-6 py-12 text-center">
            <CuriousTommyMini />
            <p className="mt-3.5 text-[14.5px] font-medium text-neutral-900 dark:text-neutral-100">
              {lang === 'id'
                ? `Tommy tidak menemukan "${query.trim()}"`
                : `Tommy couldn't find "${query.trim()}"`}
            </p>
            <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
              {lang === 'id'
                ? 'Coba kata kunci lain atau pilih cepat di bawah:'
                : 'Try another keyword or jump straight to one of these:'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {quickSuggestions.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    triggerHapticAndSound('tap');
                    setScope('all');
                    setQuery(term);
                    inputRef.current?.focus();
                  }}
                  className="px-3.5 py-1.5 rounded-full text-[12px] border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1.12fr_0.88fr] min-h-[300px] sm:min-h-[360px]">
          {/* Left Column — Scrollable Result List */}
          <div
            role="listbox"
            data-lenis-prevent
            className="max-h-[58vh] md:max-h-[410px] overflow-y-auto px-2.5 sm:px-3 py-2.5 space-y-3 [scrollbar-width:thin]"
          >
            {groupedSections.map((sec) => (
              <div key={sec.group}>
                <p className="px-2.5 pb-1.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                  {sec.group}
                </p>
                <div className="space-y-0.5">
                  {sec.entries.map(({ item, flatIdx }) => {
                    const isFocused = flatIdx === selectedIdx;
                    const isProject = item.category === 'projects' && item.preview.image;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          optionRefs.current[flatIdx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isFocused}
                        data-search-result-id={item.id}
                        onMouseEnter={() => setSelectedIdx(flatIdx)}
                        onFocus={() => setSelectedIdx(flatIdx)}
                        onClick={() => {
                          triggerHapticAndSound('tap');
                          item.action();
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-[13px] text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70 ${
                          isFocused
                            ? 'bg-neutral-100 dark:bg-white/[0.08]'
                            : 'hover:bg-neutral-100/60 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          {/* Rich Thumbnail on Mobile for Projects; Quiet Tactile Icon Tile Otherwise */}
                          {isProject ? (
                            <>
                              <span
                                style={
                                  item.preview.previewBg
                                    ? { backgroundColor: item.preview.previewBg }
                                    : undefined
                                }
                                className="md:hidden w-11 h-8 rounded-[8px] overflow-hidden border border-black/[0.08] dark:border-white/[0.10] bg-neutral-100 dark:bg-neutral-900 shrink-0 flex items-center justify-center"
                              >
                                <img
                                  src={item.preview.image}
                                  alt=""
                                  loading="lazy"
                                  className={`w-full h-full ${
                                    item.preview.previewFit === 'contain'
                                      ? 'object-contain p-0.5'
                                      : 'object-cover object-top'
                                  }`}
                                />
                              </span>
                              <span
                                className={`hidden md:inline-flex w-7 h-7 rounded-[9px] items-center justify-center shrink-0 transition-colors ${
                                  isFocused
                                    ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-2xs border border-black/[0.06] dark:border-white/[0.10]'
                                    : 'bg-neutral-100/80 dark:bg-white/[0.05] text-neutral-500 dark:text-neutral-400'
                                }`}
                              >
                                {item.icon}
                              </span>
                            </>
                          ) : (
                            <span
                              className={`w-7 h-7 rounded-[9px] inline-flex items-center justify-center shrink-0 transition-colors ${
                                isFocused
                                  ? 'bg-white dark:bg-neutral-900 shadow-2xs border border-black/[0.06] dark:border-white/[0.10]'
                                  : 'bg-neutral-100/80 dark:bg-white/[0.05]'
                              } ${
                                item.iconColorClass
                                  ? item.iconColorClass
                                  : isFocused
                                    ? 'text-neutral-950 dark:text-white'
                                    : 'text-neutral-500 dark:text-neutral-400'
                              }`}
                            >
                              {item.icon}
                            </span>
                          )}

                          <span className="min-w-0 flex flex-col">
                            <span className="text-[13.5px] font-medium text-neutral-950 dark:text-neutral-100 truncate leading-snug">
                              {renderHighlightedText(item.label, query)}
                            </span>
                            <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400 truncate leading-tight mt-0.5 md:hidden">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>

                        <span className="shrink-0 inline-flex items-center text-neutral-400 dark:text-neutral-500">
                          {item.external ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : isFocused ? (
                            <CornerDownLeft className="hidden md:inline w-3.5 h-3.5 text-neutral-700 dark:text-neutral-200" />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Right Column — Live Editorial Preview Inspector (Desktop md+) */}
          <aside
            data-search-inspector="true"
            aria-live="polite"
            className="hidden md:flex flex-col justify-between border-l border-black/[0.06] dark:border-white/[0.08] bg-neutral-50/75 dark:bg-white/[0.02] p-5"
          >
            {activeItem && (
              <div key={activeItem.id} className="cmd-preview-fade flex flex-col h-full justify-between gap-4">
                <div>
                  {/* Visual Preview Area */}
                  {activeItem.preview.image ? (
                    <div
                      style={
                        activeItem.preview.previewBg
                          ? { backgroundColor: activeItem.preview.previewBg }
                          : undefined
                      }
                      className="relative aspect-[16/10] w-full rounded-[14px] overflow-hidden border border-black/[0.08] dark:border-white/[0.10] bg-neutral-100 dark:bg-neutral-900 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.18)]"
                    >
                      <img
                        src={activeItem.preview.image}
                        alt={activeItem.label}
                        className={`w-full h-full ${
                          activeItem.preview.previewFit === 'contain'
                            ? 'object-contain object-center p-2'
                            : 'object-cover object-top'
                        }`}
                      />
                    </div>
                  ) : activeItem.preview.isGithubContrib ? (
                    <div className="rounded-[14px] border border-black/[0.07] dark:border-white/[0.09] bg-white dark:bg-neutral-900/70 p-4 space-y-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[26px] font-bold tracking-[-0.03em] leading-none text-neutral-950 dark:text-neutral-50 tabular-nums">
                          {contribTotal}
                        </span>
                        <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
                          {lang === 'id' ? 'kontribusi' : 'contributions'}
                        </span>
                      </div>
                      <MiniTommyContribRow />
                    </div>
                  ) : (
                    <div className="inline-flex w-11 h-11 rounded-[14px] items-center justify-center bg-white dark:bg-neutral-900 border border-black/[0.07] dark:border-white/[0.10] shadow-2xs">
                      <span
                        className={
                          activeItem.iconColorClass || 'text-neutral-900 dark:text-neutral-100'
                        }
                      >
                        {activeItem.icon}
                      </span>
                    </div>
                  )}

                  {/* Editorial Metadata + Title + Natural Summary */}
                  {activeItem.preview.meta && (
                    <p className="mt-3.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                      {activeItem.preview.meta}
                    </p>
                  )}

                  <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50 leading-snug">
                    {activeItem.label}
                  </h3>

                  <p className="mt-2 text-[12.5px] leading-[1.6] text-neutral-600 dark:text-neutral-400 line-clamp-3">
                    {activeItem.preview.summary}
                  </p>

                  {activeItem.preview.tags && activeItem.preview.tags.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {activeItem.preview.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full text-[11px] bg-white dark:bg-neutral-900 border border-black/[0.07] dark:border-white/[0.10] text-neutral-600 dark:text-neutral-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Primary Inspector Action Bar */}
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHapticAndSound('tap');
                      activeItem.action();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-[12.5px] font-medium hover:opacity-90 transition cursor-pointer"
                  >
                    <span>{activeItem.preview.ctaLabel}</span>
                    {activeItem.external ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <CornerDownLeft className="w-3.5 h-3.5 opacity-75" />
                    )}
                  </button>

                  {activeItem.preview.liveUrl && (
                    <a
                      href={activeItem.preview.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        triggerHapticAndSound('tap');
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[12px] font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-500 dark:hover:border-neutral-500 transition"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
        )}

        {/* Quiet Desktop Keyboard Bar */}
        <div className="hidden md:flex items-center justify-between px-5 py-2.5 border-t border-black/[0.06] dark:border-white/[0.08] bg-neutral-50/50 dark:bg-white/[0.015] text-[11px] text-neutral-400 dark:text-neutral-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-black/[0.08] dark:border-white/[0.10] text-[10px] font-mono text-neutral-600 dark:text-neutral-300">
                ↑↓
              </kbd>
              <span>{lang === 'id' ? 'navigasi' : 'move'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-black/[0.08] dark:border-white/[0.10] text-[10px] font-mono text-neutral-600 dark:text-neutral-300">
                ↵
              </kbd>
              <span>{lang === 'id' ? 'buka' : 'open'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-neutral-800 border border-black/[0.08] dark:border-white/[0.10] text-[10px] font-mono text-neutral-600 dark:text-neutral-300">
                esc
              </kbd>
              <span>{lang === 'id' ? 'tutup' : 'close'}</span>
            </span>
          </div>
          <span>Ravael Chessario</span>
        </div>
      </div>
    </div>
  );
}
