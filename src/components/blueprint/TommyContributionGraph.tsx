import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import rawContributionSnapshot from '../../content/github-contributions.json';
import { triggerHapticAndSound } from '../../lib/feedback';
import type { Lang } from './blueprintData';

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

interface ContributionData {
  username: string;
  fetchedAt: string;
  totalContributions: number;
  weeks: ContributionWeek[];
}

const INITIAL_DATA = rawContributionSnapshot as ContributionData;

const MONTH_LABELS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
};

const DAY_LABELS: Record<Lang, [string, string, string]> = {
  en: ['Mon', 'Wed', 'Fri'],
  id: ['Sen', 'Rab', 'Jum'],
};

const LEVEL_MOOD: Record<0 | 1 | 2 | 3 | 4, { id: string; en: string }> = {
  0: { id: 'Tommy lagi tidur siang santai', en: 'Tommy took a cozy nap' },
  1: { id: 'Tommy mulai ngulik pelan-pelan', en: 'Tommy warmed up with a quick push' },
  2: { id: 'Tommy fokus ngoding hari ini', en: 'Tommy stayed in a steady flow' },
  3: { id: 'Tommy produktif & hepi banget!', en: 'Tommy shipped a solid streak!' },
  4: { id: 'Tommy lagi on fire!!', en: 'Tommy was completely on fire!!' },
};

function formatDateLabel(dateStr: string, lang: Lang): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return dateStr;
  const [y, m, d] = parts;
  const month = MONTH_LABELS[lang][(m - 1 + 12) % 12] || '';
  return lang === 'id' ? `${d} ${month} ${y}` : `${month} ${d}, ${y}`;
}

function groupFlatDaysIntoWeeks(days: ContributionDay[]): ContributionWeek[] {
  const weeks: ContributionWeek[] = [];
  let current: ContributionDay[] = [];

  for (const day of days) {
    const dt = new Date(`${day.date}T00:00:00Z`);
    const dow = dt.getUTCDay(); // 0 = Sun
    if (dow === 0 && current.length > 0) {
      weeks.push({ days: current });
      current = [];
    }
    current.push(day);
  }
  if (current.length > 0) {
    weeks.push({ days: current });
  }
  return weeks;
}

/**
 * Shared hidden SVG <symbol> sheet for Tommy's 4 active contribution levels.
 * Keeps DOM ultra-light (1 <use> per active cell) while preserving crisp pixel art!
 */
