'use client';

/**
 * Bruitages synthétisés avec la Web Audio API (aucun fichier audio).
 * Le contexte audio est créé au premier geste de l'utilisateur (exigence des navigateurs).
 */

const MUTE_KEY = 'trivia-muted';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  muted = localStorage.getItem(MUTE_KEY) === '1';
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

type Wave = OscillatorType;

/** Une note : fréquence (ou glissando from→to), durée, forme d'onde, départ différé. */
function tone(
  freq: number,
  dur: number,
  { type = 'triangle' as Wave, to, delay = 0, vol = 1 }: { type?: Wave; to?: number; delay?: number; vol?: number } = {},
) {
  const ac = audio();
  if (!ac || !master) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Souffle filtré (whoosh). */
function noise(dur: number, { from = 400, to = 3000, delay = 0, vol = 0.5 } = {}) {
  const ac = audio();
  if (!ac || !master) return;
  const t = ac.currentTime + delay;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

const N = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, G4: 392, A4: 440, A5: 880 };

export const sfx = {
  click: () => tone(620, 0.06, { type: 'square', vol: 0.25 }),
  hover: () => tone(900, 0.03, { type: 'sine', vol: 0.12 }),
  select: () => {
    tone(520, 0.08, { type: 'triangle' });
    tone(780, 0.1, { type: 'triangle', delay: 0.06 });
  },
  correct: () => {
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, 0.16, { delay: i * 0.07 }));
    tone(N.E6, 0.35, { type: 'sine', delay: 0.28, vol: 0.6 });
  },
  wrong: () => {
    tone(320, 0.35, { type: 'sawtooth', to: 110, vol: 0.45 });
    tone(300, 0.35, { type: 'square', to: 100, vol: 0.2, delay: 0.02 });
  },
  tick: (urgent = false) => tone(urgent ? 1400 : 1000, 0.05, { type: 'sine', vol: urgent ? 0.6 : 0.35 }),
  timeout: () => tone(200, 0.5, { type: 'square', to: 150, vol: 0.3 }),
  countdown: () => tone(N.A4, 0.18, { type: 'square', vol: 0.35 }),
  go: () => {
    tone(N.A5, 0.4, { type: 'square', vol: 0.35 });
    tone(N.A5 * 1.5, 0.4, { type: 'triangle', vol: 0.3 });
  },
  whoosh: () => noise(0.35, { from: 300, to: 4000, vol: 0.35 }),
  join: () => tone(300, 0.12, { type: 'sine', to: 900, vol: 0.5 }),
  win: () => {
    const seq = [N.G4, N.C5, N.E5, N.G5, N.E5, N.G5, N.C6];
    const times = [0, 0.12, 0.24, 0.36, 0.52, 0.62, 0.78];
    seq.forEach((f, i) => tone(f, i === seq.length - 1 ? 0.7 : 0.14, { type: 'square', delay: times[i], vol: 0.3 }));
    seq.forEach((f, i) => tone(f / 2, i === seq.length - 1 ? 0.7 : 0.14, { type: 'triangle', delay: times[i], vol: 0.4 }));
  },
  finish: () => {
    [N.G5, N.E5, N.C5].forEach((f, i) => tone(f, 0.22, { delay: i * 0.14 }));
  },
};

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  if (!value) sfx.click();
  listeners.forEach((l) => l());
}

export function subscribeMuted(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/**
 * Son de clic automatique sur tous les boutons de l'app.
 * Un bouton avec data-sound="none" (ou un son dédié) est ignoré.
 */
export function installClickSounds() {
  const onClick = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement | null)?.closest('button, a');
    if (!btn || btn.hasAttribute('disabled')) return;
    if (btn.getAttribute('data-sound') === 'none') return;
    sfx.click();
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
