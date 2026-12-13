import type { ReactNode } from 'react';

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
      <div
        className="absolute -inset-[15%]"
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
        className={`font-display uppercase leading-[0.85] tracking-tight text-ink ${
          big ? 'text-8xl sm:text-[9rem]' : 'text-6xl sm:text-7xl'
        }`}
        style={{ WebkitTextStroke: '8px #fff', paintOrder: 'stroke fill' }}
      >
        {word}
      </h1>
      {badge && (
        <span
          className={`-mt-2 -rotate-3 rounded-2xl border-[3px] border-ink bg-paper px-4 py-1 font-badge uppercase text-violet text-outline ${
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
export function DoodleArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 70"
      className={`h-12 w-40 text-ink ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <path d="M212 40 C 190 2, 140 6, 150 30 C 160 52, 110 62, 70 52 C 50 47, 34 40, 18 34" strokeDasharray="9 9" />
      <path d="M30 22 L 12 33 L 32 44" strokeLinejoin="round" />
    </svg>
  );
}

/** Pastille violette décorative (coin de carte). */
export function CornerBlob({ icon = 'bolt' }: { icon?: string }) {
  return (
    <div
      aria-hidden
      className="absolute -right-4 -top-5 flex h-16 w-16 rotate-12 items-center justify-center rounded-full bg-violet text-white shadow-lg ring-4 ring-paper"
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
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-md'}`}>
        {title && (
          <div className="relative z-10 mb-[-18px]">
            <QuizTitle word={title} badge={badge} size={titleSize} />
          </div>
        )}
        <div className="quiz-card pt-10">
          {icon && <CornerBlob icon={icon} />}
          {children}
        </div>
      </div>
    </main>
  );
}

export function Spinner() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-14 w-14 animate-spin rounded-full border-[5px] border-paper border-t-ink" />
    </div>
  );
}