function TommyContributionSymbols() {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="absolute w-0 h-0 overflow-hidden pointer-events-none"
    >
      <defs>
        {/* Level 1: Sleepy Warm Apricot Tommy (1–2 commits) */}
        <symbol id="tommy-contrib-l1" viewBox="0 0 18 12" shapeRendering="crispEdges">
          <rect x="1" y="1" width="3" height="2" fill="#8b694b" />
          <rect x="14" y="1" width="3" height="2" fill="#8b694b" />
          <rect x="1" y="3" width="1" height="2" fill="#8b694b" />
          <rect x="2" y="3" width="2" height="2" fill="#f7c8d2" />
          <rect x="4" y="3" width="1" height="2" fill="#8b694b" />
          <rect x="13" y="3" width="1" height="2" fill="#8b694b" />
          <rect x="14" y="3" width="2" height="2" fill="#f7c8d2" />
          <rect x="16" y="3" width="1" height="2" fill="#8b694b" />
          <rect x="1" y="5" width="1" height="6" fill="#8b694b" />
          <rect x="2" y="5" width="14" height="6" fill="#f4cf9f" />
          <rect x="5" y="5" width="8" height="1" fill="#8b694b" />
          <rect x="7" y="6" width="4" height="5" fill="#fffaf2" />
          <rect x="16" y="5" width="1" height="6" fill="#8b694b" />
          {/* Sleepy closed eyes */}
          <rect x="4" y="8" width="3" height="1" fill="#6b4e37" />
          <rect x="11" y="8" width="3" height="1" fill="#6b4e37" />
          {/* Nose */}
          <rect x="8" y="9" width="2" height="2" fill="#f4a6b8" />
        </symbol>

        {/* Level 2: Awake Default Tommy (3–5 commits) */}
        <symbol id="tommy-contrib-l2" viewBox="0 0 18 12" shapeRendering="crispEdges">
          <rect x="1" y="1" width="3" height="2" fill="#3a2a1f" />
          <rect x="14" y="1" width="3" height="2" fill="#3a2a1f" />
          <rect x="1" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="3" width="2" height="2" fill="#f4a6b8" />
          <rect x="4" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="13" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="14" y="3" width="2" height="2" fill="#f4a6b8" />
          <rect x="16" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="1" y="5" width="1" height="6" fill="#3a2a1f" />
          <rect x="2" y="5" width="4" height="6" fill="#f2a65a" />
          <rect x="5" y="5" width="8" height="1" fill="#3a2a1f" />
          <rect x="6" y="6" width="1" height="2" fill="#d98334" />
          <rect x="7" y="6" width="4" height="5" fill="#fffaf2" />
          <rect x="11" y="6" width="1" height="2" fill="#d98334" />
          <rect x="12" y="5" width="4" height="6" fill="#f2a65a" />
          <rect x="16" y="5" width="1" height="6" fill="#3a2a1f" />
          {/* Awake amber eyes */}
          <rect x="4" y="8" width="3" height="2" fill="#e9a23b" />
          <rect x="5" y="8" width="1" height="2" fill="#3a2a1f" />
          <rect x="11" y="8" width="3" height="2" fill="#e9a23b" />
          <rect x="12" y="8" width="1" height="2" fill="#3a2a1f" />
          {/* Cheeks & nose */}
          <rect x="4" y="10" width="3" height="1" fill="#fbe1c7" />
          <rect x="11" y="10" width="3" height="1" fill="#fbe1c7" />
          <rect x="8" y="10" width="2" height="2" fill="#f4a6b8" />
        </symbol>

        {/* Level 3: Happy Smiling ^ ^ Tommy (6–9 commits) */}
        <symbol id="tommy-contrib-l3" viewBox="0 0 18 12" shapeRendering="crispEdges">
          <rect x="1" y="1" width="3" height="2" fill="#3a2a1f" />
          <rect x="14" y="1" width="3" height="2" fill="#3a2a1f" />
          <rect x="1" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="3" width="2" height="2" fill="#f4a6b8" />
          <rect x="4" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="13" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="14" y="3" width="2" height="2" fill="#f4a6b8" />
          <rect x="16" y="3" width="1" height="2" fill="#3a2a1f" />
          <rect x="1" y="5" width="1" height="6" fill="#3a2a1f" />
          <rect x="2" y="5" width="4" height="6" fill="#e88946" />
          <rect x="5" y="5" width="8" height="1" fill="#3a2a1f" />
          <rect x="6" y="6" width="1" height="2" fill="#c8682c" />
          <rect x="7" y="6" width="4" height="5" fill="#fffaf2" />
          <rect x="11" y="6" width="1" height="2" fill="#c8682c" />
          <rect x="12" y="5" width="4" height="6" fill="#e88946" />
          <rect x="16" y="5" width="1" height="6" fill="#3a2a1f" />
          {/* Happy ^ ^ eyes */}
          <rect x="5" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="12" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="13" y="9" width="1" height="1" fill="#3a2a1f" />
          {/* Rosy cheeks & nose */}
          <rect x="4" y="10" width="3" height="1" fill="#fda4af" />
          <rect x="11" y="10" width="3" height="1" fill="#fda4af" />
          <rect x="8" y="10" width="2" height="2" fill="#f4a6b8" />
        </symbol>

        {/* Level 4: On-Fire Terracotta + Golden Sparkle Tommy (10+ commits) */}
        <symbol id="tommy-contrib-l4" viewBox="0 0 18 13" shapeRendering="crispEdges">
          {/* Golden Pixel Sparkle Crown */}
          <rect x="8" y="0" width="2" height="1" fill="#f59e0b" />
          <rect x="7" y="1" width="4" height="1" fill="#fbbf24" />
          <rect x="8" y="2" width="2" height="1" fill="#f59e0b" />
          {/* Ears */}
          <rect x="1" y="2" width="3" height="2" fill="#3a2a1f" />
          <rect x="14" y="2" width="3" height="2" fill="#3a2a1f" />
          <rect x="1" y="4" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="4" width="2" height="2" fill="#f4a6b8" />
          <rect x="4" y="4" width="1" height="2" fill="#3a2a1f" />
          <rect x="13" y="4" width="1" height="2" fill="#3a2a1f" />
          <rect x="14" y="4" width="2" height="2" fill="#f4a6b8" />
          <rect x="16" y="4" width="1" height="2" fill="#3a2a1f" />
          {/* Terracotta Tabby Face */}
          <rect x="1" y="6" width="1" height="6" fill="#3a2a1f" />
          <rect x="2" y="6" width="4" height="6" fill="#d96b43" />
          <rect x="5" y="6" width="8" height="1" fill="#3a2a1f" />
          <rect x="6" y="7" width="1" height="2" fill="#b44f2c" />
          <rect x="7" y="7" width="4" height="5" fill="#fffaf2" />
          <rect x="11" y="7" width="1" height="2" fill="#b44f2c" />
          <rect x="12" y="6" width="4" height="6" fill="#d96b43" />
          <rect x="16" y="6" width="1" height="6" fill="#3a2a1f" />
          {/* Joyful ^ ^ eyes */}
          <rect x="5" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="12" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="13" y="10" width="1" height="1" fill="#3a2a1f" />
          {/* Bright rosy cheeks & nose */}
          <rect x="4" y="11" width="3" height="1" fill="#fb7185" />
          <rect x="11" y="11" width="3" height="1" fill="#fb7185" />
          <rect x="8" y="11" width="2" height="2" fill="#f4a6b8" />
        </symbol>
      </defs>
    </svg>
  );
}

