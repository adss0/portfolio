import { useEffect, useRef, useState } from 'react';
import { createCodeFlower } from '../lib/codeFlower';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { profile } from '../data/profile';
import { Sculpture } from './Sculpture';

const SOURCE = `${profile.github}/portfolio/blob/main/src/lib/codeFlower.ts`;
const SEEN_KEY = 'flower-seen';
const DESKTOP_WORDS = 52000;
const PHONE_WORDS = 20000;

// Storage can be blocked; the intro then simply plays again.
const hasSeenIntro = () => {
  try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
};
const rememberIntro = () => {
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* nothing to remember it with */ }
};

export const CodeFlower = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [supported, setSupported] = useState(true);
  const [turned, setTurned] = useState(false);
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);

  useEffect(() => {
    if (!canvasRef.current || !slotRef.current) return;
    const destroy = createCodeFlower(canvasRef.current, {
      slot: slotRef.current,
      count: window.innerWidth < 760 ? PHONE_WORDS : DESKTOP_WORDS,
      narrow: () => window.innerWidth <= 960,
      still: reducedMotion,
      startOpen: hasSeenIntro(),
      onBloomed: rememberIntro,
      onTurn: () => setTurned(true),
    });
    if (!destroy) setSupported(false);
    return () => destroy?.();
  }, [reducedMotion]);

  // Without WebGL, fall back to the simpler canvas shape.
  if (!supported) return <Sculpture />;

  return (
    <>
      <canvas className="flower-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="flower-slot" ref={slotRef} aria-hidden="true" />
      <p className="flower-note label">
        <a href={SOURCE} target="_blank" rel="noreferrer">Drawn with its own source code <span aria-hidden="true">↗</span></a>
        <span className={turned ? 'flower-hint done' : 'flower-hint'} aria-hidden="true">{touch ? 'Swipe' : 'Drag'} to turn it</span>
      </p>
    </>
  );
};
