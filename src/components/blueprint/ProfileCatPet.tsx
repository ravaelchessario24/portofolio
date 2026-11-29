import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '../../lib/content';
import { triggerHapticAndSound } from '../../lib/feedback';
import { dashedX } from './BlueprintHelpers';

interface ProfileCatPetProps {
  lang: Lang;
}

type CatMode = 'home' | 'running' | 'sitting' | 'returning';

const SPONTANEOUS_LINES: Record<Lang, string[]> = {
  id: [
    'Aku Tommy, kamu siapa?',
    'Belai aku...',
    'Halo! Aku Tommy, kucingnya Ravael',
    'Eh, kursornya mau ke mana?',
    'Jangan lupa cek proyeknya ya 👀',
    'Data mentahnya udah rapi belum?',
    'Ikut jalan-jalan di sini boleh ya~',
    'SQL-nya jangan lupa di-run di bawah!',
  ],
  en: [
    "I'm Tommy, what's your name?",
    'Pet me...',
    "Hi! I'm Tommy, Ravael's cat",
    "Hey, where's that cursor going?",
    "Don't forget to check the projects 👀",
    'Is that raw dataset cleaned yet?',
    'Mind if I tag along here?~',
    "Don't forget to run the SQL query below!",
  ],
};

const PET_LINES: Record<Lang, string[]> = {
  id: [
    'Purrr... makasih udah dibelai! ♥',
    'Meow~ nyaman banget ♥',
    'Hehe geli... belai lagi dong!',
    'Senangnya ada tamu baik ♥',
  ],
  en: [
    'Purrr... thanks for the pets! ♥',
    'Meow~ that feels so cozy ♥',
    'Hehe that tickles... more pets!',
    'Yay, my favorite visitor ♥',
  ],
};

const RETURN_LINE: Record<Lang, string> = {
  id: 'Aku balik ke tempatku dulu ya~',
  en: 'Heading back to my spot now~',
};

const LOADER_GUARD_MS = 2450; // Stay still at home while BlueprintLoader aligns 1:1
const LEAVE_HOME_DELAY_MS = 580; // Gentle delay before leaving home so visitors aren't startled
const CHASE_DELAY_MS = 420; // Polite pause before chasing cursor again
const SIT_RETURN_IDLE_MS = 10_000; // Return home after > 10 seconds of sitting
const MOVE_DEADZONE_PX = 48; // Ignore tiny cursor micro-movements while sitting

/* ============================================================================
   PIXEL ART SPRITES (Ginger & Cream Tabby "Tommy")
   Palette:
   - Outline / Pupils: #3a2a1f
   - Ginger coat:      #f2a65a
   - Tabby stripes:    #d98334
   - Inner ear / Nose: #f4a6b8
   - White fur / Paws: #fffaf2
   - Soft cheeks:      #fbe1c7
   - Golden iris:      #e9a23b
   ============================================================================ */

function PeekingTommySvg({
  blinking,
  eyeDir,
  pouncing,
}: {
  blinking: boolean;
  eyeDir: -1 | 0 | 1;
  pouncing: boolean;
}) {
  const leftPupilX = 5 + eyeDir;
  const rightPupilX = 12 + eyeDir;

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
      <rect x="14" y="0" width="3" height="2" fill="#3a2a1f" />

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

      {/* Golden Eyes */}
      <rect x="1" y="7" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="7" y="7" width="4" height="2" fill="#fffaf2" />
      <rect x="14" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="16" y="7" width="1" height="2" fill="#3a2a1f" />

      {blinking ? (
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
        </>
      )}

      {/* Cheeks + Pink Nose + Little White Paws on the Line */}
      <rect x="1" y="9" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="2" y="10" width="2" height="1" fill="#fffaf2" />
      <rect x="4" y="9" width="3" height="2" fill="#fbe1c7" />
      <rect x="7" y="9" width="1" height="2" fill="#fffaf2" />
      <rect x="8" y="9" width="2" height="2" fill="#f4a6b8" />
      <rect x="10" y="9" width="1" height="2" fill="#fffaf2" />
      <rect x="11" y="9" width="3" height="2" fill="#fbe1c7" />
      <rect x="14" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="14" y="10" width="2" height="1" fill="#fffaf2" />
      <rect x="16" y="9" width="1" height="2" fill="#3a2a1f" />
    </svg>
  );
}

