'use client';

import { useEffect, useState } from 'react';
import { sfx } from '../lib/sound';

const STEPS = ['3', '2', '1', 'GO !'];

/** Compte à rebours 3-2-1-GO (dure ~3 s, comme la phase « countdown » du jeu). */
export function Countdown() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 800);
    return () => clearInterval(id);
  }, []);

  // Un bip par chiffre, un son plus aigu pour « GO ! »
  useEffect(() => {
    if (step === STEPS.length - 1) sfx.go();
    else sfx.countdown();
  }, [step]);

  const label = STEPS[step];
  const isGo = step === STEPS.length - 1;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="quiz-card anim-card flex max-w-sm flex-col items-center py-10 text-center">
        <p className="text-lg font-semibold uppercase tracking-widest text-violet">Prêts ?</p>
        <div className="my-6 flex h-44 items-center justify-center">
          <div
            key={step}
            className={`anim-count font-display leading-none ${
              isGo ? 'text-8xl text-violet text-outline' : 'text-[8.5rem] text-ink'
            }`}
          >
            {label}
          </div>
        </div>
        <p className="font-medium text-ink/60">La partie commence...</p>
      </div>
    </main>
  );
}
