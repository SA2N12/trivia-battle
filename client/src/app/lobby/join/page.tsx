'use client';

import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { roomsApi } from '../../../lib/api';
import { QuizScreen } from '../../../components/QuizUI';

export default function JoinRoomPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return router.push('/login');
    if (!code.trim()) return;

    setLoading(true);
    setError('');
    try {
      await roomsApi.join(token, code.toUpperCase());
      router.push(`/room/${code.toUpperCase()}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <QuizScreen title="Rejoindre" badge="Salle" icon="meeting_room">
      <form onSubmit={handleJoin} className="space-y-5">
        <p className="text-center font-medium text-ink/70">Entre le code de la salle</p>

        {error && <div className="error-box">{error}</div>}

        <input
          type="text"
          placeholder="CODE"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={6}
          className="w-full rounded-3xl border-[3px] border-ink bg-violet-soft px-4 py-4 text-center font-display text-5xl uppercase tracking-[0.3em] text-ink placeholder-ink/25 outline-none transition-colors focus:bg-paper"
        />

        <button type="submit" disabled={loading || !code.trim()} className="btn-pill text-lg">
          {loading ? 'Connexion...' : 'Rejoindre'}
        </button>

        <button type="button" onClick={() => router.push('/')} className="btn-outline">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            arrow_back
          </span>
          Retour
        </button>
      </form>
    </QuizScreen>
  );
}