function RunningTommySvg({
  frame,
  facingLeft,
}: {
  frame: number;
  facingLeft: boolean;
}) {
  const stride = frame % 4;
  const bounceY = stride === 0 || stride === 2 ? -1.5 : 0;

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

      {/* Animated Wagging Tail (Left side x=0..5) */}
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

      {/* Torso Outline & Ginger Coat (x=5..16, y=7..13) */}
      <rect x="6" y="7" width="9" height="1" fill="#3a2a1f" />
      <rect x="5" y="8" width="1" height="5" fill="#3a2a1f" />
      <rect x="6" y="8" width="9" height="4" fill="#f2a65a" />
      {/* Tabby Back Stripes */}
      <rect x="8" y="8" width="2" height="3" fill="#d98334" />
      <rect x="11" y="8" width="2" height="3" fill="#d98334" />
      {/* White Belly & Chest */}
      <rect x="7" y="12" width="9" height="2" fill="#fffaf2" />
      <rect x="6" y="13" width="9" height="1" fill="#3a2a1f" />

      {/* Head Facing Forward-Right (x=13..22, y=1..11) */}
      {/* Ears */}
      <rect x="14" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="15" y="2" width="1" height="2" fill="#f4a6b8" />
      <rect x="19" y="1" width="2" height="2" fill="#3a2a1f" />
      <rect x="19" y="2" width="1" height="2" fill="#f4a6b8" />

      {/* Head Top & Cheeks */}
      <rect x="14" y="3" width="7" height="1" fill="#3a2a1f" />
      <rect x="13" y="4" width="1" height="6" fill="#3a2a1f" />
      <rect x="14" y="4" width="7" height="6" fill="#f2a65a" />
      <rect x="21" y="4" width="1" height="6" fill="#3a2a1f" />

      {/* Forehead Stripe + Cream Muzzle Blaze */}
      <rect x="16" y="4" width="2" height="2" fill="#d98334" />
      <rect x="18" y="5" width="2" height="5" fill="#fffaf2" />

      {/* Golden Eye + Pupil + Pink Nose */}
      <rect x="16" y="6" width="2" height="2" fill="#e9a23b" />
      <rect x="17" y="6" width="1" height="2" fill="#3a2a1f" />
      <rect x="20" y="6" width="1" height="2" fill="#3a2a1f" />
      <rect x="21" y="7" width="1" height="2" fill="#f4a6b8" />
      <rect x="15" y="8" width="3" height="2" fill="#fbe1c7" />
      <rect x="14" y="10" width="7" height="1" fill="#3a2a1f" />

      {/* 4-Frame Galloping Legs with White Socks (#fffaf2) */}
      {stride === 0 && (
        <>
          {/* Extended Leap: Hind legs stretched back, front legs stretched forward */}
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
          {/* Mid Gather: Legs tucked neatly underneath */}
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
          {/* Alternating Stride */}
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
          {/* Push-off Stride */}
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
}: {
  blinking: boolean;
  eyeDir: -1 | 0 | 1;
  tailUp: boolean;
  pouncing: boolean;
}) {
  const leftPupilX = 5 + eyeDir;
  const rightPupilX = 12 + eyeDir;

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

      {/* Gently Swaying Tail on the Right (x=15..21) */}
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
      <rect x="14" y="0" width="3" height="2" fill="#3a2a1f" />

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

      {/* Eyes */}
      {blinking ? (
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
        </>
      )}

      {/* Cheeks + Pink Nose */}
      <rect x="4" y="9" width="3" height="1" fill="#fbe1c7" />
      <rect x="8" y="9" width="3" height="1" fill="#f4a6b8" />
      <rect x="11" y="9" width="3" height="1" fill="#fbe1c7" />
      <rect x="3" y="10" width="13" height="1" fill="#3a2a1f" />

      {/* Upright Plump Sitting Body (y=11..18) */}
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

export function ProfileCatPet({ lang }: ProfileCatPetProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const homeCatRef = useRef<HTMLButtonElement>(null);
  const roamWrapRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<CatMode>('home');
  const [facingLeft, setFacingLeft] = useState(false);
  const [runFrame, setRunFrame] = useState(0);
  const [tailUp, setTailUp] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [eyeDir, setEyeDir] = useState<-1 | 0 | 1>(0);
  const [pouncing, setPouncing] = useState(false);
  const [hearted, setHearted] = useState(false);

  const [bubbleText, setBubbleText] = useState<string>(lang === 'id' ? 'Halo!' : 'Hi!');
  const [showBubble, setShowBubble] = useState<boolean>(true);
  const [bubbleAlign, setBubbleAlign] = useState<'left' | 'center' | 'right'>('center');
  const [bubbleBelow, setBubbleBelow] = useState<boolean>(false);

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const spontaneousIdxRef = useRef<number>(0);
  const petIdxRef = useRef<number>(0);
  const bubbleHideTimerRef = useRef<number>(0);
  const sitSinceRef = useRef<number>(0);

  const triggerBubble = useCallback((text: string, durationMs = 4300) => {
    window.clearTimeout(bubbleHideTimerRef.current);
    setBubbleText(text);
    setShowBubble(true);
    bubbleHideTimerRef.current = window.setTimeout(() => {
      setShowBubble(false);
    }, durationMs);
  }, []);

  // Update initial greeting when language switches if still showing initial Halo!/Hi!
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
    };
  }, []);

  // Spontaneous unexpected chat bubbles (no click required!)
  useEffect(() => {
    let nextTimer = 0;

    // Hide initial "Halo!" after 3.8s, then introduce Tommy!
    const introTimer = window.setTimeout(() => {
      const lines = SPONTANEOUS_LINES[langRef.current];
      const firstLine = lines[0]; // "Aku Tommy, kamu siapa?" / "I'm Tommy, what's your name?"
      spontaneousIdxRef.current = 1;
      triggerBubble(firstLine, 4600);
    }, 4200);

    const scheduleNext = () => {
      const delay = 8200 + Math.random() * 4200; // Every ~8.2–12.4s
      nextTimer = window.setTimeout(() => {
        if (document.visibilityState === 'visible') {
          const lines = SPONTANEOUS_LINES[langRef.current];
          const idx = spontaneousIdxRef.current % lines.length;
          // Ensure the first two signature lines ("Aku Tommy..." & "Belai aku...") appear early, then mix!
          spontaneousIdxRef.current += 1;
          triggerBubble(lines[idx], 4400);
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
  }, [triggerBubble]);

  // Natural blinking & gentle tail sway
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

    return () => {
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(closeTimeout);
      window.clearInterval(tailTimer);
    };
  }, []);

  // Main 2D Roaming State Machine (Home -> Polite Delay -> Running -> Sitting -> >10s -> Returning -> Home)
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
      const w = track.clientWidth || 400;
      return Math.max(14, Math.min(w - 50, Math.round(w * 0.72)));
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

    // Place home cat deterministically at 72% width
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

    const isOverlayBlocking = () =>
      Boolean(document.querySelector('[role="dialog"], .mem-overlay.is-open'));

    const computeTargetNearCursor = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Polite offset beside & slightly below cursor tip so Tommy never crowds hovered buttons/text
      const sideOffset = posX <= cursorX ? -56 : 34;
      const rawX = cursorX + sideOffset;
      const rawY = cursorY + 14;
      return {
        tx: Math.max(14, Math.min(vw - 58, rawX)),
        ty: Math.max(16, Math.min(vh - 54, rawY)),
      };
    };

    const syncBubbleEdgeSafety = (x: number, y: number) => {
      const vw = window.innerWidth;
      const nextAlign: 'left' | 'center' | 'right' =
        x < 105 ? 'left' : x > vw - 150 ? 'right' : 'center';
      const nextBelow = y < 44;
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
        setMode(next);
      }
    };

    const startRunningFromCurrent = () => {
      if (!pointerInsidePage || document.visibilityState !== 'visible' || isOverlayBlocking()) {
        return;
      }
      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        posX = Math.max(14, Math.min(window.innerWidth - 58, home.x));
        posY = Math.max(14, Math.min(window.innerHeight - 54, home.y - 12));
        velX = 0;
        velY = -18; // Cute little hop up out of his home divider!
      }
      syncBubbleEdgeSafety(posX, posY);
      setModeSync('running');
    };

    const scheduleChase = (delayMs: number) => {
      if (chaseScheduledTimer) return;
      chaseScheduledTimer = window.setTimeout(() => {
        chaseScheduledTimer = 0;
        startRunningFromCurrent();
      }, delayMs);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerInsidePage = true;
      cursorX = e.clientX;
      cursorY = e.clientY;

      // Update eye glance direction
      const refX = currentMode === 'home' ? getHomeViewportPos().x + 18 : posX + 22;
      const dxEye = cursorX - refX;
      const nextEye: -1 | 0 | 1 = dxEye < -20 ? -1 : dxEye > 20 ? 1 : 0;
      if (nextEye !== lastEyeDir) {
        lastEyeDir = nextEye;
        setEyeDir(nextEye);
      }

      // Wait until initial BlueprintLoader completes so initial wireframe aligns 1:1
      const sinceMount = performance.now() - mountTime;
      if (sinceMount < LOADER_GUARD_MS || isOverlayBlocking()) return;

      if (currentMode === 'home') {
        const home = getHomeViewportPos();
        const distFromHome = Math.hypot(cursorX - (home.x + 18), cursorY - (home.y + 11));
        if (distFromHome > 54) {
          scheduleChase(LEAVE_HOME_DELAY_MS);
        }
      } else if (currentMode === 'sitting') {
        const { tx, ty } = computeTargetNearCursor();
        const dist = Math.hypot(tx - posX, ty - posY);
        if (dist >= MOVE_DEADZONE_PX) {
          scheduleChase(CHASE_DELAY_MS);
        }
      } else if (currentMode === 'returning') {
        const { tx, ty } = computeTargetNearCursor();
        const dist = Math.hypot(tx - posX, ty - posY);
        if (dist >= MOVE_DEADZONE_PX) {
          scheduleChase(CHASE_DELAY_MS);
        }
      }
    };

    const onMouseLeavePage = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerInsidePage = false;
        if (chaseScheduledTimer) {
          window.clearTimeout(chaseScheduledTimer);
          chaseScheduledTimer = 0;
        }
        // If Tommy was mid-run when cursor left the portfolio window, sit calmly where he is (10s timer will send him home)
        if (currentMode === 'running') {
          sitSinceRef.current = performance.now();
          setModeSync('sitting');
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        pointerInsidePage = false;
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
      } else if (currentMode === 'running') {
        if (isOverlayBlocking()) {
          setModeSync('returning');
        } else {
          const { tx, ty } = computeTargetNearCursor();
          const dx = tx - posX;
          const dy = ty - posY;
          const dist = Math.hypot(dx, dy);

          if (dist < 5) {
            posX = tx;
            posY = ty;
            velX = 0;
            velY = 0;
            sitSinceRef.current = now;
            syncBubbleEdgeSafety(posX, posY);
            setModeSync('sitting');
          } else {
            // Smooth spring-damped velocity steering (~215 px/s max speed, soft arrival within 55px)
            const maxSpeed = 215;
            const desiredSpeed = dist < 55 ? Math.max(38, (dist / 55) * maxSpeed) : maxSpeed;
            const desiredVx = (dx / dist) * desiredSpeed;
            const desiredVy = (dy / dist) * desiredSpeed;
            const steer = 1 - Math.exp(-9.5 * dt);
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
        // After sitting undisturbed for > 10 seconds, run smoothly back home!
        if (now - sitSinceRef.current >= SIT_RETURN_IDLE_MS) {
          triggerBubble(RETURN_LINE[langRef.current], 3200);
          setModeSync('returning');
        }
      } else if (currentMode === 'returning') {
        const home = getHomeViewportPos();
        // If home divider is scrolled far off-screen above/below, run to top/bottom edge along home X then tuck home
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
  }, [triggerBubble]);

  const handlePetTommy = () => {
    triggerHapticAndSound('tap');
    sitSinceRef.current = performance.now(); // Reset 10s idle timer when petted!
    const lines = PET_LINES[lang];
    const line = lines[petIdxRef.current % lines.length];
    petIdxRef.current += 1;
    triggerBubble(line, 4200);
    setPouncing(true);
    setHearted(true);
    window.setTimeout(() => setPouncing(false), 280);
    window.setTimeout(() => setHearted(false), 900);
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

  return (
    <>
      {/* Home Divider Rail inside Profile Header */}
      <div ref={trackRef} className="relative w-full h-[26px] select-none">
        <div className="absolute left-0 right-0 bottom-0 h-[1px]" style={dashedX} />

        {/* Home Peeking Tommy (also serves as BlueprintLoader PET anchor) */}
        <button
          ref={homeCatRef}
          type="button"
          data-bp="cat"
          onClick={handlePetTommy}
          onMouseEnter={() => {
            if (!showBubble) {
              const lines = SPONTANEOUS_LINES[lang];
              triggerBubble(lines[spontaneousIdxRef.current % lines.length], 4000);
              spontaneousIdxRef.current += 1;
            }
          }}
          aria-label={
            lang === 'id' ? 'Tommy — kucing peliharaan interaktif' : 'Tommy — interactive cat pet'
          }
          className={`group absolute bottom-[1px] left-0 p-0 border-0 bg-transparent focus:outline-none will-change-transform transition-opacity duration-150 ${
            mode === 'home' ? 'opacity-100 cursor-pointer' : 'opacity-0 pointer-events-none'
          }`}
          style={{ width: 36, height: 22 }}
        >
          {/* Speech Bubble while at Home */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-[27px] right-[-10px] sm:left-1/2 sm:right-auto sm:-translate-x-1/2 whitespace-nowrap px-2 py-[2.5px] rounded-[7px] bg-white dark:bg-neutral-900 border border-[#b8b2ac] dark:border-neutral-600 text-[9.5px] font-mono font-medium text-neutral-700 dark:text-neutral-200 shadow-[0_2px_6px_rgba(0,0,0,0.08)] transition-all duration-200 z-30 ${
              mode === 'home' && showBubble
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-1 scale-95'
            }`}
          >
            {bubbleText}
            <span className="hidden sm:block absolute -bottom-[4px] left-1/2 -translate-x-1/2 w-[6px] h-[6px] bg-white dark:bg-neutral-900 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45" />
          </span>

          {hearted && mode === 'home' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-rose-500 animate-bounce"
            >
              ♥
            </span>
          )}

          <PeekingTommySvg blinking={blinking} eyeDir={eyeDir} pouncing={pouncing} />
        </button>
      </div>

      {/* Full-Body Roaming Tommy Overlay (Portal to document.body) */}
      {mounted &&
        createPortal(
          <div
            ref={roamWrapRef}
            data-tommy-state={mode}
            className={`fixed top-0 left-0 z-[45] select-none will-change-transform ${
              mode === 'home' ? 'opacity-0 pointer-events-none invisible' : 'opacity-100 visible'
            } ${mode === 'sitting' ? 'pointer-events-auto' : 'pointer-events-none'}`}
            style={{ width: 48, height: 40 }}
          >
            {/* Spontaneous / Pet Speech Bubble */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute ${
                bubbleBelow ? 'top-[42px]' : '-top-[29px]'
              } ${bubbleAlignClass} whitespace-nowrap px-2.5 py-[3px] rounded-[8px] bg-white/96 dark:bg-neutral-900/96 backdrop-blur-xs border border-[#b8b2ac] dark:border-neutral-600 text-[10px] font-mono font-medium text-neutral-700 dark:text-neutral-200 shadow-[0_3px_10px_rgba(0,0,0,0.12)] transition-all duration-200 ${
                mode !== 'home' && showBubble
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-1 scale-95'
              }`}
            >
              {bubbleText}
              {!bubbleBelow && (
                <span
                  className={`absolute -bottom-[4px] ${tailPosClass} w-[6px] h-[6px] bg-white dark:bg-neutral-900 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45`}
                />
              )}
            </div>

            {/* Floating Heart on Pet */}
            {hearted && mode !== 'home' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 text-[11px] text-rose-500 animate-bounce"
              >
                ♥
              </span>
            )}

            {mode === 'sitting' ? (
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
                />
              </button>
            ) : (
              <div aria-hidden="true" className="pointer-events-none">
                <RunningTommySvg frame={runFrame} facingLeft={facingLeft} />
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
