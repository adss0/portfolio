import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import type { Engine } from '../lib/engine';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { profile } from '../data/profile';
import { Sculpture } from './Sculpture';

const SOURCE = `${profile.github}/portfolio/tree/main/src/lib/engine`;
const DESKTOP_WORDS = 100_000;
const PHONE_WORDS = 34_000;

export const CodeEngine = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<'loading' | 'ready' | 'unsupported'>('loading');
  const [apart, setApart] = useState(false);
  const [turned, setTurned] = useState(false);
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);

  useEffect(() => {
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    if (!canvas || !slot) return;
    const cancel = new AbortController();

    // Loaded separately, so the page's text never waits for the 3D code.
    const start = async () => {
      const { createEngine } = await import('../lib/engine');
      if (cancel.signal.aborted) return;
      const engine = await createEngine(canvas, {
        slot,
        words: window.innerWidth < 760 ? PHONE_WORDS : DESKTOP_WORDS,
        narrow: () => window.innerWidth <= 960,
        still: reducedMotion,
        signal: cancel.signal,
        onTurn: () => setTurned(true),
        onPoint: (part) => {
          const label = labelRef.current;
          if (!label) return;
          label.classList.toggle('on', Boolean(part));
          if (!part) return;
          label.textContent = part.name;
          const x = Math.min(part.x + 16, window.innerWidth - label.offsetWidth - 12);
          label.style.transform = `translate(${x}px, ${Math.max(part.y - 44, 8)}px)`;
        },
      });
      if (cancel.signal.aborted) return engine?.destroy();
      engineRef.current = engine;
      setApart(false);
      setState(engine ? 'ready' : 'unsupported');
    };
    start().catch(() => { if (!cancel.signal.aborted) setState('unsupported'); });

    return () => {
      cancel.abort();
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [reducedMotion]);

  // Without WebGL, fall back to the simpler canvas shape.
  if (state === 'unsupported') return <Sculpture />;

  // Hold to rev, with a mouse, a finger or the keyboard.
  const press = () => {
    engineRef.current?.setThrottle(true);
    setApart(false);
  };
  const release = () => engineRef.current?.setThrottle(false);
  const isPressKey = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter';
  const throttle = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      press();
    },
    onPointerUp: release,
    onPointerCancel: release,
    onKeyDown: (event: KeyboardEvent) => {
      if (!isPressKey(event)) return;
      event.preventDefault();
      if (!event.repeat) press();
    },
    onKeyUp: (event: KeyboardEvent) => { if (isPressKey(event)) release(); },
    onBlur: release,
    // Screen readers click without a pointer or key.
    onClick: (event: MouseEvent) => {
      if (event.detail) return;
      press();
      release();
    },
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
  };
  const toggleApart = () => {
    engineRef.current?.setApart(!apart);
    setApart(!apart);
  };

  return (
    <>
      <canvas className="engine-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="engine-slot" ref={slotRef} aria-hidden="true" />
      <span className="engine-label" ref={labelRef} aria-hidden="true" />
      <div className={state === 'ready' ? 'engine-note label ready' : 'engine-note label'}>
        <div className="engine-buttons">
          {!reducedMotion && <button type="button" className="engine-rev" title="Hold to rev. Plays a sound." {...throttle}>Hold to rev</button>}
          <button type="button" onClick={toggleApart}>{apart ? 'Put it together' : 'Take it apart'}</button>
        </div>
        <a href={SOURCE} target="_blank" rel="noreferrer">Drawn with its own source code <span aria-hidden="true">↗</span></a>
        <span className={turned && !apart ? 'engine-hint done' : 'engine-hint'} aria-hidden="true">
          {apart ? `${touch ? 'Tap' : 'Hover over'} a part for its name` : `${touch ? 'Swipe' : 'Drag'} to turn it`}
        </span>
      </div>
    </>
  );
};
