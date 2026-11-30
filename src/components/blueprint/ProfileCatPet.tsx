import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '../../lib/content';
import { triggerHapticAndSound } from '../../lib/feedback';
import { dashedX } from './BlueprintHelpers';

interface ProfileCatPetProps {
  lang: Lang;
}

type CatMode = 'home' | 'running' | 'sitting' | 'returning' | 'dizzy';
type CatExpression =
  | 'neutral'
  | 'happy'
  | 'love'
  | 'curious'
  | 'sleepy'
  | 'excited'
  | 'dizzy'
  | 'angry';

interface DialogueEntry {
  text: string;
  expr: CatExpression;
}

// Spoken ONLY when Tommy is resting at his home nest on the profile divider (zero emojis in text)
const HOME_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Aku Tommy, kamu siapa?', expr: 'happy' },
    { text: 'Belai aku...', expr: 'curious' },
    { text: 'Nyaman banget rebahan di sarangku', expr: 'sleepy' },
    { text: 'Gerakin kursor kalau mau ditemenin!', expr: 'excited' },
    { text: 'Lagi ngintip portofolio Ravael ya?', expr: 'curious' },
    { text: 'Hoam... hangatnya di sarangku', expr: 'sleepy' },
  ],
  en: [
    { text: "I'm Tommy, what's your name?", expr: 'happy' },
    { text: 'Pet me...', expr: 'curious' },
    { text: 'So cozy resting in my nest', expr: 'sleepy' },
    { text: 'Move your cursor if you want company!', expr: 'excited' },
    { text: "Checking out Ravael's portfolio?", expr: 'curious' },
    { text: 'Yawn... nice and warm in my spot', expr: 'sleepy' },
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

// Spoken when Tommy is sitting calmly beside the stopped cursor
const SITTING_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Aku Tommy, kamu siapa?', expr: 'happy' },
    { text: 'Belai aku...', expr: 'curious' },
    { text: 'Jangan lupa cek proyeknya ya', expr: 'curious' },
    { text: 'SQL-nya jangan lupa di-run di bawah!', expr: 'excited' },
    { text: 'Aku duduk nemenin di sini ya', expr: 'happy' },
  ],
  en: [
    { text: "I'm Tommy, what's your name?", expr: 'happy' },
    { text: 'Pet me...', expr: 'curious' },
    { text: "Don't forget to check the projects", expr: 'curious' },
    { text: "Don't forget to run the SQL query below!", expr: 'excited' },
    { text: "I'll sit right here with you", expr: 'happy' },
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

// First 1-2 cursor-spin pranks: cute dizzy "cukup..." lines (no emojis, expression rendered on sprite)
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

// Repeated cursor-spin pranks (3+ times): cute pouting / angry lines (expression animated on sprite)
const DIZZY_ANGRY_CUTE_LINES: Record<Lang, DialogueEntry[]> = {
  id: [
    { text: 'Hmph! Jail banget sih! Aku ngambek nih!', expr: 'angry' },
    { text: 'Cukup ih!! Nanti aku gigit kursornya lho!', expr: 'angry' },
    { text: 'Meeoow!! Jangan diputer terus ih, pusing tau!', expr: 'angry' },
  ],
  en: [
    { text: "Hmph! Stop teasing me! I'm pouting now!", expr: 'angry' },
    { text: "Enough!! Or I'll nibble your cursor!", expr: 'angry' },
    { text: 'Meeoow!! Stop spinning me around, meanie!', expr: 'angry' },
  ],
};

const RETURN_LINE: Record<Lang, DialogueEntry> = {
  id: { text: 'Aku balik ke sarangku dulu ya', expr: 'sleepy' },
  en: { text: 'Heading back to my nest now', expr: 'sleepy' },
};

const LOADER_GUARD_MS = 2450; // Stay still at home while BlueprintLoader aligns 1:1
const LEAVE_HOME_DELAY_MS = 650; // Gentle delay before leaving home
const CHASE_DELAY_MS = 600; // Polite pause before following a far-away cursor
const SIT_RETURN_IDLE_MS = 10_000; // Return home after > 10 seconds of sitting
const DIZZY_DURATION_MS = 3800; // Sprawled dizzy recovery duration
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
  if (expression === 'neutral' || expression === 'dizzy' || expression === 'angry') {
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
  const earTwitchY = isCurious && emoteAlt ? -1 : 0;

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
      {/* Ear Tips (Right ear perks up slightly when curious!) */}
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
          {/* Cute Curved ^ ^ Happy Pixel Eyes */}
          <rect x="4" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="5" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="12" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="1" height="1" fill="#3a2a1f" />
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
          {/* Sparkling White Eye Glint when Curious / Excited */}
          {(isCurious || expression === 'excited') && (
            <>
              <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
              <rect x="11" y="7" width="1" height="1" fill="#ffffff" />
            </>
          )}
        </>
      )}

      {/* Cheeks (Rosy Blush when Happy/Loved!) + Pink Nose + Little White Paws */}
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
      {/* Tabby Back Stripes */}
      <rect x="8" y="8" width="2" height="3" fill="#d98334" />
      <rect x="11" y="8" width="2" height="3" fill="#d98334" />
      {/* White Belly & Chest */}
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
  const earTwitchY = isCurious && emoteAlt ? -1 : 0;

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
      <rect x="11" y="9" width="3" height="1" fill={isHappySquint ? '#fda4af' : '#fbe1c7'} />
      <rect x="3" y="10" width="13" height="1" fill="#3a2a1f" />

      {/* Upright Plump Sitting Body */}
      <rect x="4" y="11" width="1" height="7" fill="#3a2a1f" />
      <rect x="5" y="11" width="10" height="7" fill="#f2a65a" />
      <rect x="15" y="11" width="1" height="7" fill="#3a2a1f" />

      {/* Tabby Flank Stripes */}
      <rect x="5" y="13" width="2" height="1" fill="#d98334" />
      <rect x="5" y="15" width="2" height="1" fill="#d98334" />
      <rect x="13" y="13" width="2" height="1" fill="#d98334" />
      <rect x="13" y="15" width="2" height="1" fill="#d98334" />

      {/* Fluffy White Chest Bib */}
      <rect x="7" y="11" width="6" height="5" fill="#fffaf2" />

      {/* Neat White Front Paws */}
      <rect x="6" y="17" width="3" height="2" fill="#fffaf2" />
      <rect x="10" y="17" width="3" height="2" fill="#fffaf2" />
      <rect x="5" y="18" width="10" height="1" fill="#3a2a1f" />
      <rect x="9" y="17" width="1" height="2" fill="#3a2a1f" />
    </svg>
  );
}

