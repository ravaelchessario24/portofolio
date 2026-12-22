import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '../../lib/content';
import { triggerHapticAndSound } from '../../lib/feedback';
import { dashedX } from './BlueprintHelpers';

interface ProfileCatPetProps {
  lang: Lang;
  introReady?: boolean;
  variant?: 'default' | 'habitat' | 'pill-top';
}

type CatMode = 'home' | 'running' | 'sitting' | 'returning' | 'dizzy' | 'supersaiyan' | 'stealing';
type CatExpression =
  | 'neutral'
  | 'happy'
  | 'love'
  | 'curious'
  | 'mischievous'
  | 'sleepy'
  | 'excited'
  | 'dizzy'
  | 'angry'
  | 'supersaiyan'
  | 'stealing';

interface DialogueEntry {
  text: string;
  expr: CatExpression;
  kind?: 'trivia-prompt';
}

// Spoken ONLY when Tommy is resting at his home nest (no unprompted daily-life spoilers; zero emojis)
const HOME_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Aku Tommy, kamu siapa?', expr: 'happy' },
    { text: 'Ingin tahu keseharian Ravael?', expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Belai aku...', expr: 'curious' },
    { text: 'Psst, coba ketuk lukisan di atas deh', expr: 'mischievous' },
    { text: 'Nyaman banget rebahan di sarangku', expr: 'sleepy' },
    { text: 'Gerakin kursor kalau mau ditemenin!', expr: 'excited' },
    { text: 'Putar piringan di kiri kalau terasa sepi', expr: 'happy' },
    { text: 'Udah lihat wajahku di grafik GitHub belum?', expr: 'excited' },
    { text: 'Cek bahan bakar es kopi: aman terkendali', expr: 'curious' },
    { text: 'Ingin tahu keseharian Ravael?', expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Coba puter-puter kursor dekat aku... eh jangan deh', expr: 'mischievous' },
    { text: 'Hoam... hangatnya di sarangku', expr: 'sleepy' },
    { text: 'Box box! Pit stop dulu buat rebahan', expr: 'happy' },
    { text: 'Ketuk ikon cari di atas buat lompat cepat', expr: 'curious' },
  ],
  en: [
    { text: "I'm Tommy, what's your name?", expr: 'happy' },
    { text: "Want to know Ravael's daily life?", expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Pet me...', expr: 'curious' },
    { text: 'Psst, tap the painting above for a surprise', expr: 'mischievous' },
    { text: 'So cozy resting in my nest', expr: 'sleepy' },
    { text: 'Move your cursor if you want company!', expr: 'excited' },
    { text: 'Spin the vinyl on the left if it feels too quiet', expr: 'happy' },
    { text: 'Have you seen my faces on the GitHub graph?', expr: 'excited' },
    { text: 'Iced coffee fuel check: still running', expr: 'curious' },
    { text: "Want to know Ravael's daily life?", expr: 'mischievous', kind: 'trivia-prompt' },
    { text: "Try spinning your cursor around me... or don't", expr: 'mischievous' },
    { text: 'Yawn... nice and warm in my spot', expr: 'sleepy' },
    { text: 'Box box! Pit stop for a quick stretch', expr: 'happy' },
    { text: 'Tap Search anytime to jump anywhere fast', expr: 'curious' },
  ],
};

// Spoken ONLY while the cursor is actively moving & Tommy is running along
const RUNNING_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Aku ikut jalan-jalan ya', expr: 'excited' },
    { text: 'Eh, kamu mau ke mana?', expr: 'curious' },
    { text: 'Tungguin aku dong', expr: 'excited' },
    { text: 'Asik jalan-jalan bareng kamu!', expr: 'happy' },
  ],
  en: [
    { text: "I'll tag along with you", expr: 'excited' },
    { text: 'Hey, where are you going?', expr: 'curious' },
    { text: 'Wait up for me', expr: 'excited' },
    { text: 'Yay, going for a walk together!', expr: 'happy' },
  ],
};

// Spoken when Tommy is sitting calmly beside the stopped cursor (asks first before revealing Ravael's daily life)
const SITTING_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Ingin tahu keseharian Ravael?', expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Belai aku...', expr: 'curious' },
    { text: 'SQL-nya jangan lupa di-run di bawah!', expr: 'excited' },
    { text: 'Aku duduk nemenin di sini ya', expr: 'happy' },
    { text: 'Santai aja, lihat-lihat dulu', expr: 'sleepy' },
    { text: 'Klik kartu proyek buat lihat detail lengkapnya', expr: 'curious' },
    { text: 'Nongkrong dulu di sebelah kursor kamu', expr: 'happy' },
    { text: 'Ingin tahu keseharian Ravael?', expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Masih melek kok... kayaknya', expr: 'sleepy' },
  ],
  en: [
    { text: "Want to know Ravael's daily life?", expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Pet me...', expr: 'curious' },
    { text: "Don't forget to run the SQL query below!", expr: 'excited' },
    { text: "I'll sit right here with you", expr: 'happy' },
    { text: 'No rush, take your time looking around', expr: 'sleepy' },
    { text: 'Click any project card for the full breakdown', expr: 'curious' },
    { text: 'Just hanging out beside your cursor', expr: 'happy' },
    { text: "Want to know Ravael's daily life?", expr: 'mischievous', kind: 'trivia-prompt' },
    { text: 'Still awake... mostly', expr: 'sleepy' },
  ],
};

// Revealed ONLY when the visitor clicks Tommy while he asks "Ingin tahu keseharian Ravael?" (or keeps clicking during the reveal)
const RAVAEL_TRIVIA_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Dia suka banget nonton F1', expr: 'mischievous' },
    { text: 'Artis kesukaannya itu LANY', expr: 'mischievous' },
    { text: 'Kadang dia sepedaan jam 3 pagi...', expr: 'mischievous' },
    { text: 'Katanya sebentar ngulik data, taunya sampe malem', expr: 'mischievous' },
    { text: 'Folder biru di bawah banyak foto dia lho', expr: 'mischievous' },
    { text: 'Jangan bilang Ravael ya aku bocorin ini', expr: 'mischievous' },
  ],
  en: [
    { text: "He's really into watching F1", expr: 'mischievous' },
    { text: 'His favorite band is LANY', expr: 'mischievous' },
    { text: 'Sometimes he goes biking at 3 a.m...', expr: 'mischievous' },
    { text: 'Says he will check data for 5 mins, stays till night', expr: 'mischievous' },
    { text: 'That blue folder below has his photo stash', expr: 'mischievous' },
    { text: "Don't tell Ravael I spilled this", expr: 'mischievous' },
  ],
};

const PET_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Purrr... makasih udah dibelai!', expr: 'love' },
    { text: 'Meow, nyaman banget', expr: 'love' },
    { text: 'Hehe geli... belai lagi dong!', expr: 'happy' },
    { text: 'Senangnya ada tamu baik', expr: 'love' },
  ],
  en: [
    { text: 'Purrr... thanks for the pets!', expr: 'love' },
    { text: 'Meow, that feels so cozy', expr: 'love' },
    { text: 'Hehe that tickles... more pets!', expr: 'happy' },
    { text: 'Yay, my favorite visitor', expr: 'love' },
  ],
};

// Spin 1: cute dizzy "cukup..."
const DIZZY_CUTE_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Uwaa pusing... cukup kak, cukup', expr: 'dizzy' },
    { text: 'Aduh cukup... muter-muter terus nih', expr: 'dizzy' },
  ],
  en: [
    { text: 'Whoa dizzy... enough, enough please', expr: 'dizzy' },
    { text: 'Oof enough... everything is spinning', expr: 'dizzy' },
  ],
};

// Spin 2 & 3: cute pouting / angry warning before Super Saiyan peak
const DIZZY_ANGRY_CUTE_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Hmph! Jail banget sih! Aku ngambek nih!', expr: 'angry' },
    { text: 'Cukup ih!! Jangan diputer terus, nanti aku berubah lho!', expr: 'angry' },
  ],
  en: [
    { text: "Hmph! Stop teasing me! I'm pouting now!", expr: 'angry' },
    { text: "Enough!! Keep spinning and I'm gonna power up!", expr: 'angry' },
  ],
};

// Spin 4+ (PEAK!): SUPER SAIYAN TOMMY!
const SUPERSAIYAN_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'HAAAA!! Kursor kamu udah kelewatan!', expr: 'supersaiyan' },
    { text: 'Mode Super Saiyan aktif!! Jangan macem-macem!', expr: 'supersaiyan' },
    { text: 'Power level Tommy udah lewat 9000!', expr: 'supersaiyan' },
  ],
  en: [
    { text: 'HAAAA!! That cursor went too far!', expr: 'supersaiyan' },
    { text: "Super Saiyan mode activated!! Don't test me!", expr: 'supersaiyan' },
    { text: "Tommy's power level is over 9000!", expr: 'supersaiyan' },
  ],
};

const SUPERSAIYAN_COOLDOWN_LINE: Record<Lang, DialogueEntry> = {
  id: { text: 'Huft... capek juga berubah jadi Super Saiyan', expr: 'sleepy' },
  en: { text: 'Phew... going Super Saiyan is tiring', expr: 'sleepy' },
};

// Spin 5+ (KASIH PAHAM!): Tommy steals & hides their real cursor and runs off with it in his mouth!
const STEAL_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Kursor kamu aku sita dulu! Biar jera!', expr: 'stealing' },
    { text: 'Cari kursornya? Nih lagi aku gigit, wlee!', expr: 'stealing' },
    { text: 'Masih jahil juga? Kursornya aku tahan ya!', expr: 'stealing' },
  ],
  en: [
    { text: 'Your cursor is confiscated! Learn your lesson!', expr: 'stealing' },
    { text: "Looking for your cursor? It's in my mouth!", expr: 'stealing' },
    { text: 'Still teasing me? Holding your cursor hostage!', expr: 'stealing' },
  ],
};

const STEAL_RETURN_LINE: Record<Lang, DialogueEntry> = {
  id: { text: 'Nih aku balikin... jangan jahil lagi ya', expr: 'mischievous' },
  en: { text: 'Here, take it back... behave next time', expr: 'mischievous' },
};

const RETURN_LINE: Record<Lang, DialogueEntry> = {
  id: { text: 'Aku balik ke sarangku dulu ya', expr: 'sleepy' },
  en: { text: 'Heading back to my nest now', expr: 'sleepy' },
};

const LOADER_GUARD_MS = 2450; // Stay still at home while BlueprintLoader aligns 1:1
const LEAVE_HOME_DELAY_MS = 650; // Gentle delay before leaving home
const CHASE_DELAY_MS = 600; // Polite pause before following a far-away cursor
const SIT_RETURN_IDLE_MS = 10_000; // Return home after > 10 seconds of sitting
const DIZZY_DURATION_MS = 3300; // Sprawled dizzy / pouting recovery duration
const SUPERSAIYAN_DURATION_MS = 5200; // Peak Super Saiyan transformation duration
const STEAL_DURATION_MS = 5500; // Cursor confiscation duration (always auto-restores cleanly!)
const SPIN_COOLDOWN_AFTER_RECOVERY_MS = 1100; // Short pause after recovery so teasing smoothly escalates
const STOP_SIT_RADIUS_PX = 115; // Stop & sit once within 115px so Tommy never blocks content under cursor
const FAR_CHASE_RADIUS_PX = 245; // Stay calmly seated while cursor is nearby; only follow when >= 245px away

/* ============================================================================
   ANIMATED PIXEL-ART EXPRESSION EMOTES (Replaces Chat Bubble Emojis!)
   ============================================================================ */
