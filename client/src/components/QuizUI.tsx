'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

/**
 * Réduit proportionnellement le contenu s'il est plus haut que l'écran,
 * pour ne jamais avoir de défilement. Sur un grand écran, scale reste à 1.
 */
function useFitToScreen() {
  const outer = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    // ResizeObserver se déclenche une première fois dès l'observation, avant l'affichage.
    const ro = new ResizeObserver(() => {
      const cs = getComputedStyle(o);
      const available = o.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const needed = i.offsetHeight; // hauteur réelle, non affectée par le scale
      setScale(needed > available ? Math.max(0.55, available / needed) : 1);
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  return { outer, inner, scale };
}

/** Fond en damier violet/blanc, ondulé par un filtre SVG. */
export function CheckerBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-violet">
      <svg className="absolute h-0 w-0">
        <filter id="quiz-wave" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.004" numOctaves="1" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="130" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="anim-bg absolute -inset-[15%]">
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: '#ffffff',
            backgroundImage:
              'repeating-conic-gradient(var(--violet) 0% 25%, transparent 0% 50%)',
            backgroundSize: '84px 84px',
            filter: 'url(#quiz-wave)',
            transform: 'rotate(-8deg)',
          }}
        />
      </div>
    </div>
  );
}

/** Grand titre condensé + badge contouré, façon « QUIZ TIME ». */
export function QuizTitle({
  word,
  badge,
  size = 'lg',
}: {
  word: string;
  badge?: string;
  size?: 'lg' | 'md';
}) {
  const big = size === 'lg';
  return (
    <div className="relative flex flex-col items-center select-none">
      <h1
        className={`anim-title font-display uppercase leading-[0.85] tracking-tight text-ink ${
          big ? 'text-8xl sm:text-[9rem]' : 'text-6xl sm:text-7xl'
        }`}
        style={{ WebkitTextStroke: '8px #fff', paintOrder: 'stroke fill' }}
      >
        {word}
      </h1>
      {badge && (
        <span
          className={`anim-badge -mt-2 -rotate-3 rounded-2xl border-[3px] border-ink bg-paper px-4 py-1 font-badge uppercase text-violet text-outline ${
            big ? 'text-4xl sm:text-5xl' : 'text-3xl'
          }`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

/** Petite flèche en pointillés dessinée à la main. */
export function DoodleArrow({ className = 'h-12 w-40' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 70"
      className={`shrink-0 text-ink ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      {/* pathLength=100 + tirets 4/4 : le trait se termine toujours par un tiret, collé à la pointe */}
      <path
        d="M212 40 C 190 2, 140 6, 150 30 C 160 52, 110 62, 70 52 C 50 47, 34 40, 18 34"
        pathLength={100}
        strokeDasharray="4 4"
      />
      {/* Pointe orientée selon la tangente de fin de courbe (direction −16, −6) */}
      <path d="M36.1 31.2 L 18 34 L 29.8 48" strokeLinejoin="round" />
    </svg>
  );
}

/** Pastille violette décorative (coin de carte). */
export function CornerBlob({ icon = 'bolt' }: { icon?: string }) {
  return (
    <div
      aria-hidden
      className="anim-bob absolute -right-4 -top-5 flex h-16 w-16 rotate-12 items-center justify-center rounded-full bg-violet text-white shadow-lg ring-4 ring-paper"
    >
      <span className="material-symbols-outlined" style={{ fontSize: '34px' }}>
        {icon}
      </span>
    </div>
  );
}

/** Mise en page standard : titre au-dessus d'une carte blanche. */
export function QuizScreen({
  children,
  title,
  badge,
  icon,
  wide = false,
  titleSize = 'md',
}: {
  children: ReactNode;
  title?: string;
  badge?: string;
  icon?: string;
  wide?: boolean;
  titleSize?: 'lg' | 'md';
}) {
  const { outer, inner, scale } = useFitToScreen();
  return (
    <main
      ref={outer}
      className="flex h-dvh flex-col items-center justify-center overflow-hidden px-4 py-4"
    >
      <div
        ref={inner}
        className={`w-full shrink-0 ${wide ? 'max-w-xl' : 'max-w-md'}`}
        style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
      >
        {title && (
          <div className="relative z-10 mb-[-18px]">
            <QuizTitle word={title} badge={badge} size={titleSize} />
          </div>
        )}
        <div className="quiz-card anim-card pt-10">
          {icon && <CornerBlob icon={icon} />}
          {children}
        </div>
      </div>
    </main>
  );
}

/** Pluie de confettis (valeurs pseudo-aléatoires déterministes). */
export function Confetti({ count = 80 }: { count?: number }) {
  const colors = ['var(--violet)', '#ffd43b', '#ff6b9d', '#22b573', '#ffffff', 'var(--ink)'];
  const rnd = (i: number, salt: number) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <div aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${rnd(i, 1) * 100}vw`,
              background: colors[i % colors.length],
              border: '2px solid var(--ink)',
              '--drift': `${(rnd(i, 2) - 0.5) * 240}px`,
              '--spin': `${(rnd(i, 3) - 0.5) * 1440}deg`,
              '--dur': `${2.6 + rnd(i, 4) * 2.2}s`,
              '--delay': `${rnd(i, 5) * 1.2}s`,
              width: `${8 + rnd(i, 6) * 8}px`,
              height: `${10 + rnd(i, 7) * 10}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-14 w-14 animate-spin rounded-full border-[5px] border-paper border-t-ink" />
    </div>
  );
}