const TILE_BG_BY_LEVEL: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-neutral-100/95 dark:bg-neutral-800/55 border-black/[0.045] dark:border-white/[0.05] hover:border-neutral-300 dark:hover:border-neutral-600',
  1: 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/75 dark:border-amber-900/55 hover:border-amber-400 dark:hover:border-amber-600',
  2: 'bg-orange-50 dark:bg-orange-950/45 border-orange-200/90 dark:border-orange-800/65 hover:border-orange-400 dark:hover:border-orange-500',
  3: 'bg-orange-100/95 dark:bg-orange-900/55 border-orange-300/90 dark:border-orange-700/75 hover:border-orange-500 dark:hover:border-orange-400',
  4: 'bg-amber-100 dark:bg-amber-900/60 border-amber-400/90 dark:border-amber-600/80 shadow-[0_2px_8px_-3px_rgba(217,107,67,0.45)] hover:border-amber-500 dark:hover:border-amber-400',
};

export function TommyContributionGraph({ lang }: { lang: Lang }) {
  const [data, setData] = useState<ContributionData>(INITIAL_DATA);
  const [range, setRange] = useState<'6m' | '1y'>('6m');
  const [selectedDay, setSelectedDay] = useState<ContributionDay | null>(null);
  const [hoveredLevel, setHoveredLevel] = useState<0 | 1 | 2 | 3 | 4 | null>(null);
  const [isLiveSynced, setIsLiveSynced] = useState(false);
  const scrollWrapRef = useRef<HTMLDivElement>(null);

  // Silent live refresh from public GitHub contributions mirror so future commits appear automatically
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    fetch('https://github-contributions-api.jogruber.de/v4/ravaelchessario24?y=last', {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json || !Array.isArray(json.contributions)) return;
        const flat: ContributionDay[] = json.contributions.map(
          (item: { date: string; count: number; level: number }) => ({
            date: String(item.date),
            count: Number(item.count) || 0,
            level: Math.max(0, Math.min(4, Number(item.level) || 0)) as 0 | 1 | 2 | 3 | 4,
          }),
        );
        if (flat.length < 30) return;
        const total =
          typeof json.total?.lastYear === 'number'
            ? json.total.lastYear
            : flat.reduce((acc, d) => acc + d.count, 0);
        setData({
          username: 'ravaelchessario24',
          fetchedAt: new Date().toISOString().slice(0, 10),
          totalContributions: total,
          weeks: groupFlatDaysIntoWeeks(flat),
        });
        setIsLiveSynced(true);
      })
      .catch(() => {
        // Silently keep bundled real GitHub snapshot
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const visibleWeeks = useMemo(() => {
    const all = data.weeks;
    return range === '6m' ? all.slice(-24) : all;
  }, [data.weeks, range]);

  // Keep the latest weeks (right side) scrolled into view on mobile or 1Y view
  useEffect(() => {
    const el = scrollWrapRef.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
  }, [range, visibleWeeks.length]);

  const stats = useMemo(() => {
    const flat = visibleWeeks.flatMap((w) => w.days);
    const total = flat.reduce((sum, d) => sum + d.count, 0);
    const activeDays = flat.filter((d) => d.count > 0).length;
    let peakDay: ContributionDay | null = null;
    for (const d of flat) {
      if (!peakDay || d.count > peakDay.count) peakDay = d;
    }
    return { total, activeDays, peakDay };
  }, [visibleWeeks]);

  // Compute crisp month labels positioned above the first week each month starts
  const monthHeaders = useMemo(() => {
    const headers: { colIndex: number; label: string }[] = [];
    let lastMonth = -1;
    visibleWeeks.forEach((week, idx) => {
      // Use the majority/middle day of the week so a single trailing day of a prior month doesn't hijack the label
      const repDay = week.days[Math.min(3, week.days.length - 1)] || week.days[0];
      if (!repDay) return;
      const monthNum = Number(repDay.date.slice(5, 7));
      if (monthNum !== lastMonth) {
        if (headers.length === 0 || idx - headers[headers.length - 1].colIndex >= 2) {
          headers.push({
            colIndex: idx,
            label: MONTH_LABELS[lang][(monthNum - 1 + 12) % 12] || '',
          });
        }
        lastMonth = monthNum;
      }
    });
    return headers;
  }, [visibleWeeks, lang]);

  const isCompactYear = range === '1y';
  const cellSizeClass = isCompactYear
    ? 'w-[13px] h-[13px] sm:w-[14px] sm:h-[14px] rounded-[3.5px]'
    : 'w-[18px] h-[18px] sm:w-[19px] sm:h-[19px] rounded-[5px]';
  const colGapClass = isCompactYear ? 'gap-[3px]' : 'gap-[3.5px]';
  const colStepPx = isCompactYear ? 17 : 22.5;
  const activeDayToShow = selectedDay ?? stats.peakDay;

  return (
    <div
      data-tommy-contributions="true"
      className="relative rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/45 p-4 sm:p-5 overflow-hidden"
    >
      <TommyContributionSymbols />

      {/* Top Editorial Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <p className="text-[22px] sm:text-[24px] font-bold tracking-[-0.03em] leading-none text-neutral-950 dark:text-neutral-50 tabular-nums">
            {stats.total}
          </p>
          <span className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400">
            {range === '6m'
              ? lang === 'id'
                ? 'kontribusi dalam 6 bulan terakhir'
                : 'contributions in the last 6 months'
              : lang === 'id'
                ? 'kontribusi dalam setahun terakhir'
                : 'contributions in the last year'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* 6M / 1Y Clean Apple Segmented Switch */}
          <div
            role="tablist"
            aria-label={lang === 'id' ? 'Rentang waktu kontribusi' : 'Contribution timeframe'}
            className="inline-flex items-center p-[2.5px] rounded-full bg-neutral-100 dark:bg-neutral-800/90 border border-neutral-200/90 dark:border-neutral-700/80 text-[10.5px] font-mono"
          >
            {(['6m', '1y'] as const).map((opt) => {
              const active = range === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-contrib-range={opt}
                  onClick={() => {
                    if (range !== opt) {
                      triggerHapticAndSound('switch');
                      setRange(opt);
                      setSelectedDay(null);
                    }
                  }}
                  className={`px-2.5 py-[3px] rounded-full uppercase transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 font-semibold shadow-2xs'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <a
            href="https://github.com/ravaelchessario24"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900 text-[11px] font-mono text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
          >
            <FaGithub className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">@ravaelchessario24</span>
            <ArrowUpRight className="w-3 h-3 shrink-0 opacity-65" />
          </a>
        </div>
      </div>

      {/* Main Tommy Contribution Matrix */}
      <div className="mt-4 flex items-start gap-2">
        {/* Fixed Weekday Gutter (Mon / Wed / Fri) — never overlaps scrolled columns on mobile */}
        <div
          aria-hidden="true"
          className="flex flex-col shrink-0 w-[22px] select-none"
        >
          {/* Spacer aligned with Month Labels row */}
          <div className="h-4 mb-1.5" />
          <div
            className={`flex flex-col ${colGapClass} text-[9.5px] font-mono text-neutral-400 dark:text-neutral-500 pt-[1px]`}
          >
            <span className={isCompactYear ? 'h-[13px] sm:h-[14px]' : 'h-[18px] sm:h-[19px]'} />
            <span
              className={`${
                isCompactYear ? 'h-[13px] sm:h-[14px] leading-[14px]' : 'h-[18px] sm:h-[19px] leading-[19px]'
              }`}
            >
              {DAY_LABELS[lang][0]}
            </span>
            <span className={isCompactYear ? 'h-[13px] sm:h-[14px]' : 'h-[18px] sm:h-[19px]'} />
            <span
              className={`${
                isCompactYear ? 'h-[13px] sm:h-[14px] leading-[14px]' : 'h-[18px] sm:h-[19px] leading-[19px]'
              }`}
            >
              {DAY_LABELS[lang][1]}
            </span>
            <span className={isCompactYear ? 'h-[13px] sm:h-[14px]' : 'h-[18px] sm:h-[19px]'} />
            <span
              className={`${
                isCompactYear ? 'h-[13px] sm:h-[14px] leading-[14px]' : 'h-[18px] sm:h-[19px] leading-[19px]'
              }`}
            >
              {DAY_LABELS[lang][2]}
            </span>
            <span className={isCompactYear ? 'h-[13px] sm:h-[14px]' : 'h-[18px] sm:h-[19px]'} />
          </div>
        </div>

        {/* Scrollable Month Header + Weeks Matrix */}
        <div
          ref={scrollWrapRef}
          className="flex-1 min-w-0 overflow-x-auto pb-1.5 [scrollbar-width:thin]"
        >
          <div className="inline-flex flex-col min-w-max">
            {/* Month Labels Row */}
            <div className="relative h-4 mb-1.5">
              {monthHeaders.map((m) => (
                <span
                  key={`${m.colIndex}-${m.label}`}
                  style={{
                    left: `${m.colIndex * colStepPx}px`,
                  }}
                  className="absolute top-0 text-[10px] font-mono text-neutral-400 dark:text-neutral-500 select-none"
                >
                  {m.label}
                </span>
              ))}
            </div>

            {/* Weeks Columns */}
            <div className={`flex ${colGapClass}`}>
              {visibleWeeks.map((week, wIdx) => {
                // Pad leading/trailing weeks so days always align to Sun(0)..Sat(6)
                const slots: (ContributionDay | null)[] = Array(7).fill(null);
                  week.days.forEach((d) => {
                    const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();
                    slots[dow] = d;
                  });

                  return (
                    <div key={wIdx} className={`flex flex-col ${colGapClass}`}>
                      {slots.map((day, dIdx) => {
                        if (!day) {
                          return (
                            <span
                              key={`empty-${wIdx}-${dIdx}`}
                              aria-hidden="true"
                              className={`${cellSizeClass} opacity-0 pointer-events-none`}
                            />
                          );
                        }

                        const isSelected = selectedDay?.date === day.date;
                        const dimmed = hoveredLevel !== null && hoveredLevel !== day.level;

                        return (
                          <button
                            key={day.date}
                            type="button"
                            data-contrib-day={day.date}
                            data-contrib-level={day.level}
                            aria-label={`${day.count} ${
                              lang === 'id' ? 'kontribusi pada' : 'contributions on'
                            } ${formatDateLabel(day.date, lang)}`}
                            onMouseEnter={() => setSelectedDay(day)}
                            onFocus={() => setSelectedDay(day)}
                            onClick={() => {
                              triggerHapticAndSound('tap');
                              setSelectedDay(day);
                            }}
                            className={`relative inline-flex items-center justify-center border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${cellSizeClass} ${
                              TILE_BG_BY_LEVEL[day.level]
                            } ${
                              isSelected
                                ? 'scale-[1.28] z-20 ring-1.5 ring-neutral-900/60 dark:ring-white/75'
                                : 'hover:scale-[1.24] hover:z-10'
                            } ${dimmed ? 'opacity-20 scale-[0.92]' : 'opacity-100'}`}
                          >
                            {day.level > 0 && (
                              <svg
                                viewBox={day.level === 4 ? '0 0 18 13' : '0 0 18 12'}
                                className={
                                  isCompactYear
                                    ? 'w-[10px] h-[8px] sm:w-[11px] sm:h-[9px]'
                                    : 'w-[14px] h-[11px] sm:w-[15px] sm:h-[12px]'
                                }
                                aria-hidden="true"
                              >
                                <use href={`#tommy-contrib-l${day.level}`} />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Telemetry Bar + Interactive Tommy Legend */}
      <div className="mt-3.5 pt-3 border-t border-neutral-200/80 dark:border-neutral-800/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {/* Left: Natural Conversational Day Readout */}
        <div
          data-contrib-inspector="true"
          className="inline-flex items-center gap-2.5 min-w-0 text-[12px] text-neutral-600 dark:text-neutral-400"
        >
          {activeDayToShow ? (
            <>
              <span
                className={`w-[24px] h-[24px] rounded-[6px] border inline-flex items-center justify-center shrink-0 ${
                  TILE_BG_BY_LEVEL[activeDayToShow.level]
                }`}
              >
                {activeDayToShow.level > 0 ? (
                  <svg
                    viewBox={activeDayToShow.level === 4 ? '0 0 18 13' : '0 0 18 12'}
                    className="w-[17px] h-[13px] tommy-smile-bob"
                    aria-hidden="true"
                  >
                    <use href={`#tommy-contrib-l${activeDayToShow.level}`} />
                  </svg>
                ) : (
                  <span className="text-[9px] font-mono text-neutral-400">zZ</span>
                )}
              </span>
              <span className="truncate leading-snug">
                <span className="font-semibold text-neutral-950 dark:text-neutral-100 tabular-nums">
                  {activeDayToShow.count === 0
                    ? lang === 'id'
                      ? 'Tidak ada kontribusi'
                      : 'No contributions'
                    : `${activeDayToShow.count} ${
                        lang === 'id'
                          ? 'kontribusi'
                          : activeDayToShow.count === 1
                            ? 'contribution'
                            : 'contributions'
                      }`}
                </span>{' '}
                <span>
                  {lang === 'id' ? 'pada' : 'on'} {formatDateLabel(activeDayToShow.date, lang)}
                </span>
                <span className="hidden md:inline text-neutral-400 dark:text-neutral-500">
                  {'. '}
                  {LEVEL_MOOD[activeDayToShow.level][lang]}
                </span>
              </span>
            </>
          ) : (
            <span className="text-[11.5px] text-neutral-400">
              {lang === 'id'
                ? 'Arahkan kursor atau ketuk Tommy untuk detail harian'
                : 'Hover or tap any Tommy to inspect daily commits'}
            </span>
          )}
        </div>

        {/* Right: Interactive 5-Level Tommy Legend (Hover or focus to filter level) */}
        <div
          className="inline-flex items-center gap-1.5 text-[10.5px] text-neutral-400 dark:text-neutral-500 shrink-0 select-none"
          onMouseLeave={() => setHoveredLevel(null)}
        >
          <span>{lang === 'id' ? 'Santai' : 'Rest'}</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onMouseEnter={() => setHoveredLevel(lvl)}
              onFocus={() => setHoveredLevel(lvl)}
              onBlur={() => setHoveredLevel(null)}
              onClick={() => {
                triggerHapticAndSound('tap');
                setHoveredLevel((prev) => (prev === lvl ? null : lvl));
              }}
              aria-label={`Highlight contribution level ${lvl}`}
              title={LEVEL_MOOD[lvl][lang]}
              className={`w-[18px] h-[18px] rounded-[4.5px] border inline-flex items-center justify-center transition-transform duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${
                TILE_BG_BY_LEVEL[lvl]
              } ${hoveredLevel === lvl ? 'scale-125 ring-1 ring-neutral-900/50 dark:ring-white/60' : 'hover:scale-110'}`}
            >
              {lvl > 0 && (
                <svg
                  viewBox={lvl === 4 ? '0 0 18 13' : '0 0 18 12'}
                  className="w-[14px] h-[11px]"
                  aria-hidden="true"
                >
                  <use href={`#tommy-contrib-l${lvl}`} />
                </svg>
              )}
            </button>
          ))}
          <span>{lang === 'id' ? 'On fire' : 'On fire'}</span>
          {isLiveSynced && (
            <span
              title="Synced live from GitHub"
              className="ml-1 w-1.5 h-1.5 rounded-full bg-emerald-500/85 inline-block"
            />
          )}
        </div>
      </div>
    </div>
  );
}