// Sprawled / Flopped Dizzy Tommy ("pusing dan geletak sebentar" + animated pixel anger vein & steam puffs if teased 3+ times!)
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
      {/* Wide Sprawled Ground Shadow */}
      <rect x="3" y="17" width="20" height="1" fill="rgba(0,0,0,0.17)" />

      {/* Orbiting Dizzy Golden Stars OR Cute Pulsing Anger Vein + Steam Puffs */}
      {isAngryCute ? (
        spinTick ? (
          <>
            {/* Pulsing Red Pixel Anger Cross-Vein (Frame A) */}
            <rect x="21" y="1" width="1" height="2" fill="#ef4444" />
            <rect x="24" y="1" width="1" height="2" fill="#ef4444" />
            <rect x="20" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="24" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="20" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="24" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="21" y="4" width="1" height="2" fill="#dc2626" />
            <rect x="24" y="4" width="1" height="2" fill="#dc2626" />
            {/* Cute White Steam Puff */}
            <rect x="14" y="2" width="2" height="2" fill="#f8fafc" />
            <rect x="13" y="3" width="2" height="1" fill="#cbd5e1" />
          </>
        ) : (
          <>
            {/* Pulsing Red Pixel Anger Cross-Vein (Frame B — expanded!) */}
            <rect x="21" y="0" width="1" height="2" fill="#ef4444" />
            <rect x="24" y="0" width="1" height="2" fill="#ef4444" />
            <rect x="19" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="25" y="2" width="2" height="1" fill="#ef4444" />
            <rect x="19" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="25" y="4" width="2" height="1" fill="#dc2626" />
            <rect x="21" y="5" width="1" height="2" fill="#dc2626" />
            <rect x="24" y="5" width="1" height="2" fill="#dc2626" />
            {/* Cute White Steam Puff Rising */}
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

      {/* Little White Paws Sticking Up/Out Limply ("geletak") */}
      <rect x="6" y="7" width="2" height="2" fill="#fffaf2" />
      <rect x="6" y="6" width="2" height="1" fill="#3a2a1f" />
      <rect x="12" y="7" width="2" height="2" fill="#fffaf2" />
      <rect x="12" y="6" width="2" height="1" fill="#3a2a1f" />

      {/* Sprawled Sideways Belly & Striped Ginger Torso */}
      <rect x="5" y="9" width="10" height="1" fill="#3a2a1f" />
      <rect x="4" y="10" width="1" height="6" fill="#3a2a1f" />
      <rect x="5" y="10" width="10" height="6" fill="#f2a65a" />
      {/* Exposed Soft White Belly */}
      <rect x="6" y="10" width="8" height="3" fill="#fffaf2" />
      {/* Tabby Stripes along Bottom Back */}
      <rect x="7" y="14" width="2" height="2" fill="#d98334" />
      <rect x="11" y="14" width="2" height="2" fill="#d98334" />
      <rect x="5" y="16" width="10" height="1" fill="#3a2a1f" />

      {/* Lower Sprawled Paws */}
      <rect x="6" y="15" width="2" height="2" fill="#fffaf2" />
      <rect x="12" y="15" width="2" height="2" fill="#fffaf2" />

      {/* Tilted Flopped Head on Right */}
      <rect x="16" y="5" width="3" height="2" fill="#3a2a1f" />
      <rect x="17" y="6" width="2" height="1" fill="#f4a6b8" />
      <rect x="22" y="6" width="3" height="2" fill="#3a2a1f" />
      <rect x="22" y="7" width="2" height="1" fill="#f4a6b8" />

      {/* Head Box */}
      <rect x="15" y="7" width="9" height="1" fill="#3a2a1f" />
      <rect x="14" y="8" width="1" height="7" fill="#3a2a1f" />
      <rect x="15" y="8" width="9" height="7" fill="#f2a65a" />
      <rect x="24" y="8" width="1" height="7" fill="#3a2a1f" />
      <rect x="15" y="15" width="9" height="1" fill="#3a2a1f" />

      {/* Cream Blaze + Rosy/Puffed Cheeks */}
      <rect x="18" y="9" width="3" height="5" fill="#fffaf2" />
      <rect x="15" y="12" width="3" height="2" fill={isAngryCute ? '#fb7185' : '#fbe1c7'} />
      <rect x="21" y="12" width="3" height="2" fill={isAngryCute ? '#fb7185' : '#fbe1c7'} />

      {/* Cute Pink Tongue Blep (or Pouting Mouth when Angry-Cute) */}
      <rect
        x="19"
        y="13"
        width="2"
        height={isAngryCute ? 2 : 3}
        fill={isAngryCute ? '#e11d48' : '#f4a6b8'}
      />

      {/* Dizzy Swirl Eyes or Furrowed Cute Angry Brows */}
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

export function ProfileCatPet({ lang }: ProfileCatPetProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const homeCatRef = useRef<HTMLButtonElement>(null);
  const roamWrapRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<CatMode>('home');
  const [expression, setExpression] = useState<CatExpression>('happy');
  const [facingLeft, setFacingLeft] = useState(false);
  const [runFrame, setRunFrame] = useState(0);
  const [tailUp, setTailUp] = useState(false);
  const [spinTick, setSpinTick] = useState(false);
  const [emoteAlt, setEmoteAlt] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [eyeDir, setEyeDir] = useState<-1 | 0 | 1>(0);
  const [pouncing, setPouncing] = useState(false);
  const [dizzyCount, setDizzyCount] = useState(0);

  const [bubbleText, setBubbleText] = useState<string>(lang === 'id' ? 'Halo!' : 'Hi!');
  const [showBubble, setShowBubble] = useState<boolean>(true);
  const [bubbleAlign, setBubbleAlign] = useState<'left' | 'center' | 'right'>('center');
  const [bubbleBelow, setBubbleBelow] = useState<boolean>(false);

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const modeRef = useRef<CatMode>('home');
  const homeIdxRef = useRef<number>(0);
  const runIdxRef = useRef<number>(0);
  const sitIdxRef = useRef<number>(0);
  const petIdxRef = useRef<number>(0);
  const dizzyCountRef = useRef<number>(0);
  const lastRunBubbleTimeRef = useRef<number>(-10000);
  const bubbleHideTimerRef = useRef<number>(0);
  const exprResetTimerRef = useRef<number>(0);
  const sitSinceRef = useRef<number>(0);
  const dizzyUntilRef = useRef<number>(0);

  const triggerDialogue = useCallback((entry: DialogueEntry, durationMs = 4300) => {
    window.clearTimeout(bubbleHideTimerRef.current);
    window.clearTimeout(exprResetTimerRef.current);
    setBubbleText(entry.text);
    setExpression(entry.expr);
    setShowBubble(true);
    bubbleHideTimerRef.current = window.setTimeout(() => {
      setShowBubble(false);
    }, durationMs);
    exprResetTimerRef.current = window.setTimeout(() => {
      if (modeRef.current !== 'dizzy') {
        setExpression('neutral');
      }
    }, durationMs);
  }, []);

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
    const initCalmTimer = window.setTimeout(() => {
      if (modeRef.current !== 'dizzy') setExpression('neutral');
    }, 3400);
    return () => {
      window.clearTimeout(initCalmTimer);
      window.clearTimeout(bubbleHideTimerRef.current);
      window.clearTimeout(exprResetTimerRef.current);
    };
  }, []);

  // Context-aware spontaneous chat bubbles + matching animated sprite expressions
  useEffect(() => {
    let nextTimer = 0;

    const introTimer = window.setTimeout(() => {
      if (modeRef.current === 'dizzy') return;
      if (modeRef.current === 'running') {
        const lines = RUNNING_LINES[langRef.current];
        triggerDialogue(lines[runIdxRef.current % lines.length], 4200);
        runIdxRef.current += 1;
      } else {
        const lines = HOME_LINES[langRef.current];
        triggerDialogue(lines[0], 4600);
        homeIdxRef.current = 1;
      }
    }, 4200);

    const scheduleNext = () => {
      const delay = 8200 + Math.random() * 4000;
      nextTimer = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && modeRef.current !== 'dizzy') {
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

    const startLoopTimer = window.setTimeout(scheduleNext, 5200);

    return () => {
      window.clearTimeout(introTimer);
      window.clearTimeout(startLoopTimer);
      window.clearTimeout(nextTimer);
    };
  }, [triggerDialogue]);

  // Natural blinking, gentle tail sway, pixel emote 2-frame bounce & dizzy star orbit tick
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
    }, 220);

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

  // Main 2D Roaming + Cursor-Spin Dizzy Easter Egg State Machine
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
      const w = track.clientWidth || 360;
      if (w < 340) {
        return 16;
      }
      return Math.max(24, Math.min(w - 165, Math.round(w * 0.45)));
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
      Boolean(document.querySelector('[role="dialog"], .mem-overlay.is-open'));

    const getCatCenter = () => {
      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        return { cx: home.x + 18, cy: home.y + 11 };
      }
      return { cx: posX + 22, cy: posY + 20 };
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
        x < 120 ? 'left' : x > vw - 170 ? 'right' : 'center';
      const nextBelow = y < 48;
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

    const triggerDizzyEasterEgg = (now: number) => {
      if (chaseScheduledTimer) {
        window.clearTimeout(chaseScheduledTimer);
        chaseScheduledTimer = 0;
      }
      spinSamples.length = 0;

      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        posX = Math.max(18, Math.min(window.innerWidth - 68, home.x));
        posY = Math.max(24, Math.min(window.innerHeight - 56, home.y - 10));
      }

      velX = 0;
      velY = 0;
      dizzyUntilRef.current = now + DIZZY_DURATION_MS;
      nextDizzyAllowedAt = now + DIZZY_DURATION_MS + 4500;

      const nextCount = dizzyCountRef.current + 1;
      dizzyCountRef.current = nextCount;
      setDizzyCount(nextCount);

      syncBubbleEdgeSafety(posX, posY);
      setModeSync('dizzy');
      triggerHapticAndSound('tap');

      if (nextCount <= 2) {
        const cutePool = DIZZY_CUTE_LINES[langRef.current];
        triggerDialogue(cutePool[(nextCount - 1) % cutePool.length], DIZZY_DURATION_MS + 400);
      } else {
        const angryPool = DIZZY_ANGRY_CUTE_LINES[langRef.current];
        triggerDialogue(angryPool[(nextCount - 3) % angryPool.length], DIZZY_DURATION_MS + 600);
      }
    };

    const startRunningFromCurrent = () => {
      if (
        !pointerInsidePage ||
        document.visibilityState !== 'visible' ||
        isOverlayBlocking() ||
        currentMode === 'dizzy'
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
      if (chaseScheduledTimer || currentMode === 'dizzy') return;
      chaseScheduledTimer = window.setTimeout(() => {
        chaseScheduledTimer = 0;
        startRunningFromCurrent();
      }, delayMs);
    };

    const onMouseMove = (e: MouseEvent) => {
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
      if (currentMode === 'dizzy') return;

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
              triggerDizzyEasterEgg(now);
              return;
            }
          }
        }
      }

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
      }
    };

    const onResize = () => {
      homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;
      if (currentMode !== 'home') {
        posX = Math.max(12, Math.min(window.innerWidth - 56, posX));
        posY = Math.max(12, Math.min(window.innerHeight - 52, posY));
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseout', onMouseLeavePage);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (currentMode === 'home') {
        homeCat.style.transform = `translate3d(${getHomeTrackOffsetX()}px, 0px, 0)`;
      } else if (currentMode === 'dizzy') {
        if (now >= dizzyUntilRef.current) {
          sitSinceRef.current = now;
          setExpression('neutral');
          setModeSync('sitting');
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
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseout', onMouseLeavePage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, [triggerDialogue]);

  const handlePetTommy = () => {
    triggerHapticAndSound('tap');
    sitSinceRef.current = performance.now();
    const lines = PET_LINES[lang];
    const entry = lines[petIdxRef.current % lines.length];
    petIdxRef.current += 1;
    triggerDialogue(entry, 4200);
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

  const isAngryDizzy = mode === 'dizzy' && dizzyCount >= 3;

  return (
    <>
      {/* Home Divider Rail inside Profile Header */}
      <div ref={trackRef} className="relative w-full h-[50px] sm:h-[30px] select-none">
        <div className="absolute left-0 right-0 bottom-0 h-[1px]" style={dashedX} />

        {/* Home Peeking Tommy (also serves as BlueprintLoader PET anchor) */}
        <button
          ref={homeCatRef}
          type="button"
          data-bp="cat"
          onClick={handlePetTommy}
          onMouseEnter={() => {
            if (!showBubble && mode === 'home') {
              const lines = HOME_LINES[lang];
              triggerDialogue(lines[homeIdxRef.current % lines.length], 4000);
              homeIdxRef.current += 1;
            }
          }}
          aria-label={
            lang === 'id' ? 'Tommy, kucing peliharaan interaktif' : 'Tommy, interactive cat pet'
          }
          className={`group absolute bottom-[1px] left-0 p-0 border-0 bg-transparent focus:outline-none will-change-transform transition-opacity duration-150 ${
            mode === 'home' ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
          }`}
          style={{ width: 36, height: 22 }}
        >
          {/* Speech Bubble while at Home (Pure Text, Zero Emojis) */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-[27px] left-[-4px] sm:left-1/2 sm:-translate-x-1/2 whitespace-nowrap px-2 py-[2.5px] rounded-[7px] bg-white dark:bg-neutral-900 border border-[#b8b2ac] dark:border-neutral-600 text-[9.5px] font-mono font-medium text-neutral-700 dark:text-neutral-200 shadow-[0_2px_6px_rgba(0,0,0,0.08)] transition-all duration-200 z-30 ${
              mode === 'home' && showBubble
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-1 scale-95'
            }`}
          >
            {bubbleText}
            <span className="absolute -bottom-[4px] left-[18px] sm:left-1/2 sm:-translate-x-1/2 w-[6px] h-[6px] bg-white dark:bg-neutral-900 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45" />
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

      {/* Full-Body Roaming / Sitting / Dizzy Sprawled Tommy Overlay */}
      {mounted &&
        createPortal(
          <div
            ref={roamWrapRef}
            data-tommy-state={mode}
            data-tommy-expression={expression}
            data-tommy-dizzy-count={dizzyCount}
            className={`fixed top-0 left-0 z-[45] select-none will-change-transform ${
              mode === 'home' ? 'opacity-0 pointer-events-none invisible' : 'opacity-100 visible'
            } ${
              mode === 'sitting' || mode === 'dizzy' ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{ width: 52, height: 40 }}
          >
            {/* Spontaneous / Pet / Dizzy / Cute-Angry Speech Bubble (Pure Text, Zero Emojis) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute ${
                bubbleBelow ? 'top-[42px]' : '-top-[29px]'
              } ${bubbleAlignClass} whitespace-nowrap px-2.5 py-[3px] rounded-[8px] backdrop-blur-xs border text-[10px] font-mono font-medium shadow-[0_3px_10px_rgba(0,0,0,0.12)] transition-all duration-200 ${
                isAngryDizzy
                  ? 'bg-rose-50/98 dark:bg-rose-950/95 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                  : 'bg-white/96 dark:bg-neutral-900/96 border-[#b8b2ac] dark:border-neutral-600 text-neutral-700 dark:text-neutral-200'
              } ${
                mode !== 'home' && showBubble
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-1 scale-95'
              }`}
            >
              {bubbleText}
              {!bubbleBelow && (
                <span
                  className={`absolute -bottom-[4px] ${tailPosClass} w-[6px] h-[6px] border-r border-b rotate-45 ${
                    isAngryDizzy
                      ? 'bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-700'
                      : 'bg-white dark:bg-neutral-900 border-[#b8b2ac] dark:border-neutral-600'
                  }`}
                />
              )}
            </div>

            {mode !== 'home' && <PixelEmoteOverlay expression={expression} emoteAlt={emoteAlt} />}

            {mode === 'dizzy' ? (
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
