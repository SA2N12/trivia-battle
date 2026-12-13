'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { installClickSounds, isMuted, setMuted, subscribeMuted } from '../lib/sound';

/** Bouton fixe pour couper/remettre le son + clics sonores globaux. */
export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);

  useEffect(() => installClickSounds(), []);

  return (
    <button
      type="button"
      data-sound="none"
      onClick={() => setMuted(!muted)}
      aria-label={muted ? 'Activer le son' : 'Couper le son'}
      title={muted ? 'Activer le son' : 'Couper le son'}
      className="fixed right-4 top-4 z-50 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-ink bg-paper text-ink shadow-[0_4px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
    >
      <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
        {muted ? 'volume_off' : 'volume_up'}
      </span>
    </button>
  );
}