function PixelEmoteOverlay({
  expression,
  emoteAlt,
  compact = false,
}: {
  expression: CatExpression;
  emoteAlt: boolean;
  compact?: boolean;
}) {
  if (
    expression === 'neutral' ||
    expression === 'dizzy' ||
    expression === 'angry' ||
    expression === 'supersaiyan' ||
    expression === 'stealing'
  ) {
    return null;
  }

  const liftY = emoteAlt ? -2 : 0;

  return (
    <svg
      viewBox="0 0 12 10"
      width={compact ? 20 : 22}
      height={compact ? 16 : 18}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-visible transition-transform duration-150 z-20 ${
        compact ? '-right-[18px] -top-[2px]' : '-right-[14px] top-[1px]'
      }`}
      style={{ transform: `translateY(${liftY}px)` }}
    >
      {/* LOVE: Crisp Pixel Pink/Rose Heart */}
      {expression === 'love' && (
        <>
          <rect x="2" y="2" width="2" height="1" fill="#fb7185" />
          <rect x="6" y="2" width="2" height="1" fill="#fb7185" />
          <rect x="1" y="3" width="4" height="2" fill="#f43f5e" />
          <rect x="5" y="3" width="4" height="2" fill="#f43f5e" />
          <rect x="2" y="3" width="1" height="1" fill="#fda4af" />
          <rect x="2" y="5" width="6" height="1" fill="#e11d48" />
          <rect x="3" y="6" width="4" height="1" fill="#e11d48" />
          <rect x="4" y="7" width="2" height="1" fill="#be123c" />
        </>
      )}

      {/* HAPPY: Twinkling Golden Pixel Sparkles */}
      {expression === 'happy' &&
        (emoteAlt ? (
          <>
            <rect x="5" y="1" width="1" height="5" fill="#f59e0b" />
            <rect x="3" y="3" width="5" height="1" fill="#f59e0b" />
            <rect x="5" y="3" width="1" height="1" fill="#fef08a" />
            <rect x="9" y="6" width="1" height="3" fill="#fbbf24" />
            <rect x="8" y="7" width="3" height="1" fill="#fbbf24" />
          </>
        ) : (
          <>
            <rect x="5" y="2" width="1" height="3" fill="#fbbf24" />
            <rect x="4" y="3" width="3" height="1" fill="#fbbf24" />
            <rect x="9" y="5" width="1" height="5" fill="#f59e0b" />
            <rect x="7" y="7" width="5" height="1" fill="#f59e0b" />
            <rect x="9" y="7" width="1" height="1" fill="#fef08a" />
          </>
        ))}

      {/* MISCHIEVOUS: Sneaky Whisper Dots / Cheeky Gleam */}
      {expression === 'mischievous' &&
        (emoteAlt ? (
          <>
            <rect x="1" y="6" width="2" height="2" fill="#a855f7" />
            <rect x="4" y="4" width="2" height="2" fill="#c084fc" />
            <rect x="8" y="1" width="1" height="3" fill="#f59e0b" />
            <rect x="7" y="2" width="3" height="1" fill="#f59e0b" />
          </>
        ) : (
          <>
            <rect x="1" y="7" width="2" height="2" fill="#c084fc" />
            <rect x="4" y="5" width="2" height="2" fill="#a855f7" />
            <rect x="7" y="2" width="2" height="2" fill="#fbbf24" />
          </>
        ))}

      {/* CURIOUS: Perky Pixel Question Mark */}
      {expression === 'curious' && (
        <>
          <rect x="3" y="1" width="4" height="1" fill="#d97706" />
          <rect x="2" y="2" width="2" height="1" fill="#f59e0b" />
          <rect x="6" y="2" width="2" height="2" fill="#f59e0b" />
          <rect x="4" y="4" width="2" height="2" fill="#d97706" />
          <rect x="4" y="7" width="2" height="2" fill="#d97706" />
        </>
      )}

      {/* EXCITED: Pixel Exclamation / Bouncy Music Note */}
      {expression === 'excited' &&
        (emoteAlt ? (
          <>
            <rect x="5" y="1" width="5" height="1" fill="#ea580c" />
            <rect x="5" y="2" width="1" height="5" fill="#f97316" />
            <rect x="9" y="2" width="1" height="4" fill="#f97316" />
            <rect x="3" y="6" width="3" height="2" fill="#ea580c" />
            <rect x="7" y="5" width="3" height="2" fill="#ea580c" />
          </>
        ) : (
          <>
            <rect x="3" y="1" width="2" height="5" fill="#f97316" />
            <rect x="3" y="7" width="2" height="2" fill="#ea580c" />
            <rect x="7" y="2" width="2" height="4" fill="#fbbf24" />
            <rect x="7" y="7" width="2" height="2" fill="#d97706" />
          </>
        ))}

      {/* SLEEPY: Cozy Floating Pixel Zzz */}
      {expression === 'sleepy' &&
        (emoteAlt ? (
          <>
            <rect x="2" y="5" width="3" height="1" fill="#60a5fa" />
            <rect x="3" y="6" width="1" height="1" fill="#60a5fa" />
            <rect x="2" y="7" width="3" height="1" fill="#60a5fa" />
            <rect x="6" y="1" width="4" height="1" fill="#3b82f6" />
            <rect x="8" y="2" width="1" height="1" fill="#3b82f6" />
            <rect x="7" y="3" width="1" height="1" fill="#3b82f6" />
            <rect x="6" y="4" width="4" height="1" fill="#3b82f6" />
          </>
        ) : (
          <>
            <rect x="2" y="6" width="3" height="1" fill="#93c5fd" />
            <rect x="3" y="7" width="1" height="1" fill="#93c5fd" />
            <rect x="2" y="8" width="3" height="1" fill="#93c5fd" />
            <rect x="6" y="2" width="4" height="1" fill="#60a5fa" />
            <rect x="8" y="3" width="1" height="1" fill="#60a5fa" />
            <rect x="7" y="4" width="1" height="1" fill="#60a5fa" />
            <rect x="6" y="5" width="4" height="1" fill="#60a5fa" />
          </>
        ))}
    </svg>
  );
}

/* ============================================================================
   PIXEL ART SPRITES (Ginger & Cream Tabby "Tommy")
   ============================================================================ */

function PeekingTommySvg({
  blinking,
  eyeDir,
  pouncing,
  expression,
  emoteAlt,
}: {
  blinking: boolean;
  eyeDir: -1 | 0 | 1;
  pouncing: boolean;
  expression: CatExpression;
  emoteAlt: boolean;
}) {
  const leftPupilX = 5 + eyeDir;
  const rightPupilX = 12 + eyeDir;
  const isHappySquint = expression === 'love' || expression === 'happy';
  const isSleepy = expression === 'sleepy';
  const isCurious = expression === 'curious';
  const isMischievous = expression === 'mischievous';
  const earTwitchY = (isCurious || isMischievous) && emoteAlt ? -1 : 0;

  return (
    <svg
      viewBox="0 0 18 11"
      width="36"
      height="22"
      shapeRendering="crispEdges"
      className={`block overflow-visible transition-transform duration-200 ${
        pouncing ? '-translate-y-1' : 'group-hover:-translate-y-[1px]'
      }`}
    >
      {/* Ear Tips */}
      <rect x="1" y="0" width="3" height="2" fill="#3a2a1f" />
      <rect x="14" y={earTwitchY} width="3" height="2" fill="#3a2a1f" />

      {/* Pink Inner Ears */}
      <rect x="1" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="4" y="2" width="1" height="2" fill="#3a2a1f" />

      <rect x="13" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="14" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="16" y="2" width="1" height="2" fill="#3a2a1f" />

      {/* Top Head Outline */}
      <rect x="1" y="4" width="1" height="1" fill="#3a2a1f" />
      <rect x="2" y="4" width="2" height="1" fill="#f2a65a" />
      <rect x="4" y="4" width="1" height="1" fill="#f4a6b8" />
      <rect x="5" y="4" width="8" height="1" fill="#3a2a1f" />
      <rect x="13" y="4" width="1" height="1" fill="#f4a6b8" />
      <rect x="14" y="4" width="2" height="1" fill="#f2a65a" />
      <rect x="16" y="4" width="1" height="1" fill="#3a2a1f" />

      {/* Forehead + Tabby Stripes + Cream Blaze */}
      <rect x="1" y="5" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="5" width="4" height="2" fill="#f2a65a" />
      <rect x="6" y="5" width="1" height="2" fill="#d98334" />
      <rect x="7" y="5" width="4" height="2" fill="#fffaf2" />
      <rect x="11" y="5" width="1" height="2" fill="#d98334" />
      <rect x="12" y="5" width="4" height="2" fill="#f2a65a" />
      <rect x="16" y="5" width="1" height="2" fill="#3a2a1f" />

      {/* Eye Band */}
      <rect x="1" y="7" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="7" y="7" width="4" height="2" fill="#fffaf2" />
      <rect x="14" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="16" y="7" width="1" height="2" fill="#3a2a1f" />

      {isHappySquint ? (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="5" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="12" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : isMischievous ? (
        <>
          {/* Cheeky Half-Lidded Sideways Glance */}
          <rect x="4" y="7" width="3" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="2" height="1" fill="#e9a23b" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="2" height="1" fill="#e9a23b" />
          <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : blinking || isSleepy ? (
        <>
          <rect x="4" y="7" width="3" height="1" fill="#f2a65a" />
          <rect x="4" y="8" width="3" height="1" fill="#3a2a1f" />
          <rect x="11" y="7" width="3" height="1" fill="#f2a65a" />
          <rect x="11" y="8" width="3" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x={leftPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
          <rect x="11" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x={rightPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
          {(isCurious || expression === 'excited') && (
            <>
              <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
              <rect x="11" y="7" width="1" height="1" fill="#ffffff" />
            </>
          )}
        </>
      )}

      {/* Cheeks + Pink Nose + Little White Paws */}
      <rect x="1" y="9" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="2" y="10" width="2" height="1" fill="#fffaf2" />
      <rect
        x="4"
        y="9"
        width="3"
        height="2"
        fill={isHappySquint ? '#fda4af' : '#fbe1c7'}
      />
      <rect x="7" y="9" width="1" height="2" fill="#fffaf2" />
      <rect x="8" y="9" width="2" height="2" fill="#f4a6b8" />
      <rect x="10" y="9" width="1" height="2" fill="#fffaf2" />
      {isMischievous && <rect x="10" y="10" width="1" height="1" fill="#3a2a1f" />}
      <rect
        x="11"
        y="9"
        width="3"
        height="2"
        fill={isHappySquint ? '#fda4af' : '#fbe1c7'}
      />
      <rect x="14" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="14" y="10" width="2" height="1" fill="#fffaf2" />
      <rect x="16" y="9" width="1" height="2" fill="#3a2a1f" />
    </svg>
  );
}

function RunningTommySvg({
  frame,
  facingLeft,
  expression,
}: {
  frame: number;
  facingLeft: boolean;
  expression: CatExpression;
}) {
  const stride = frame % 4;
  const bounceY = stride === 0 || stride === 2 ? -1.5 : 0;
  const happyRun = expression === 'happy' || expression === 'love';

  return (
    <svg
      viewBox="0 0 24 18"
      width="48"
      height="36"
      shapeRendering="crispEdges"
      className="block overflow-visible"
      style={{
        transform: `${facingLeft ? 'scaleX(-1)' : 'scaleX(1)'} translateY(${bounceY}px)`,
      }}
    >
      {/* Ground Soft Shadow */}
      <rect x="5" y="17" width="14" height="1" fill="rgba(0,0,0,0.16)" />

      {/* Little Pixel Motion Dust Puff Behind Paws */}
      {(stride === 0 || stride === 2) && (
        <>
          <rect x="0" y="14" width="2" height="1" fill="rgba(160,160,160,0.45)" />
          <rect x="1" y="15" width="1" height="1" fill="rgba(160,160,160,0.3)" />
        </>
      )}

      {/* Animated Wagging Tail */}
      {stride === 0 || stride === 3 ? (
        <>
          <rect x="1" y="4" width="2" height="2" fill="#3a2a1f" />
          <rect x="2" y="5" width="2" height="2" fill="#f2a65a" />
          <rect x="3" y="7" width="2" height="2" fill="#d98334" />
          <rect x="4" y="8" width="2" height="2" fill="#f2a65a" />
          <rect x="1" y="6" width="1" height="2" fill="#3a2a1f" />
          <rect x="4" y="5" width="1" height="2" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="0" y="6" width="2" height="2" fill="#3a2a1f" />
          <rect x="1" y="7" width="2" height="2" fill="#f2a65a" />
          <rect x="2" y="8" width="2" height="2" fill="#d98334" />
          <rect x="4" y="9" width="2" height="2" fill="#f2a65a" />
          <rect x="3" y="7" width="2" height="1" fill="#3a2a1f" />
        </>
      )}

      {/* Torso Outline & Ginger Coat */}
      <rect x="6" y="7" width="9" height="1" fill="#3a2a1f" />
      <rect x="5" y="8" width="1" height="5" fill="#3a2a1f" />
      <rect x="6" y="8" width="9" height="4" fill="#f2a65a" />
      <rect x="8" y="8" width="2" height="3" fill="#d98334" />
      <rect x="11" y="8" width="2" height="3" fill="#d98334" />
      <rect x="7" y="12" width="9" height="2" fill="#fffaf2" />
      <rect x="6" y="13" width="9" height="1" fill="#3a2a1f" />

      {/* Head Facing Forward-Right */}
      <rect x="14" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="15" y="2" width="1" height="2" fill="#f4a6b8" />
      <rect x="19" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="19" y="2" width="1" height="2" fill="#f4a6b8" />

      <rect x="14" y="3" width="7" height="1" fill="#3a2a1f" />
      <rect x="13" y="4" width="1" height="6" fill="#3a2a1f" />
      <rect x="14" y="4" width="7" height="6" fill="#f2a65a" />
      <rect x="21" y="4" width="1" height="6" fill="#3a2a1f" />

      <rect x="16" y="4" width="2" height="2" fill="#d98334" />
      <rect x="18" y="5" width="2" height="5" fill="#fffaf2" />

      {happyRun ? (
        <>
          <rect x="16" y="6" width="2" height="1" fill="#3a2a1f" />
          <rect x="20" y="6" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="16" y="6" width="2" height="2" fill="#e9a23b" />
          <rect x="17" y="6" width="1" height="2" fill="#3a2a1f" />
          <rect x="20" y="6" width="1" height="2" fill="#3a2a1f" />
        </>
      )}
      <rect x="21" y="7" width="1" height="2" fill="#f4a6b8" />
      <rect x="15" y="8" width="3" height="2" fill={happyRun ? '#fda4af' : '#fbe1c7'} />
      <rect x="14" y="10" width="7" height="1" fill="#3a2a1f" />

      {/* 4-Frame Galloping Legs */}
      {stride === 0 && (
        <>
          <rect x="3" y="12" width="3" height="2" fill="#f2a65a" />
          <rect x="2" y="13" width="2" height="2" fill="#fffaf2" />
          <rect x="2" y="15" width="3" height="1" fill="#3a2a1f" />

          <rect x="15" y="12" width="3" height="2" fill="#f2a65a" />
          <rect x="18" y="13" width="3" height="2" fill="#fffaf2" />
          <rect x="18" y="15" width="3" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 1 && (
        <>
          <rect x="7" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="7" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="7" y="16" width="2" height="1" fill="#3a2a1f" />

          <rect x="13" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="13" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="13" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 2 && (
        <>
          <rect x="5" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="5" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="5" y="16" width="2" height="1" fill="#3a2a1f" />

          <rect x="15" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="16" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="16" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 3 && (
        <>
          <rect x="4" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="3" y="14" width="2" height="2" fill="#fffaf2" />
          <rect x="3" y="16" width="2" height="1" fill="#3a2a1f" />

          <rect x="14" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="15" y="14" width="2" height="2" fill="#fffaf2" />
          <rect x="15" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
    </svg>
  );
}

function SittingTommySvg({
  blinking,
  eyeDir,
  tailUp,
  pouncing,
  expression,
  emoteAlt,
}: {
  blinking: boolean;
  eyeDir: -1 | 0 | 1;
  tailUp: boolean;
  pouncing: boolean;
  expression: CatExpression;
  emoteAlt: boolean;
}) {
  const leftPupilX = 5 + eyeDir;
  const rightPupilX = 12 + eyeDir;
  const isHappySquint = expression === 'love' || expression === 'happy';
  const isSleepy = expression === 'sleepy';
  const isCurious = expression === 'curious';
  const isMischievous = expression === 'mischievous';
  const earTwitchY = (isCurious || isMischievous) && emoteAlt ? -1 : 0;

  return (
    <svg
      viewBox="0 0 22 20"
      width="44"
      height="40"
      shapeRendering="crispEdges"
      className={`block overflow-visible transition-transform duration-200 ${
        pouncing ? '-translate-y-1.5 scale-105' : 'hover:-translate-y-[1px]'
      }`}
    >
      {/* Ground Soft Shadow */}
      <rect x="4" y="19" width="13" height="1" fill="rgba(0,0,0,0.16)" />

      {/* Gently Swaying Tail on the Right */}
      {tailUp ? (
        <>
          <rect x="16" y="14" width="3" height="2" fill="#f2a65a" />
          <rect x="18" y="11" width="2" height="3" fill="#d98334" />
          <rect x="19" y="9" width="2" height="2" fill="#f2a65a" />
          <rect x="19" y="8" width="2" height="1" fill="#3a2a1f" />
          <rect x="21" y="9" width="1" height="3" fill="#3a2a1f" />
          <rect x="17" y="16" width="3" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="16" y="15" width="4" height="2" fill="#f2a65a" />
          <rect x="19" y="13" width="2" height="2" fill="#d98334" />
          <rect x="20" y="12" width="1" height="2" fill="#3a2a1f" />
          <rect x="16" y="17" width="4" height="1" fill="#3a2a1f" />
        </>
      )}

      {/* Ear Tips */}
      <rect x="2" y="0" width="3" height="2" fill="#3a2a1f" />
      <rect x="14" y={earTwitchY} width="3" height="2" fill="#3a2a1f" />

      {/* Pink Inner Ears */}
      <rect x="2" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="3" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="5" y="2" width="1" height="2" fill="#3a2a1f" />

      <rect x="13" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="14" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="16" y="2" width="1" height="2" fill="#3a2a1f" />

      {/* Head Outline + Forehead */}
      <rect x="2" y="4" width="1" height="6" fill="#3a2a1f" />
      <rect x="3" y="4" width="13" height="6" fill="#f2a65a" />
      <rect x="6" y="4" width="7" height="1" fill="#3a2a1f" />
      <rect x="16" y="4" width="1" height="6" fill="#3a2a1f" />

      {/* Forehead Stripes & White Blaze */}
      <rect x="6" y="5" width="1" height="2" fill="#d98334" />
      <rect x="7" y="5" width="5" height="5" fill="#fffaf2" />
      <rect x="12" y="5" width="1" height="2" fill="#d98334" />

      {/* Expressive Eyes */}
      {isHappySquint ? (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="5" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="12" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : isMischievous ? (
        <>
          <rect x="4" y="7" width="3" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="2" height="1" fill="#e9a23b" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="2" height="1" fill="#e9a23b" />
          <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : blinking || isSleepy ? (
        <>
          <rect x="4" y="7" width="3" height="1" fill="#f2a65a" />
          <rect x="4" y="8" width="3" height="1" fill="#3a2a1f" />
          <rect x="11" y="7" width="3" height="1" fill="#f2a65a" />
          <rect x="11" y="8" width="3" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x={leftPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
          <rect x="11" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x={rightPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
          {(isCurious || expression === 'excited') && (
            <>
              <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
              <rect x="11" y="7" width="1" height="1" fill="#ffffff" />
            </>
          )}
        </>
      )}

      {/* Cheeks + Pink Nose */}
      <rect x="4" y="9" width="3" height="1" fill={isHappySquint ? '#fda4af' : '#fbe1c7'} />
      <rect x="8" y="9" width="3" height="1" fill="#f4a6b8" />
      {isMischievous && <rect x="11" y="9" width="1" height="1" fill="#3a2a1f" />}
      <rect x="11" y="9" width="3" height="1" fill={isHappySquint ? '#fda4af' : '#fbe1c7'} />
      <rect x="3" y="10" width="13" height="1" fill="#3a2a1f" />

      {/* Upright Plump Sitting Body */}
      <rect x="4" y="11" width="1" height="7" fill="#3a2a1f" />
      <rect x="5" y="11" width="10" height="7" fill="#f2a65a" />
      <rect x="15" y="11" width="1" height="7" fill="#3a2a1f" />

      <rect x="5" y="13" width="2" height="1" fill="#d98334" />
      <rect x="5" y="15" width="2" height="1" fill="#d98334" />
      <rect x="13" y="13" width="2" height="1" fill="#d98334" />
      <rect x="13" y="15" width="2" height="1" fill="#d98334" />

      <rect x="7" y="11" width="6" height="5" fill="#fffaf2" />

      <rect x="6" y="17" width="3" height="2" fill="#fffaf2" />
      <rect x="10" y="17" width="3" height="2" fill="#fffaf2" />
      <rect x="5" y="18" width="10" height="1" fill="#3a2a1f" />
      <rect x="9" y="17" width="1" height="2" fill="#3a2a1f" />
    </svg>
  );
}

// Sprawled / Flopped Dizzy Tommy ("pusing dan geletak sebentar" + animated pixel anger vein & steam puffs if teased repeatedly!)
function DizzyTommySvg({
  spinTick,
  isAngryCute,
}: {
  spinTick: boolean;
  isAngryCute: boolean;
}) {
  return (
    <svg
      viewBox="0 0 26 19"
      width="52"
      height="38"
      shapeRendering="crispEdges"
      className="block overflow-visible"
    >
      <rect x="3" y="17" width="20" height="1" fill="rgba(0,0,0,0.17)" />

      {/* Orbiting Dizzy Golden Stars OR Cute Pulsing Anger Vein + Steam Puffs */}
      {isAngryCute ? (
        spinTick ? (
          <>
            <rect x="21" y="1" width="1" height="2" fill="#ef4444" />
            <rect x="24" y="1" width="1" height="2" fill="#ef4444" />
            <rect x="20" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="24" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="20" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="24" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="21" y="4" width="1" height="2" fill="#dc2626" />
            <rect x="24" y="4" width="1" height="2" fill="#dc2626" />
            <rect x="14" y="2" width="2" height="2" fill="#f8fafc" />
            <rect x="13" y="3" width="2" height="1" fill="#cbd5e1" />
          </>
        ) : (
          <>
            <rect x="21" y="0" width="1" height="2" fill="#ef4444" />
            <rect x="24" y="0" width="1" height="2" fill="#ef4444" />
            <rect x="19" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="25" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="19" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="25" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="21" y="5" width="1" height="2" fill="#dc2626" />
            <rect x="24" y="5" width="1" height="2" fill="#dc2626" />
            <rect x="13" y="0" width="2" height="2" fill="#f8fafc" />
            <rect x="15" y="1" width="1" height="1" fill="#cbd5e1" />
          </>
        )
      ) : spinTick ? (
        <>
          <rect x="15" y="1" width="2" height="2" fill="#facc15" />
          <rect x="22" y="2" width="2" height="2" fill="#fde047" />
          <rect x="19" y="0" width="1" height="1" fill="#f59e0b" />
        </>
      ) : (
        <>
          <rect x="18" y="1" width="2" height="2" fill="#facc15" />
          <rect x="14" y="2" width="2" height="2" fill="#fde047" />
          <rect x="23" y="0" width="1" height="1" fill="#f59e0b" />
        </>
      )}

      {/* Limp Tail on Left */}
      <rect x="0" y="14" width="3" height="2" fill="#f2a65a" />
      <rect x="2" y="13" width="2" height="2" fill="#d98334" />
      <rect x="4" y="13" width="2" height="2" fill="#f2a65a" />
      <rect x="0" y="16" width="5" height="1" fill="#3a2a1f" />

      {/* Little White Paws Sticking Up Limply */}
      <rect x="6" y="7" width="2" height="2" fill="#fffaf2" />
      <rect x="6" y="6" width="2" height="1" fill="#3a2a1f" />
      <rect x="12" y="7" width="2" height="2" fill="#fffaf2" />
      <rect x="12" y="6" width="2" height="1" fill="#3a2a1f" />

      {/* Sprawled Sideways Belly & Striped Ginger Torso */}
      <rect x="5" y="9" width="10" height="1" fill="#3a2a1f" />
      <rect x="4" y="10" width="1" height="6" fill="#3a2a1f" />
      <rect x="5" y="10" width="10" height="6" fill="#f2a65a" />
      <rect x="6" y="10" width="8" height="3" fill="#fffaf2" />
      <rect x="7" y="14" width="2" height="2" fill="#d98334" />
      <rect x="11" y="14" width="2" height="2" fill="#d98334" />
      <rect x="5" y="16" width="10" height="1" fill="#3a2a1f" />

      <rect x="6" y="15" width="2" height="2" fill="#fffaf2" />
      <rect x="12" y="15" width="2" height="2" fill="#fffaf2" />

      {/* Tilted Flopped Head on Right */}
      <rect x="16" y="5" width="3" height="2" fill="#3a2a1f" />
      <rect x="17" y="6" width="2" height="1" fill="#f4a6b8" />
      <rect x="22" y="6" width="3" height="2" fill="#3a2a1f" />
      <rect x="22" y="7" width="2" height="1" fill="#f4a6b8" />

      <rect x="15" y="7" width="9" height="1" fill="#3a2a1f" />
      <rect x="14" y="8" width="1" height="7" fill="#3a2a1f" />
      <rect x="15" y="8" width="9" height="7" fill="#f2a65a" />
      <rect x="24" y="8" width="1" height="7" fill="#3a2a1f" />
      <rect x="15" y="15" width="9" height="1" fill="#3a2a1f" />

      <rect x="18" y="9" width="3" height="5" fill="#fffaf2" />
      <rect x="15" y="12" width="3" height="2" fill={isAngryCute ? '#fb7185' : '#fbe1c7'} />
      <rect x="21" y="12" width="3" height="2" fill={isAngryCute ? '#fb7185' : '#fbe1c7'} />

      <rect
        x="19"
        y="13"
        width="2"
        height={isAngryCute ? 2 : 3}
        fill={isAngryCute ? '#e11d48' : '#f4a6b8'}
      />

      {isAngryCute ? (
        <>
          <rect x="16" y="9" width="2" height="1" fill="#3a2a1f" />
          <rect x="17" y="10" width="1" height="2" fill="#3a2a1f" />
          <rect x="21" y="9" width="2" height="1" fill="#3a2a1f" />
          <rect x="21" y="10" width="1" height="2" fill="#3a2a1f" />
        </>
      ) : spinTick ? (
        <>
          <rect x="16" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="17" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="16" y="11" width="1" height="1" fill="#3a2a1f" />
          <rect x="21" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="22" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="22" y="11" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="17" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="16" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="17" y="11" width="1" height="1" fill="#3a2a1f" />
          <rect x="22" y="10" width="1" height="1" fill="#3a2a1f" />
          <rect x="21" y="9" width="1" height="1" fill="#3a2a1f" />
          <rect x="21" y="11" width="1" height="1" fill="#3a2a1f" />
        </>
      )}
    </svg>
  );
}

// PEAK EASTER EGG: Super Saiyan Tommy with spiky golden hair, cyan eyes, blazing pixel aura & crackling lightning!
function SuperSaiyanTommySvg({ auraFrame }: { auraFrame: boolean }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 64, height: 56 }}>
      {/* Expanding Golden Super Saiyan Energy Shockwaves (gelombang super saiyan) */}
      <span aria-hidden="true" className="tommy-ssj-glow" />
      <span aria-hidden="true" className="tommy-ssj-ring" data-wave="1" />
      <span aria-hidden="true" className="tommy-ssj-ring" data-wave="2" />
      <span aria-hidden="true" className="tommy-ssj-ring" data-wave="3" />
      <span aria-hidden="true" className="tommy-ssj-ground" />

      {/* Levitating Shaking Pixel Super Saiyan Cat */}
      <svg
        viewBox="0 0 32 30"
        width="64"
        height="60"
        shapeRendering="crispEdges"
        className="relative z-10 block overflow-visible tommy-ssj-body"
      >
        {/* Outer Flickering Golden Pixel Flame Aura */}
        {auraFrame ? (
          <>
            <rect x="14" y="0" width="3" height="2" fill="#fef08a" />
            <rect x="11" y="1" width="9" height="2" fill="#fde047" />
            <rect x="7" y="4" width="2" height="5" fill="#facc15" />
            <rect x="22" y="3" width="2" height="6" fill="#facc15" />
            <rect x="5" y="9" width="2" height="8" fill="#fde047" />
            <rect x="24" y="10" width="2" height="8" fill="#fde047" />
            <rect x="4" y="16" width="2" height="7" fill="#f59e0b" />
            <rect x="25" y="16" width="2" height="6" fill="#f59e0b" />
            <rect x="6" y="22" width="3" height="3" fill="#fde047" />
            <rect x="22" y="22" width="3" height="3" fill="#fde047" />
            {/* Crackling Cyan Bio-Lightning Sparks */}
            <rect x="3" y="6" width="1" height="2" fill="#38bdf8" />
            <rect x="4" y="8" width="2" height="1" fill="#bae6fd" />
            <rect x="27" y="12" width="2" height="1" fill="#38bdf8" />
            <rect x="28" y="13" width="1" height="2" fill="#bae6fd" />
            <rect x="26" y="4" width="1" height="2" fill="#fef08a" />
          </>
        ) : (
          <>
            <rect x="13" y="0" width="5" height="2" fill="#fde047" />
            <rect x="9" y="2" width="13" height="2" fill="#fef08a" />
            <rect x="6" y="5" width="2" height="6" fill="#fde047" />
            <rect x="23" y="4" width="2" height="7" fill="#fde047" />
            <rect x="4" y="11" width="2" height="7" fill="#facc15" />
            <rect x="25" y="11" width="2" height="7" fill="#facc15" />
            <rect x="5" y="18" width="2" height="6" fill="#f59e0b" />
            <rect x="24" y="18" width="2" height="6" fill="#f59e0b" />
            <rect x="7" y="23" width="3" height="3" fill="#fef08a" />
            <rect x="21" y="23" width="3" height="3" fill="#fef08a" />
            {/* Crackling Cyan Bio-Lightning Sparks (Alt Frame) */}
            <rect x="26" y="6" width="1" height="2" fill="#38bdf8" />
            <rect x="27" y="8" width="2" height="1" fill="#bae6fd" />
            <rect x="2" y="14" width="2" height="1" fill="#38bdf8" />
            <rect x="3" y="15" width="1" height="2" fill="#bae6fd" />
            <rect x="5" y="3" width="1" height="2" fill="#fef08a" />
          </>
        )}

        {/* Towering Spiky Golden Super Saiyan Hair Crown! */}
        <rect x="15" y="2" width="2" height="3" fill="#fef08a" />
        <rect x="11" y="3" width="2" height="3" fill="#fde047" />
        <rect x="19" y="3" width="2" height="3" fill="#fde047" />
        <rect x="13" y="4" width="6" height="3" fill="#facc15" />
        <rect x="10" y="5" width="12" height="2" fill="#eab308" />
        <rect x="14" y="4" width="4" height="2" fill="#fef9c3" />
        <rect x="9" y="6" width="2" height="2" fill="#facc15" />
        <rect x="21" y="6" width="2" height="2" fill="#facc15" />

        {/* Glowing Super Saiyan Ears */}
        <rect x="8" y="8" width="3" height="2" fill="#854d0e" />
        <rect x="9" y="9" width="2" height="2" fill="#fde047" />
        <rect x="20" y="8" width="3" height="2" fill="#854d0e" />
        <rect x="20" y="9" width="2" height="2" fill="#fde047" />

        {/* Head Box (Supercharged Golden Coat) */}
        <rect x="9" y="10" width="13" height="1" fill="#713f12" />
        <rect x="8" y="11" width="1" height="6" fill="#713f12" />
        <rect x="9" y="11" width="13" height="6" fill="#facc15" />
        <rect x="22" y="11" width="1" height="6" fill="#713f12" />
        <rect x="9" y="17" width="13" height="1" fill="#713f12" />

        {/* Glowing Cream Blaze + Golden Fur Highlights */}
        <rect x="13" y="11" width="5" height="6" fill="#fef9c3" />

        {/* Intense Furrowed Super Saiyan Brows + Glowing Teal/Cyan Eyes */}
        <rect x="10" y="12" width="3" height="1" fill="#713f12" />
        <rect x="12" y="13" width="1" height="1" fill="#713f12" />
        <rect x="10" y="13" width="2" height="2" fill="#06b6d4" />
        <rect x="10" y="13" width="1" height="1" fill="#ecfeff" />

        <rect x="18" y="12" width="3" height="1" fill="#713f12" />
        <rect x="18" y="13" width="1" height="1" fill="#713f12" />
        <rect x="19" y="13" width="2" height="2" fill="#06b6d4" />
        <rect x="20" y="13" width="1" height="1" fill="#ecfeff" />

        {/* Power-Up Shouting Mouth ("HAAAA!!") */}
        <rect x="14" y="15" width="3" height="2" fill="#be123c" />
        <rect x="15" y="15" width="1" height="1" fill="#fda4af" />

        {/* Flared Upright Golden Tail */}
        <rect x="21" y="21" width="3" height="2" fill="#facc15" />
        <rect x="23" y="18" width="2" height="3" fill="#fde047" />
        <rect x="24" y="16" width="2" height="2" fill="#fef08a" />

        {/* Power-Up Levitating Body + Clenched Paws */}
        <rect x="10" y="18" width="1" height="7" fill="#713f12" />
        <rect x="11" y="18" width="9" height="7" fill="#facc15" />
        <rect x="20" y="18" width="1" height="7" fill="#713f12" />
        <rect x="13" y="18" width="5" height="5" fill="#fef9c3" />
        {/* Clenched Front Power Paws */}
        <rect x="8" y="20" width="2" height="2" fill="#fef9c3" />
        <rect x="21" y="20" width="2" height="2" fill="#fef9c3" />
        {/* Hovering Back Paws */}
        <rect x="11" y="25" width="3" height="2" fill="#fef9c3" />
        <rect x="17" y="25" width="3" height="2" fill="#fef9c3" />
        <rect x="11" y="27" width="3" height="1" fill="#713f12" />
        <rect x="17" y="27" width="3" height="1" fill="#713f12" />
      </svg>
    </div>
  );
}

// KASIH PAHAM EASTER EGG: Tommy running/prancing away WITH the user's stolen pixel mouse cursor in his mouth!
function StealingTommySvg({
  frame,
  facingLeft,
}: {
  frame: number;
  facingLeft: boolean;
}) {
  const stride = frame % 4;
  const bounceY = stride === 0 || stride === 2 ? -2.5 : 0;

  return (
    <svg
      viewBox="0 0 30 19"
      width="60"
      height="38"
      shapeRendering="crispEdges"
      className="block overflow-visible"
      style={{
        transform: `${facingLeft ? 'scaleX(-1)' : 'scaleX(1)'} translateY(${bounceY}px)`,
      }}
    >
      {/* Ground Soft Shadow */}
      <rect x="5" y="18" width="15" height="1" fill="rgba(0,0,0,0.18)" />

      {/* Speedy Cartoon Dust Puffs Behind Paws */}
      {(stride === 0 || stride === 2) && (
        <>
          <rect x="0" y="14" width="3" height="1" fill="rgba(160,160,160,0.55)" />
          <rect x="1" y="15" width="2" height="1" fill="rgba(160,160,160,0.38)" />
          <rect x="0" y="12" width="1" height="1" fill="rgba(160,160,160,0.4)" />
        </>
      )}

      {/* High Cocky Wagging Tail */}
      {stride === 0 || stride === 3 ? (
        <>
          <rect x="1" y="3" width="2" height="2" fill="#3a2a1f" />
          <rect x="2" y="4" width="2" height="3" fill="#f2a65a" />
          <rect x="3" y="7" width="2" height="2" fill="#d98334" />
          <rect x="4" y="8" width="2" height="2" fill="#f2a65a" />
          <rect x="1" y="5" width="1" height="2" fill="#3a2a1f" />
          <rect x="4" y="4" width="1" height="3" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="0" y="5" width="2" height="2" fill="#3a2a1f" />
          <rect x="1" y="6" width="2" height="2" fill="#f2a65a" />
          <rect x="2" y="8" width="2" height="2" fill="#d98334" />
          <rect x="4" y="9" width="2" height="2" fill="#f2a65a" />
          <rect x="3" y="6" width="2" height="1" fill="#3a2a1f" />
        </>
      )}

      {/* Torso Outline & Ginger Coat */}
      <rect x="6" y="7" width="9" height="1" fill="#3a2a1f" />
      <rect x="5" y="8" width="1" height="5" fill="#3a2a1f" />
      <rect x="6" y="8" width="9" height="4" fill="#f2a65a" />
      <rect x="8" y="8" width="2" height="3" fill="#d98334" />
      <rect x="11" y="8" width="2" height="3" fill="#d98334" />
      <rect x="7" y="12" width="9" height="2" fill="#fffaf2" />
      <rect x="6" y="13" width="9" height="1" fill="#3a2a1f" />

      {/* Head with Proud Mischievous Squinting Eyes */}
      <rect x="14" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="15" y="2" width="1" height="2" fill="#f4a6b8" />
      <rect x="19" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="19" y="2" width="1" height="2" fill="#f4a6b8" />

      <rect x="14" y="3" width="7" height="1" fill="#3a2a1f" />
      <rect x="13" y="4" width="1" height="6" fill="#3a2a1f" />
      <rect x="14" y="4" width="7" height="6" fill="#f2a65a" />
      <rect x="21" y="4" width="1" height="6" fill="#3a2a1f" />

      <rect x="16" y="4" width="2" height="2" fill="#d98334" />
      <rect x="18" y="5" width="2" height="5" fill="#fffaf2" />

      {/* Cheeky Smug Squinting Eyes (^ ^) + Rosy Cheek */}
      <rect x="16" y="6" width="2" height="1" fill="#3a2a1f" />
      <rect x="15" y="7" width="1" height="1" fill="#3a2a1f" />
      <rect x="20" y="6" width="1" height="1" fill="#3a2a1f" />
      <rect x="15" y="8" width="3" height="2" fill="#fda4af" />
      <rect x="21" y="7" width="1" height="1" fill="#f4a6b8" />
      <rect x="14" y="10" width="7" height="1" fill="#3a2a1f" />

      {/* STOLEN PIXEL MOUSE CURSOR ARROW CLENCHED IN TOMMY'S MOUTH! */}
      <g>
        {/* Black Outer Pointer Outline */}
        <rect x="21" y="5" width="1" height="10" fill="#111111" />
        <rect x="22" y="6" width="1" height="1" fill="#111111" />
        <rect x="23" y="7" width="1" height="1" fill="#111111" />
        <rect x="24" y="8" width="1" height="1" fill="#111111" />
        <rect x="25" y="9" width="1" height="1" fill="#111111" />
        <rect x="26" y="10" width="1" height="1" fill="#111111" />
        <rect x="27" y="11" width="1" height="2" fill="#111111" />
        <rect x="25" y="12" width="2" height="1" fill="#111111" />
        <rect x="24" y="13" width="1" height="2" fill="#111111" />
        <rect x="25" y="15" width="1" height="2" fill="#111111" />
        <rect x="23" y="16" width="2" height="1" fill="#111111" />
        <rect x="22" y="14" width="1" height="2" fill="#111111" />
        {/* Crisp White Inner Mouse Pointer Fill */}
        <rect x="22" y="7" width="1" height="7" fill="#ffffff" />
        <rect x="23" y="8" width="1" height="5" fill="#ffffff" />
        <rect x="24" y="9" width="1" height="4" fill="#ffffff" />
        <rect x="25" y="10" width="1" height="2" fill="#ffffff" />
        <rect x="26" y="11" width="1" height="1" fill="#ffffff" />
        <rect x="23" y="13" width="1" height="3" fill="#ffffff" />
        <rect x="24" y="15" width="1" height="1" fill="#ffffff" />
      </g>

      {/* Fast Galloping Escape Legs */}
      {stride === 0 && (
        <>
          <rect x="3" y="12" width="3" height="2" fill="#f2a65a" />
          <rect x="2" y="13" width="2" height="2" fill="#fffaf2" />
          <rect x="2" y="15" width="3" height="1" fill="#3a2a1f" />
          <rect x="15" y="12" width="3" height="2" fill="#f2a65a" />
          <rect x="18" y="13" width="3" height="2" fill="#fffaf2" />
          <rect x="18" y="15" width="3" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 1 && (
        <>
          <rect x="7" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="7" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="7" y="16" width="2" height="1" fill="#3a2a1f" />
          <rect x="13" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="13" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="13" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 2 && (
        <>
          <rect x="5" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="5" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="5" y="16" width="2" height="1" fill="#3a2a1f" />
          <rect x="15" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="16" y="15" width="2" height="1" fill="#fffaf2" />
          <rect x="16" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
      {stride === 3 && (
        <>
          <rect x="4" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="3" y="14" width="2" height="2" fill="#fffaf2" />
          <rect x="3" y="16" width="2" height="1" fill="#3a2a1f" />
          <rect x="14" y="13" width="2" height="2" fill="#f2a65a" />
          <rect x="15" y="14" width="2" height="2" fill="#fffaf2" />
          <rect x="15" y="16" width="2" height="1" fill="#3a2a1f" />
        </>
      )}
    </svg>
  );
}

export function ProfileCatPet({
  lang,
  introReady = true,
  variant = 'default',
}: ProfileCatPetProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const homeCatRef = useRef<HTMLButtonElement>(null);
  const roamWrapRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<CatMode>('home');
  const [expression, setExpression] = useState<CatExpression>(introReady ? 'happy' : 'neutral');
  const [facingLeft, setFacingLeft] = useState(false);
  const [runFrame, setRunFrame] = useState(0);
  const [tailUp, setTailUp] = useState(false);
  const [spinTick, setSpinTick] = useState(false);
  const [emoteAlt, setEmoteAlt] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [eyeDir, setEyeDir] = useState<-1 | 0 | 1>(0);
  const [pouncing, setPouncing] = useState(false);
  const [dizzyCount, setDizzyCount] = useState(0);
  const [stealSecsLeft, setStealSecsLeft] = useState(0);

  const [bubbleText, setBubbleText] = useState<string>(lang === 'id' ? 'Halo!' : 'Hi!');
  const [showBubble, setShowBubble] = useState<boolean>(false);
  const [bubbleAlign, setBubbleAlign] = useState<'left' | 'center' | 'right'>('center');
  const [bubbleBelow, setBubbleBelow] = useState<boolean>(false);
  const [triviaStage, setTriviaStage] = useState<'idle' | 'prompt' | 'revealing'>('idle');

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;
  const introReadyRef = useRef<boolean>(introReady);
  introReadyRef.current = introReady;
  const hasWelcomedRef = useRef<boolean>(false);

  const modeRef = useRef<CatMode>('home');
  const triviaStageRef = useRef<'idle' | 'prompt' | 'revealing'>('idle');
  const homeIdxRef = useRef<number>(0);
  const runIdxRef = useRef<number>(0);
  const sitIdxRef = useRef<number>(0);
  const petIdxRef = useRef<number>(0);
  const triviaIdxRef = useRef<number>(0);
  const dizzyCountRef = useRef<number>(0);
  const lastRunBubbleTimeRef = useRef<number>(-10000);
  const bubbleHideTimerRef = useRef<number>(0);
  const exprResetTimerRef = useRef<number>(0);
  const sitSinceRef = useRef<number>(0);
  const specialUntilRef = useRef<number>(0);

  const triggerDialogue = useCallback(
    (entry: DialogueEntry, durationMs = 4300, asTriviaReveal = false) => {
      window.clearTimeout(bubbleHideTimerRef.current);
      window.clearTimeout(exprResetTimerRef.current);

      const nextStage: 'idle' | 'prompt' | 'revealing' = asTriviaReveal
        ? 'revealing'
        : entry.kind === 'trivia-prompt'
          ? 'prompt'
          : 'idle';
      const effectiveDuration =
        nextStage === 'prompt'
          ? Math.max(durationMs, 5800)
          : nextStage === 'revealing'
            ? Math.max(durationMs, 5200)
            : durationMs;

      triviaStageRef.current = nextStage;
      setTriviaStage(nextStage);
      setBubbleText(entry.text);
      setExpression(entry.expr);
      setShowBubble(true);

      bubbleHideTimerRef.current = window.setTimeout(() => {
        setShowBubble(false);
        triviaStageRef.current = 'idle';
        setTriviaStage('idle');
      }, effectiveDuration);

      exprResetTimerRef.current = window.setTimeout(() => {
        if (
          modeRef.current !== 'dizzy' &&
          modeRef.current !== 'supersaiyan' &&
          modeRef.current !== 'stealing'
        ) {
          setExpression('neutral');
        }
      }, effectiveDuration);
    },
    [],
  );

  useEffect(() => {
    setBubbleText((prev) => {
      if (prev === 'Halo!' || prev === 'Hi!') {
        return lang === 'id' ? 'Halo!' : 'Hi!';
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    setMounted(true);
    return () => {
      window.clearTimeout(bubbleHideTimerRef.current);
      window.clearTimeout(exprResetTimerRef.current);
      document.documentElement.classList.remove('tommy-cursor-stolen');
    };
  }, []);

  // Wait until the opening intro finishes revealing the portfolio before Tommy greets with "Hi!" & starts chatting
  useEffect(() => {
    if (!introReady) return;

    let welcomeTimer = 0;
    let pounceEndTimer = 0;
    let followUpTimer = 0;
    let startLoopTimer = 0;
    let nextTimer = 0;

    if (!hasWelcomedRef.current) {
      hasWelcomedRef.current = true;
      welcomeTimer = window.setTimeout(() => {
        if (
          modeRef.current === 'dizzy' ||
          modeRef.current === 'supersaiyan' ||
          modeRef.current === 'stealing'
        ) {
          return;
        }
        setPouncing(true);
        pounceEndTimer = window.setTimeout(() => setPouncing(false), 280);
        triggerDialogue(
          { text: langRef.current === 'id' ? 'Halo!' : 'Hi!', expr: 'happy' },
          3600,
        );
      }, 320);
    }

    followUpTimer = window.setTimeout(() => {
      if (
        modeRef.current === 'dizzy' ||
        modeRef.current === 'supersaiyan' ||
        modeRef.current === 'stealing' ||
        triviaStageRef.current !== 'idle'
      ) {
        return;
      }
      if (modeRef.current === 'running') {
        const lines = RUNNING_LINES[langRef.current];
        triggerDialogue(lines[runIdxRef.current % lines.length], 4200);
        runIdxRef.current += 1;
      } else {
        const lines = HOME_LINES[langRef.current];
        triggerDialogue(lines[0], 4400);
        homeIdxRef.current = 1;
      }
    }, 5200);

    const scheduleNext = () => {
      const delay = 6800 + Math.random() * 3400;
      nextTimer = window.setTimeout(() => {
        if (
          document.visibilityState === 'visible' &&
          modeRef.current !== 'dizzy' &&
          modeRef.current !== 'supersaiyan' &&
          modeRef.current !== 'stealing' &&
          triviaStageRef.current === 'idle'
        ) {
          const m = modeRef.current;
          if (m === 'home') {
            const lines = HOME_LINES[langRef.current];
            const entry = lines[homeIdxRef.current % lines.length];
            homeIdxRef.current += 1;
            triggerDialogue(entry, 4400);
          } else if (m === 'running') {
            const lines = RUNNING_LINES[langRef.current];
            const entry = lines[runIdxRef.current % lines.length];
            runIdxRef.current += 1;
            lastRunBubbleTimeRef.current = performance.now();
            triggerDialogue(entry, 4000);
          } else if (m === 'sitting') {
            const lines = SITTING_LINES[langRef.current];
            const entry = lines[sitIdxRef.current % lines.length];
            sitIdxRef.current += 1;
            triggerDialogue(entry, 4400);
          }
        }
        scheduleNext();
      }, delay);
    };

    startLoopTimer = window.setTimeout(scheduleNext, 6600);

    return () => {
      window.clearTimeout(welcomeTimer);
      window.clearTimeout(pounceEndTimer);
      window.clearTimeout(followUpTimer);
      window.clearTimeout(startLoopTimer);
      window.clearTimeout(nextTimer);
    };
  }, [introReady, triggerDialogue]);

  // Natural blinking, gentle tail sway, pixel emote 2-frame bounce & aura/star tick
  useEffect(() => {
    let blinkTimeout = 0;
    let closeTimeout = 0;
    const scheduleBlink = () => {
      blinkTimeout = window.setTimeout(() => {
        setBlinking(true);
        closeTimeout = window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 150);
      }, 3200 + Math.random() * 2800);
    };
    scheduleBlink();

    const tailTimer = window.setInterval(() => {
      setTailUp((prev) => !prev);
    }, 780);

    const dizzyStarTimer = window.setInterval(() => {
      setSpinTick((prev) => !prev);
    }, 170);

    const emoteTimer = window.setInterval(() => {
      setEmoteAlt((prev) => !prev);
    }, 340);

    return () => {
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(closeTimeout);
      window.clearInterval(tailTimer);
      window.clearInterval(dizzyStarTimer);
      window.clearInterval(emoteTimer);
    };
  }, []);

  // Main 2D Roaming + Dizzy -> Angry -> Super Saiyan -> Cursor Confiscation ("Kasih Paham") State Machine
  useEffect(() => {
    const track = trackRef.current;
    const homeCat = homeCatRef.current;
    if (!track || !homeCat) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mountTime = performance.now();

    const getHomeTrackOffsetX = () => {
      const w = track.clientWidth || 120;
      if (variant === 'pill-top') {
        // Center Tommy cleanly right above the Open to work / internship badge
        return Math.max(0, Math.round((w - 36) / 2));
      }
      if (variant === 'habitat') {
        // Position Tommy right in front of his wooden cat-house doorway on the right side
        return Math.max(122, Math.min(w - 58, Math.round(w * 0.715)));
      }
      if (w < 340) {
        return 16;
      }
      // Desktop: Tommy rests on the right side of his balcony rail with breathing room for emotes
      return Math.max(24, w - 68);
    };

    const getHomeViewportPos = () => {
      const rect = track.getBoundingClientRect();
      const offsetX = getHomeTrackOffsetX();
      return {
        x: rect.left + offsetX,
        y: rect.bottom - 22,
        visible: rect.bottom > -24 && rect.top < window.innerHeight + 24,
        offsetX,
      };
    };

    homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;

    if (prefersReduced) {
      const onResize = () => {
        homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    let currentMode: CatMode = 'home';
    let posX = 0;
    let posY = 0;
    let velX = 0;
    let velY = 0;
    let cursorX = window.innerWidth * 0.5;
    let cursorY = window.innerHeight * 0.35;
    let escapeX = window.innerWidth * 0.72;
    let escapeY = window.innerHeight * 0.32;
    let lastShownStealSec = 0;
    let pointerInsidePage = false;
    let chaseScheduledTimer = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let frameAccum = 0;
    let lastFacingLeft = false;
    let lastEyeDir: -1 | 0 | 1 = 0;
    let lastAlign: 'left' | 'center' | 'right' = 'center';
    let lastBelow = false;

    const spinSamples: { x: number; y: number; t: number }[] = [];
    let nextDizzyAllowedAt = 0;

    const isOverlayBlocking = () =>
      !introReadyRef.current ||
      Boolean(document.querySelector('[role="dialog"], .mem-overlay.is-open'));

    const getCatCenter = () => {
      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        return { cx: home.x + 18, cy: home.y + 11 };
      }
      return { cx: posX + 22, cy: posY + 20 };
    };

    const pickEscapeSpot = (avoidX: number, avoidY: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const padX = Math.min(120, Math.max(48, vw * 0.14));
      const padY = Math.min(120, Math.max(72, vh * 0.16));
      const candidates = [
        { x: padX, y: padY },
        { x: vw - padX - 60, y: padY },
        { x: padX, y: vh - padY - 50 },
        { x: vw - padX - 60, y: vh - padY - 50 },
      ];
      // Pick the corner farthest from the user's invisible cursor
      let best = candidates[0];
      let bestDist = -1;
      for (const c of candidates) {
        const d = Math.hypot(c.x - avoidX, c.y - avoidY);
        if (d > bestDist) {
          bestDist = d;
          best = c;
        }
      }
      escapeX = Math.max(24, Math.min(vw - 84, best.x));
      escapeY = Math.max(58, Math.min(vh - 76, best.y));
    };

    const restoreStolenCursor = (speakReturn = false) => {
      document.documentElement.classList.remove('tommy-cursor-stolen');
      if (lastShownStealSec !== 0) {
        lastShownStealSec = 0;
        setStealSecsLeft(0);
      }
      if (currentMode === 'stealing') {
        velX = 0;
        velY = 0;
        sitSinceRef.current = performance.now();
        setModeSync('sitting');
        if (speakReturn) {
          triggerDialogue(STEAL_RETURN_LINE[langRef.current], 3800);
        } else {
          setExpression('neutral');
        }
      }
    };

    const computeTargetNearCursor = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const { cx, cy } = getCatCenter();
      const vx = cx - cursorX;
      const vy = cy - cursorY;
      const vLen = Math.hypot(vx, vy);
      const ringR = STOP_SIT_RADIUS_PX - 7;
      const rawCx = vLen > 1 ? cursorX + (vx / vLen) * ringR : cursorX - ringR;
      const rawCy = vLen > 1 ? cursorY + (vy / vLen) * ringR : cursorY + 24;
      return {
        tx: Math.max(16, Math.min(vw - 60, rawCx - 22)),
        ty: Math.max(18, Math.min(vh - 56, rawCy - 20)),
      };
    };

    const syncBubbleEdgeSafety = (x: number, y: number) => {
      const vw = window.innerWidth;
      const nextAlign: 'left' | 'center' | 'right' =
        x < 140 ? 'left' : x > vw - 195 ? 'right' : 'center';
      const nextBelow = y < 62;
      if (nextAlign !== lastAlign) {
        lastAlign = nextAlign;
        setBubbleAlign(nextAlign);
      }
      if (nextBelow !== lastBelow) {
        lastBelow = nextBelow;
        setBubbleBelow(nextBelow);
      }
    };

    const setModeSync = (next: CatMode) => {
      if (currentMode !== next) {
        currentMode = next;
        modeRef.current = next;
        setMode(next);
      }
    };

    const triggerSpinEasterEgg = (now: number) => {
      if (chaseScheduledTimer) {
        window.clearTimeout(chaseScheduledTimer);
        chaseScheduledTimer = 0;
      }
      spinSamples.length = 0;

      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        posX = Math.max(24, Math.min(window.innerWidth - 76, home.x));
        posY = Math.max(46, Math.min(window.innerHeight - 72, home.y - 10));
      }

      velX = 0;
      velY = 0;

      const nextCount = dizzyCountRef.current + 1;
      dizzyCountRef.current = nextCount;
      setDizzyCount(nextCount);

      syncBubbleEdgeSafety(posX, posY);

      if (nextCount >= 5) {
        // STAGE 5+ (KASIH PAHAM!): TOMMY CONFISCATES THEIR CURSOR & RUNS AWAY WITH IT!
        document.documentElement.classList.add('tommy-cursor-stolen');
        pickEscapeSpot(cursorX, cursorY);
        specialUntilRef.current = now + STEAL_DURATION_MS;
        nextDizzyAllowedAt = now + STEAL_DURATION_MS + SPIN_COOLDOWN_AFTER_RECOVERY_MS;
        lastShownStealSec = Math.ceil(STEAL_DURATION_MS / 1000);
        setStealSecsLeft(lastShownStealSec);
        setModeSync('stealing');
        triggerHapticAndSound('flip');
        const stealPool = STEAL_LINES[langRef.current];
        triggerDialogue(
          stealPool[(nextCount - 5) % stealPool.length],
          STEAL_DURATION_MS + 200,
        );
      } else if (nextCount === 4) {
        // STAGE 4 (PEAK): SUPER SAIYAN TRANSFORMATION + SHOCKWAVES!
        specialUntilRef.current = now + SUPERSAIYAN_DURATION_MS;
        // If they STILL keep spinning relentlessly during Super Saiyan after 2s, escalate straight to cursor theft!
        nextDizzyAllowedAt = now + 2000;
        setModeSync('supersaiyan');
        triggerHapticAndSound('flip');
        const ssjPool = SUPERSAIYAN_LINES[langRef.current];
        triggerDialogue(ssjPool[0], SUPERSAIYAN_DURATION_MS + 250);
      } else {
        specialUntilRef.current = now + DIZZY_DURATION_MS;
        // Allow relentless continuous spinning to push Tommy straight to the next stage after 1.25s
        nextDizzyAllowedAt = now + 1250;
        setModeSync('dizzy');
        triggerHapticAndSound('tap');

        if (nextCount === 1) {
          const cutePool = DIZZY_CUTE_LINES[langRef.current];
          triggerDialogue(cutePool[0], DIZZY_DURATION_MS + 350);
        } else {
          const angryPool = DIZZY_ANGRY_CUTE_LINES[langRef.current];
          triggerDialogue(angryPool[(nextCount - 2) % angryPool.length], DIZZY_DURATION_MS + 450);
        }
      }
    };

    const startRunningFromCurrent = () => {
      if (
        !pointerInsidePage ||
        document.visibilityState !== 'visible' ||
        isOverlayBlocking() ||
        currentMode === 'dizzy' ||
        currentMode === 'supersaiyan' ||
        currentMode === 'stealing'
      ) {
        return;
      }

      const { cx, cy } = getCatCenter();
      if (Math.hypot(cursorX - cx, cursorY - cy) < FAR_CHASE_RADIUS_PX - 35) {
        return;
      }

      const now = performance.now();
      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        posX = Math.max(14, Math.min(window.innerWidth - 58, home.x));
        posY = Math.max(14, Math.min(window.innerHeight - 54, home.y - 12));
        velX = 0;
        velY = -18;
      }
      syncBubbleEdgeSafety(posX, posY);
      setModeSync('running');

      if (now - lastRunBubbleTimeRef.current > 6800) {
        lastRunBubbleTimeRef.current = now;
        const lines = RUNNING_LINES[langRef.current];
        const entry = lines[runIdxRef.current % lines.length];
        runIdxRef.current += 1;
        triggerDialogue(entry, 3800);
      }
    };

    const scheduleChase = (delayMs: number) => {
      if (
        chaseScheduledTimer ||
        currentMode === 'dizzy' ||
        currentMode === 'supersaiyan' ||
        currentMode === 'stealing'
      ) {
        return;
      }
      chaseScheduledTimer = window.setTimeout(() => {
        chaseScheduledTimer = 0;
        startRunningFromCurrent();
      }, delayMs);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (currentMode !== modeRef.current) {
        currentMode = modeRef.current;
        velX = 0;
        velY = 0;
        lastShownStealSec = 0;
      }
      pointerInsidePage = true;
      cursorX = e.clientX;
      cursorY = e.clientY;

      const { cx, cy } = getCatCenter();
      const dxEye = cursorX - cx;
      const nextEye: -1 | 0 | 1 = dxEye < -20 ? -1 : dxEye > 20 ? 1 : 0;
      if (nextEye !== lastEyeDir) {
        lastEyeDir = nextEye;
        setEyeDir(nextEye);
      }

      const now = performance.now();
      if (now - mountTime < LOADER_GUARD_MS || isOverlayBlocking()) return;
      if (currentMode === 'stealing') return;

      // Detect ONLY deliberate, sustained circular mouse spinning (>= 2.8 full continuous circles in < 2.6s)
      if (now >= nextDizzyAllowedAt) {
        const lastSample = spinSamples[spinSamples.length - 1];
        if (!lastSample || Math.hypot(cursorX - lastSample.x, cursorY - lastSample.y) >= 20) {
          spinSamples.push({ x: cursorX, y: cursorY, t: now });
          const cutoff = now - 2600;
          while (spinSamples.length > 0 && spinSamples[0].t < cutoff) {
            spinSamples.shift();
          }

          if (spinSamples.length >= 16) {
            let totalDist = 0;
            let netSignedTurn = 0;
            let totalAbsTurn = 0;

            for (let i = 1; i < spinSamples.length; i++) {
              const dx1 = spinSamples[i].x - spinSamples[i - 1].x;
              const dy1 = spinSamples[i].y - spinSamples[i - 1].y;
              totalDist += Math.hypot(dx1, dy1);

              if (i >= 2) {
                const dx0 = spinSamples[i - 1].x - spinSamples[i - 2].x;
                const dy0 = spinSamples[i - 1].y - spinSamples[i - 2].y;
                const cross = dx0 * dy1 - dy0 * dx1;
                const dot = dx0 * dx1 + dy0 * dy1;
                const signedAngle = Math.atan2(cross, dot);
                netSignedTurn += signedAngle;
                totalAbsTurn += Math.abs(signedAngle);
              }
            }

            const directionalConsistency =
              totalAbsTurn > 0 ? Math.abs(netSignedTurn) / totalAbsTurn : 0;

            if (
              totalDist >= 950 &&
              directionalConsistency >= 0.72 &&
              Math.abs(netSignedTurn) >= Math.PI * 5.6
            ) {
              triggerSpinEasterEgg(now);
              return;
            }
          }
        }
      }

      if (currentMode === 'dizzy' || currentMode === 'supersaiyan') return;

      const distToCursor = Math.hypot(cursorX - cx, cursorY - cy);

      if (currentMode === 'home') {
        if (distToCursor >= FAR_CHASE_RADIUS_PX) {
          scheduleChase(LEAVE_HOME_DELAY_MS);
        } else if (chaseScheduledTimer) {
          window.clearTimeout(chaseScheduledTimer);
          chaseScheduledTimer = 0;
        }
      } else if (currentMode === 'sitting' || currentMode === 'returning') {
        if (distToCursor >= FAR_CHASE_RADIUS_PX) {
          scheduleChase(CHASE_DELAY_MS);
        } else if (chaseScheduledTimer) {
          window.clearTimeout(chaseScheduledTimer);
          chaseScheduledTimer = 0;
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (currentMode !== modeRef.current) {
        currentMode = modeRef.current;
      }
      if (e.key === 'Escape' && currentMode === 'stealing') {
        restoreStolenCursor(true);
      }
    };

    const onMouseLeavePage = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerInsidePage = false;
        spinSamples.length = 0;
        if (chaseScheduledTimer) {
          window.clearTimeout(chaseScheduledTimer);
          chaseScheduledTimer = 0;
        }
        if (currentMode === 'running') {
          sitSinceRef.current = performance.now();
          setModeSync('sitting');
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        pointerInsidePage = false;
        spinSamples.length = 0;
        if (chaseScheduledTimer) {
          window.clearTimeout(chaseScheduledTimer);
          chaseScheduledTimer = 0;
        }
        if (currentMode === 'stealing') {
          restoreStolenCursor(false);
        }
      }
    };

    const onResize = () => {
      homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;
      if (currentMode !== 'home') {
        posX = Math.max(12, Math.min(window.innerWidth - 68, posX));
        posY = Math.max(12, Math.min(window.innerHeight - 58, posY));
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mouseout', onMouseLeavePage);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (currentMode !== modeRef.current) {
        currentMode = modeRef.current;
        velX = 0;
        velY = 0;
        lastShownStealSec = 0;
      }

      if (currentMode === 'home') {
        homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;
      } else if (currentMode === 'dizzy') {
        if (now >= specialUntilRef.current) {
          sitSinceRef.current = now;
          setExpression('neutral');
          setModeSync('sitting');
        }
      } else if (currentMode === 'supersaiyan') {
        if (now >= specialUntilRef.current) {
          sitSinceRef.current = now;
          setModeSync('sitting');
          triggerDialogue(SUPERSAIYAN_COOLDOWN_LINE[langRef.current], 3600);
        }
      } else if (currentMode === 'stealing') {
        const remainingMs = specialUntilRef.current - now;
        if (remainingMs <= 0 || isOverlayBlocking()) {
          restoreStolenCursor(!isOverlayBlocking());
        } else {
          const secs = Math.max(1, Math.ceil(remainingMs / 1000));
          if (secs !== lastShownStealSec) {
            lastShownStealSec = secs;
            setStealSecsLeft(secs);
          }

          // Playfully dodge away whenever their invisible mouse tries to chase Tommy!
          const catCx = posX + 30;
          const catCy = posY + 19;
          if (Math.hypot(cursorX - catCx, cursorY - catCy) < 175) {
            pickEscapeSpot(cursorX, cursorY);
          }

          const dx = escapeX - posX;
          const dy = escapeY - posY;
          const dist = Math.hypot(dx, dy);

          if (dist > 8) {
            const escapeSpeed = dist < 70 ? Math.max(90, (dist / 70) * 370) : 370;
            const desiredVx = (dx / dist) * escapeSpeed;
            const desiredVy = (dy / dist) * escapeSpeed;
            const steer = 1 - Math.exp(-12 * dt);
            velX += (desiredVx - velX) * steer;
            velY += (desiredVy - velY) * steer;
            posX += velX * dt;
            posY += velY * dt;

            if (Math.abs(velX) > 10) {
              const nextLeft = velX < 0;
              if (nextLeft !== lastFacingLeft) {
                lastFacingLeft = nextLeft;
                setFacingLeft(nextLeft);
              }
            }
          } else {
            velX *= 0.85;
            velY *= 0.85;
          }

          // Keep galloping / prancing joyfully with the stolen cursor in his mouth
          frameAccum += dt;
          if (frameAccum >= 0.085) {
            frameAccum = 0;
            setRunFrame((f) => (f + 1) % 4);
          }
          syncBubbleEdgeSafety(posX, posY);
        }
      } else if (currentMode === 'running') {
        if (isOverlayBlocking()) {
          setModeSync('returning');
        } else {
          const catCx = posX + 22;
          const catCy = posY + 20;
          const distToCursor = Math.hypot(cursorX - catCx, cursorY - catCy);
          const { tx, ty } = computeTargetNearCursor();
          const dx = tx - posX;
          const dy = ty - posY;
          const distToTarget = Math.hypot(dx, dy);

          if (distToCursor <= STOP_SIT_RADIUS_PX || distToTarget < 5) {
            velX = 0;
            velY = 0;
            sitSinceRef.current = now;
            syncBubbleEdgeSafety(posX, posY);
            setModeSync('sitting');
          } else {
            const maxSpeed = 205;
            const desiredSpeed =
              distToTarget < 60 ? Math.max(36, (distToTarget / 60) * maxSpeed) : maxSpeed;
            const desiredVx = (dx / distToTarget) * desiredSpeed;
            const desiredVy = (dy / distToTarget) * desiredSpeed;
            const steer = 1 - Math.exp(-9.0 * dt);
            velX += (desiredVx - velX) * steer;
            velY += (desiredVy - velY) * steer;
            posX += velX * dt;
            posY += velY * dt;

            if (Math.abs(velX) > 8) {
              const nextLeft = velX < 0;
              if (nextLeft !== lastFacingLeft) {
                lastFacingLeft = nextLeft;
                setFacingLeft(nextLeft);
              }
            }

            frameAccum += dt;
            if (frameAccum >= 0.105) {
              frameAccum = 0;
              setRunFrame((f) => (f + 1) % 4);
            }
            syncBubbleEdgeSafety(posX, posY);
          }
        }
      } else if (currentMode === 'sitting') {
        if (now - sitSinceRef.current >= SIT_RETURN_IDLE_MS) {
          triggerDialogue(RETURN_LINE[langRef.current], 3200);
          setModeSync('returning');
        }
      } else if (currentMode === 'returning') {
        const home = getHomeViewportPos();
        const targetHomeX = Math.max(14, Math.min(window.innerWidth - 54, home.x));
        const targetHomeY = home.visible
          ? home.y - 14
          : home.y < 0
            ? -38
            : window.innerHeight + 18;

        const dx = targetHomeX - posX;
        const dy = targetHomeY - posY;
        const dist = Math.hypot(dx, dy);

        if (dist < 7) {
          velX = 0;
          velY = 0;
          lastAlign = 'center';
          lastBelow = false;
          setBubbleAlign('center');
          setBubbleBelow(false);
          homeCat.style.transform = `translate3d(${home.offsetX}px, 0px, 0)`;
          setModeSync('home');
          setShowBubble(false);
          setExpression('neutral');
        } else {
          const maxSpeed = 225;
          const desiredSpeed = dist < 48 ? Math.max(45, (dist / 48) * maxSpeed) : maxSpeed;
          const desiredVx = (dx / dist) * desiredSpeed;
          const desiredVy = (dy / dist) * desiredSpeed;
          const steer = 1 - Math.exp(-10 * dt);
          velX += (desiredVx - velX) * steer;
          velY += (desiredVy - velY) * steer;
          posX += velX * dt;
          posY += velY * dt;

          if (Math.abs(velX) > 8) {
            const nextLeft = velX < 0;
            if (nextLeft !== lastFacingLeft) {
              lastFacingLeft = nextLeft;
              setFacingLeft(nextLeft);
            }
          }

          frameAccum += dt;
          if (frameAccum >= 0.1) {
            frameAccum = 0;
            setRunFrame((f) => (f + 1) % 4);
          }
          syncBubbleEdgeSafety(posX, Math.max(12, posY));
        }
      }

      if (roamWrapRef.current && currentMode !== 'home') {
        roamWrapRef.current.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (chaseScheduledTimer) window.clearTimeout(chaseScheduledTimer);
      document.documentElement.classList.remove('tommy-cursor-stolen');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mouseout', onMouseLeavePage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, [triggerDialogue]);

  const handlePetTommy = () => {
    triggerHapticAndSound('tap');
    sitSinceRef.current = performance.now();

    // Petting Tommy calms him down immediately if he was in Super Saiyan, Stealing, or Dizzy mode!
    const wasSpecial =
      modeRef.current === 'supersaiyan' ||
      modeRef.current === 'dizzy' ||
      modeRef.current === 'stealing';
    if (wasSpecial) {
      document.documentElement.classList.remove('tommy-cursor-stolen');
      setStealSecsLeft(0);
      modeRef.current = 'sitting';
      setMode('sitting');
      specialUntilRef.current = 0;
    }

    // Only spill Ravael's daily life when the visitor clicks Tommy after he asks "Ingin tahu keseharian Ravael?"
    // (and allow follow-up clicks while the reveal bubble is open to hear the next fact!)
    if (!wasSpecial && (triviaStageRef.current === 'prompt' || triviaStageRef.current === 'revealing')) {
      const facts = RAVAEL_TRIVIA_LINES[lang];
      const fact = facts[triviaIdxRef.current % facts.length];
      triviaIdxRef.current += 1;
      triggerDialogue(fact, 5200, true);
    } else {
      const lines = PET_LINES[lang];
      const entry = lines[petIdxRef.current % lines.length];
      petIdxRef.current += 1;
      triggerDialogue(entry, 4200);
    }

    setPouncing(true);
    window.setTimeout(() => setPouncing(false), 280);
  };

  const bubbleAlignClass =
    bubbleAlign === 'left'
      ? 'left-0 translate-x-0'
      : bubbleAlign === 'right'
        ? 'right-0 translate-x-0'
        : 'left-1/2 -translate-x-1/2';

  const tailPosClass =
    bubbleAlign === 'left'
      ? 'left-[14px]'
      : bubbleAlign === 'right'
        ? 'right-[14px]'
        : 'left-1/2 -translate-x-1/2';

  const isAngryDizzy = mode === 'dizzy' && dizzyCount >= 2;
  const isSuperSaiyan = mode === 'supersaiyan';
  const isStealing = mode === 'stealing';
  const isTriviaPrompt = triviaStage === 'prompt' && showBubble;
  const isTriviaInteractive = triviaStage !== 'idle' && showBubble;

  return (
    <>
      {/* Home Divider Rail inside Profile Header OR Cozy Perch inside Habitat Banner / Above Open-to-Work Pill */}
      <div
        ref={trackRef}
        className={`relative w-full select-none ${
          variant === 'pill-top'
            ? 'h-[24px] pointer-events-none'
            : variant === 'habitat'
              ? 'h-[40px] pointer-events-none'
              : 'h-[50px] sm:h-[46px]'
        }`}
      >
        {variant === 'default' && (
          <div className="absolute left-0 right-0 bottom-0 h-[1px]" style={dashedX} />
        )}

        {/* Home Peeking Tommy (also serves as BlueprintLoader PET anchor) */}
        <button
          ref={homeCatRef}
          type="button"
          data-bp="cat"
          data-tommy-home-trivia={triviaStage}
          onClick={(e) => {
            e.stopPropagation();
            handlePetTommy();
          }}
          onMouseEnter={() => {
            if (!showBubble && mode === 'home') {
              const lines = HOME_LINES[lang];
              triggerDialogue(lines[homeIdxRef.current % lines.length], 4000);
              homeIdxRef.current += 1;
            }
          }}
          aria-label={
            isTriviaPrompt
              ? lang === 'id'
                ? 'Klik Tommy untuk tahu keseharian Ravael'
                : "Click Tommy to learn Ravael's daily life"
              : lang === 'id'
                ? 'Tommy, kucing peliharaan interaktif'
                : 'Tommy, interactive cat pet'
          }
          className={`group absolute bottom-[0px] left-0 p-0 border-0 bg-transparent focus:outline-none will-change-transform transition-opacity duration-150 ${
            mode === 'home'
              ? 'opacity-100 cursor-pointer pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
          style={{ width: 36, height: 22 }}
        >
          {/* Speech Bubble while at Home (Pure Text, Zero Emojis) */}
          <span
            aria-hidden="true"
            className={`${
              isTriviaInteractive && mode === 'home'
                ? 'pointer-events-auto cursor-pointer'
                : 'pointer-events-none'
            } absolute -top-[27px] ${
              variant === 'habitat' || variant === 'pill-top'
                ? 'right-[-6px] left-auto'
                : 'left-[-4px] sm:left-auto sm:right-[-6px] sm:translate-x-0'
            } whitespace-nowrap px-2 py-[2.5px] rounded-[7px] bg-white/96 dark:bg-neutral-900/96 border ${
              isTriviaPrompt
                ? 'border-neutral-900/75 dark:border-neutral-300/85 ring-2 ring-neutral-900/8 dark:ring-white/12'
                : 'border-[#b8b2ac] dark:border-neutral-600'
            } text-[9.5px] font-mono font-medium text-neutral-700 dark:text-neutral-200 shadow-[0_3px_10px_rgba(0,0,0,0.16)] transition-all duration-200 z-30 ${
              mode === 'home' && showBubble
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-1 scale-95'
            }`}
          >
            {bubbleText}
            {isTriviaPrompt && (
              <span className="ml-1.5 text-[8.5px] text-neutral-400 dark:text-neutral-500">
                {lang === 'id' ? 'klik aku' : 'click me'}
              </span>
            )}
            <span
              className={`absolute -bottom-[4px] ${
                variant === 'habitat' || variant === 'pill-top'
                  ? 'right-[19px] left-auto'
                  : 'left-[18px] sm:left-auto sm:right-[19px] sm:translate-x-0'
              } w-[6px] h-[6px] bg-white dark:bg-neutral-900 border-r border-b rotate-45 ${
                isTriviaPrompt
                  ? 'border-neutral-900/75 dark:border-neutral-300/85'
                  : 'border-[#b8b2ac] dark:border-neutral-600'
              }`}
            />
          </span>

          {mode === 'home' && (
            <PixelEmoteOverlay expression={expression} emoteAlt={emoteAlt} compact />
          )}

          <PeekingTommySvg
            blinking={blinking}
            eyeDir={eyeDir}
            pouncing={pouncing}
            expression={expression}
            emoteAlt={emoteAlt}
          />
        </button>
      </div>

      {/* Full-Body Roaming / Sitting / Dizzy / Super Saiyan / Cursor-Stealing Tommy Overlay */}
      {mounted &&
        createPortal(
          <div
            ref={roamWrapRef}
            data-tommy-state={mode}
            data-tommy-expression={expression}
            data-tommy-dizzy-count={dizzyCount}
            data-tommy-trivia={triviaStage}
            className={`fixed top-0 left-0 z-[45] select-none will-change-transform ${
              mode === 'home' ? 'opacity-0 pointer-events-none invisible' : 'opacity-100 visible'
            } ${
              mode === 'sitting' || mode === 'dizzy' || mode === 'supersaiyan' || mode === 'stealing'
                ? 'pointer-events-auto'
                : 'pointer-events-none'
            }`}
            style={{
              width: isSuperSaiyan ? 64 : isStealing ? 60 : 52,
              height: isSuperSaiyan ? 56 : 40,
            }}
          >
            {/* Spontaneous / Pet / Trivia / Dizzy / Cute-Angry / Super Saiyan / Cursor-Stealing Speech Bubble */}
            <div
              aria-hidden={!isTriviaInteractive}
              role={isTriviaInteractive && mode === 'sitting' ? 'button' : undefined}
              onClick={
                isTriviaInteractive && mode === 'sitting'
                  ? (e) => {
                      e.stopPropagation();
                      handlePetTommy();
                    }
                  : undefined
              }
              className={`${
                isTriviaInteractive && mode === 'sitting'
                  ? 'pointer-events-auto cursor-pointer'
                  : 'pointer-events-none'
              } absolute ${
                bubbleBelow
                  ? isSuperSaiyan || isStealing
                    ? 'top-[64px]'
                    : 'top-[42px]'
                  : isSuperSaiyan
                    ? '-top-[34px]'
                    : '-top-[29px]'
              } ${bubbleAlignClass} whitespace-nowrap px-2.5 py-[3px] rounded-[8px] backdrop-blur-xs border text-[10px] font-mono font-medium transition-all duration-200 z-30 ${
                isSuperSaiyan
                  ? 'bg-amber-50/98 dark:bg-amber-950/95 border-amber-400 dark:border-amber-400 text-amber-950 dark:text-amber-100 font-bold shadow-[0_0_18px_rgba(250,204,21,0.55)]'
                  : isStealing
                    ? 'bg-neutral-950/95 dark:bg-white/96 border-neutral-800 dark:border-neutral-200 text-white dark:text-neutral-950 font-semibold shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
                    : isAngryDizzy
                      ? 'bg-rose-50/98 dark:bg-rose-950/95 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 shadow-[0_3px_10px_rgba(0,0,0,0.12)]'
                      : isTriviaPrompt
                        ? 'bg-white/98 dark:bg-neutral-900/98 border-neutral-900/75 dark:border-neutral-300/85 text-neutral-800 dark:text-neutral-100 ring-2 ring-neutral-900/8 dark:ring-white/12 shadow-[0_4px_12px_rgba(0,0,0,0.12)]'
                        : 'bg-white/96 dark:bg-neutral-900/96 border-[#b8b2ac] dark:border-neutral-600 text-neutral-700 dark:text-neutral-200 shadow-[0_3px_10px_rgba(0,0,0,0.12)]'
              } ${
                mode !== 'home' && showBubble
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-1 scale-95'
              }`}
            >
              {bubbleText}
              {isTriviaPrompt && (
                <span className="ml-1.5 text-[9px] text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'klik aku' : 'click me'}
                </span>
              )}
              {!bubbleBelow && (
                <span
                  className={`absolute -bottom-[4px] ${tailPosClass} w-[6px] h-[6px] border-r border-b rotate-45 ${
                    isSuperSaiyan
                      ? 'bg-amber-50 dark:bg-amber-950 border-amber-400 dark:border-amber-400'
                      : isStealing
                        ? 'bg-neutral-950 dark:bg-white border-neutral-800 dark:border-neutral-200'
                        : isAngryDizzy
                          ? 'bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-700'
                          : isTriviaPrompt
                            ? 'bg-white dark:bg-neutral-900 border-neutral-900/75 dark:border-neutral-300/85'
                            : 'bg-white dark:bg-neutral-900 border-[#b8b2ac] dark:border-neutral-600'
                  }`}
                />
              )}
            </div>

            {mode !== 'home' && <PixelEmoteOverlay expression={expression} emoteAlt={emoteAlt} />}

            {isStealing ? (
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={handlePetTommy}
                  aria-label={lang === 'id' ? 'Ambil balik kursor dari Tommy' : 'Take cursor back from Tommy'}
                  className="p-0 border-0 bg-transparent focus:outline-none"
                >
                  <StealingTommySvg frame={runFrame} facingLeft={facingLeft} />
                </button>
                {stealSecsLeft > 0 && (
                  <span
                    aria-live="polite"
                    className="pointer-events-none mt-1 px-2 py-[1.5px] rounded-full bg-neutral-900/88 dark:bg-white/92 text-white dark:text-neutral-950 text-[9px] font-mono whitespace-nowrap shadow-sm"
                  >
                    {lang === 'id'
                      ? `kursor disita · ${stealSecsLeft}d`
                      : `cursor taken · ${stealSecsLeft}s`}
                  </span>
                )}
              </div>
            ) : isSuperSaiyan ? (
              <button
                type="button"
                onClick={handlePetTommy}
                aria-label={lang === 'id' ? 'Tenangkan Super Saiyan Tommy' : 'Calm Super Saiyan Tommy'}
                className="p-0 border-0 bg-transparent cursor-pointer focus:outline-none"
              >
                <SuperSaiyanTommySvg auraFrame={spinTick} />
              </button>
            ) : mode === 'dizzy' ? (
              <button
                type="button"
                onClick={handlePetTommy}
                aria-label={lang === 'id' ? 'Tenangkan Tommy' : 'Comfort Tommy'}
                className="p-0 border-0 bg-transparent cursor-pointer focus:outline-none"
              >
                <DizzyTommySvg spinTick={spinTick} isAngryCute={isAngryDizzy} />
              </button>
            ) : mode === 'sitting' ? (
              <button
                type="button"
                onClick={handlePetTommy}
                aria-label={lang === 'id' ? 'Belai Tommy' : 'Pet Tommy'}
                title={lang === 'id' ? 'Belai Tommy' : 'Pet Tommy'}
                className="p-0 border-0 bg-transparent cursor-pointer focus:outline-none"
              >
                <SittingTommySvg
                  blinking={blinking}
                  eyeDir={eyeDir}
                  tailUp={tailUp}
                  pouncing={pouncing}
                  expression={expression}
                  emoteAlt={emoteAlt}
                />
              </button>
            ) : (
              <div aria-hidden="true" className="pointer-events-none">
                <RunningTommySvg
                  frame={runFrame}
                  facingLeft={facingLeft}
                  expression={expression}
                />
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

const ABOUT_MOODS: CatExpression[] = [
  'happy',
  'curious',
  'neutral',
  'mischievous',
  'sleepy',
  'excited',
];

/**
 * Stationary, expressive Tommy peeking directly above "Ravael" on the About Me page.
 * Never walks away — simply blinks, glances around, cycles gentle moods with pixel emotes,
 * and beams with love hearts when petted.
 */
export function AboutPerchedTommy({ lang }: { lang: Lang }) {
  const [blinking, setBlinking] = useState(false);
  const [eyeDir, setEyeDir] = useState<-1 | 0 | 1>(0);
  const [moodIndex, setMoodIndex] = useState(0);
  const [petLove, setPetLove] = useState(false);
  const [pouncing, setPouncing] = useState(false);
  const [emoteAlt, setEmoteAlt] = useState(false);

  // Subtle emote bobbing & ear twitch tick
  useEffect(() => {
    const id = window.setInterval(() => setEmoteAlt((v) => !v), 580);
    return () => window.clearInterval(id);
  }, []);

  // Natural blinking
  useEffect(() => {
    let t1 = 0;
    let t2 = 0;
    const schedule = () => {
      t1 = window.setTimeout(() => {
        setBlinking(true);
        t2 = window.setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 150);
      }, 2600 + Math.random() * 2400);
    };
    schedule();
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // Gentle eye glancing & quiet mood shifts
  useEffect(() => {
    const glanceId = window.setInterval(() => {
      const dirs: Array<-1 | 0 | 1> = [-1, 0, 0, 1];
      setEyeDir(dirs[Math.floor(Math.random() * dirs.length)]);
    }, 2400);
    const moodId = window.setInterval(() => {
      setMoodIndex((i) => (i + 1) % ABOUT_MOODS.length);
    }, 4200);
    return () => {
      window.clearInterval(glanceId);
      window.clearInterval(moodId);
    };
  }, []);

  const expression: CatExpression = petLove ? 'love' : ABOUT_MOODS[moodIndex];

  const handlePet = () => {
    triggerHapticAndSound('tap');
    setPetLove(true);
    setPouncing(true);
    window.setTimeout(() => setPouncing(false), 240);
    window.setTimeout(() => setPetLove(false), 2200);
  };

  return (
    <button
      type="button"
      data-about-tommy="true"
      onClick={handlePet}
      aria-label={lang === 'id' ? 'Belai Tommy di samping nama Ravael' : 'Pet Tommy beside Ravael'}
      title={lang === 'id' ? 'Tommy sedang nemenin — klik untuk belai!' : 'Tommy is hanging out — tap to pet!'}
      className="group relative inline-flex items-end align-baseline ml-2 translate-y-[2px] p-0 border-0 bg-transparent cursor-pointer focus:outline-none select-none"
    >
      <span className="relative inline-block">
        <PeekingTommySvg
          blinking={blinking}
          eyeDir={eyeDir}
          pouncing={pouncing}
          expression={expression}
          emoteAlt={emoteAlt}
        />
        <PixelEmoteOverlay expression={expression} emoteAlt={emoteAlt} compact />
      </span>
    </button>
  );
}

/**
 * Compact animated smiling pixel-art Tommy sprite for the Home Hero "About Me" CTA button.
 * Gently cycles between a warm wide-eyed smile and a joyful squinting ^ ^ smile with rosy cheeks.
 */
export function SmilingTommyBadge() {
  const [bigSmile, setBigSmile] = useState(true);
  const [earTwitch, setEarTwitch] = useState(false);

  useEffect(() => {
    const smileId = window.setInterval(() => {
      setBigSmile((prev) => !prev);
    }, 2100);
    const earId = window.setInterval(() => {
      setEarTwitch(true);
      window.setTimeout(() => setEarTwitch(false), 260);
    }, 3400);
    return () => {
      window.clearInterval(smileId);
      window.clearInterval(earId);
    };
  }, []);

  return (
    <span
      data-smiling-tommy="true"
      aria-hidden="true"
      className="tommy-smile-bob inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-[1px]"
    >
      <svg
        viewBox="0 0 18 14"
        width="20"
        height="16"
        shapeRendering="crispEdges"
        className="block overflow-visible"
      >
        {/* Ear Tips */}
        <rect x="1" y="0" width="3" height="2" fill="#3a2a1f" />
        <rect x="14" y={earTwitch ? -1 : 0} width="3" height="2" fill="#3a2a1f" />

        {/* Pink Inner Ears */}
        <rect x="1" y="2" width="1" height="2" fill="#3a2a1f" />
        <rect x="2" y="2" width="2" height="2" fill="#f4a6b8" />
        <rect x="4" y="2" width="1" height="2" fill="#3a2a1f" />

        <rect x="13" y="2" width="1" height="2" fill="#3a2a1f" />
        <rect x="14" y="2" width="2" height="2" fill="#f4a6b8" />
        <rect x="16" y="2" width="1" height="2" fill="#3a2a1f" />

        {/* Top Head Outline */}
        <rect x="1" y="4" width="1" height="1" fill="#3a2a1f" />
        <rect x="2" y="4" width="2" height="1" fill="#f2a65a" />
        <rect x="4" y="4" width="1" height="1" fill="#f4a6b8" />
        <rect x="5" y="4" width="8" height="1" fill="#3a2a1f" />
        <rect x="13" y="4" width="1" height="1" fill="#f4a6b8" />
        <rect x="14" y="4" width="2" height="1" fill="#f2a65a" />
        <rect x="16" y="4" width="1" height="1" fill="#3a2a1f" />

        {/* Forehead + Tabby Stripes + Cream Blaze */}
        <rect x="1" y="5" width="1" height="6" fill="#3a2a1f" />
        <rect x="2" y="5" width="4" height="6" fill="#f2a65a" />
        <rect x="6" y="5" width="1" height="2" fill="#d98334" />
        <rect x="7" y="5" width="4" height="6" fill="#fffaf2" />
        <rect x="11" y="5" width="1" height="2" fill="#d98334" />
        <rect x="12" y="5" width="4" height="6" fill="#f2a65a" />
        <rect x="16" y="5" width="1" height="6" fill="#3a2a1f" />

        {/* Lower Cream Muzzle & Chin */}
        <rect x="6" y="7" width="6" height="4" fill="#fffaf2" />
        <rect x="2" y="11" width="1" height="1" fill="#3a2a1f" />
        <rect x="3" y="11" width="12" height="1" fill="#fffaf2" />
        <rect x="15" y="11" width="1" height="1" fill="#3a2a1f" />
        <rect x="3" y="12" width="12" height="1" fill="#3a2a1f" />

        {/* Animated Eyes: Joyful ^ ^ Squint Smile vs Warm Sparkling Eyes */}
        {bigSmile ? (
          <>
            {/* Left ^ happy eye */}
            <rect x="4" y="8" width="1" height="1" fill="#3a2a1f" />
            <rect x="5" y="7" width="1" height="1" fill="#3a2a1f" />
            <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />
            {/* Right ^ happy eye */}
            <rect x="11" y="8" width="1" height="1" fill="#3a2a1f" />
            <rect x="12" y="7" width="1" height="1" fill="#3a2a1f" />
            <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
          </>
        ) : (
          <>
            <rect x="4" y="7" width="2" height="2" fill="#3a2a1f" />
            <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
            <rect x="12" y="7" width="2" height="2" fill="#3a2a1f" />
            <rect x="12" y="7" width="1" height="1" fill="#ffffff" />
          </>
        )}

        {/* Warm Rosy Cheeks */}
        <rect x="3" y="9" width="2" height="1" fill="#f48fa4" />
        <rect x="13" y="9" width="2" height="1" fill="#f48fa4" />

        {/* Cute Pink Nose & Happy :3 Smile */}
        <rect x="8" y="9" width="2" height="1" fill="#f07f95" />
        <rect x="7" y="10" width="1" height="1" fill="#3a2a1f" />
        <rect x="8" y="11" width="2" height="1" fill="#f48fa4" />
        <rect x="10" y="10" width="1" height="1" fill="#3a2a1f" />
      </svg>
    </span>
  );
}

