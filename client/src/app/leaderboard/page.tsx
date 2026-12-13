'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { leaderboardApi } from '../../lib/api';
import { QuizScreen } from '../../components/QuizUI';

interface LeaderboardEntry {
  id: string;
  username: string;
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
}

const PODIUM = ['bg-[#ffd43b]', 'bg-[#e3e3ea]', 'bg-[#ffb37a]'];

export default function LeaderboardPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardApi
      .get(50)
      .then(setEntries)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <QuizScreen title="Top" badge="Joueurs" icon="emoji_events" wide>
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-soft border-t-violet" />
        </div>
      ) : entries.length === 0 ? (
        <p className="py-12 text-center text-ink/60">Aucun joueur pour l&apos;instant. Sois le premier !</p>
      ) : (
        <div className="stagger scroll-area space-y-2.5 py-1">
          {entries.map((entry, i) => (
            <div
              key={entry.id}
              className={`flex items-center gap-3 rounded-full py-2 pl-2 pr-5 ${
                i < 3 ? 'border-2 border-ink bg-paper' : 'bg-violet-soft'
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-xl ${
                  i < 3 ? `${PODIUM[i]} border-2 border-ink text-ink` : 'bg-violet text-white'
                }`}
              >
                {i + 1}
              </span>
              <span className="flex-1 truncate font-semibold">{entry.username}</span>
              <div className="text-right leading-tight">
                <div className="font-display text-xl text-violet">
                  {entry.totalScore.toLocaleString('fr-FR')} <span className="text-sm">pts</span>
                </div>
                <div className="text-xs font-medium text-ink/50">
                  {entry.gamesWon}V / {entry.gamesPlayed}P
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button onClick={() => router.push('/')} className="btn-outline mt-6">
        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
          arrow_back
        </span>
        Accueil
      </button>
    </QuizScreen>
  );
}
