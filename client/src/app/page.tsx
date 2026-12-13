'use client';

import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DoodleArrow, QuizScreen, Spinner } from '../components/QuizUI';

export default function Home() {
  const { user, loading, logout, refreshProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!loading && user) {
      refreshProfile();
    }
  }, [loading]);

  if (loading) return <Spinner />;
  if (!user) return null;

  const menu = [
    { letter: 'A', label: 'Créer une salle', icon: 'target', href: '/lobby/create' },
    { letter: 'B', label: 'Rejoindre une salle', icon: 'meeting_room', href: '/lobby/join' },
    { letter: 'C', label: 'Classement', icon: 'emoji_events', href: '/leaderboard' },
  ];

  return (
    <QuizScreen title="Trivia" badge="Battle" icon="sports_esports" titleSize="lg">
      <div className="flex justify-end">
        <DoodleArrow className="-mt-[2vh] -mr-2 h-[clamp(1.75rem,4.5vh,3rem)] w-auto" />
      </div>
      <p className="mb-[2.5vh] text-center text-[clamp(0.95rem,2vh,1.125rem)] font-medium">
        Bon retour, <span className="font-bold text-violet">{user.username}</span> !
        <br />
        <span className="text-ink/60">Que veux-tu faire ?</span>
      </p>

      <div className="stagger space-y-[1.4vh]">
        {menu.map((m) => (
          <button
            key={m.href}
            onClick={() => router.push(m.href)}
            className="group flex w-full items-center gap-3 text-left"
          >
            <span className="letter-badge transition-transform group-hover:-rotate-6">{m.letter}.</span>
            <span className="btn-pill justify-start">
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                {m.icon}
              </span>
              {m.label}
            </span>
          </button>
        ))}
      </div>

      <div className="stagger mt-[3vh] grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Parties', value: user.gamesPlayed ?? 0 },
          { label: 'Victoires', value: user.gamesWon ?? 0 },
          { label: 'Score', value: user.totalScore ?? 0 },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-violet-soft px-2 py-[1.2vh]">
            <div className="font-display text-[clamp(1.5rem,3.6vh,1.875rem)] text-ink">{s.value.toLocaleString('fr-FR')}</div>
            <div className="text-xs font-semibold uppercase tracking-wide text-violet">{s.label}</div>
          </div>
        ))}
      </div>

      <button
        onClick={logout}
        className="mx-auto mt-[2vh] block text-sm font-medium text-ink/50 underline-offset-4 hover:text-ink hover:underline"
      >
        Déconnexion
      </button>
    </QuizScreen>
  );
}
