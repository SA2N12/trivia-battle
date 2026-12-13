import type { CSSProperties, ReactNode } from 'react';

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
          big ? 'text-[clamp(3.5rem,11vh,9rem)]' : 'text-[clamp(2.75rem,8vh,4.5rem)]'
        }`}
        style={{ WebkitTextStroke: '8px #fff', paintOrder: 'stroke fill' }}
      >
        {word}
      </h1>
      {badge && (
        <span
          className={`anim-badge -mt-2 -rotate-3 rounded-2xl border-[3px] border-ink bg-paper px-4 py-1 font-badge uppercase text-violet text-outline ${
            big ? 'text-[clamp(1.5rem,4.4vh,3rem)]' : 'text-[clamp(1.25rem,3.4vh,1.875rem)]'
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
  return (
    <main className="flex h-dvh flex-col items-center justify-center px-4 py-[clamp(0.5rem,2.5vh,2rem)]">
      <div className={`flex max-h-full w-full flex-col ${wide ? 'max-w-xl' : 'max-w-md'}`}>
        {title && (
          <div className="relative z-10 mb-[-18px] shrink-0">
            <QuizTitle word={title} badge={badge} size={titleSize} />
          </div>
        )}
        <div className="quiz-card anim-card flex min-h-0 flex-col pt-[clamp(1.75rem,4vh,2.5rem)]">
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
