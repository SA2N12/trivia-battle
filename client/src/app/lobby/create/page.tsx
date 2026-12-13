'use client';

import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { roomsApi } from '../../../lib/api';
import { QuizScreen } from '../../../components/QuizUI';

const CATEGORIES = ['Science', 'Histoire', 'Géographie', 'Divertissement', 'Sports', 'Technologie'];

export default function CreateRoomPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [category, setCategory] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!token) return router.push('/login');
    setLoading(true);
    setError('');
    try {
      const room = await roomsApi.create(token, {
        isPrivate,
        category: category || undefined,
      });
      router.push(`/room/${room.code}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <QuizScreen title="Nouvelle" badge="Salle" icon="target">
      <div className="space-y-5">
        {error && <div className="error-box">{error}</div>}

        <div>
          <p className="mb-3 text-center font-semibold">Choisis une catégorie</p>
          <div className="stagger flex flex-wrap justify-center gap-2">
            {[{ value: '', label: 'Toutes' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))].map((c) => {
              const active = category === c.value;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-violet bg-violet text-white'
                      : 'border-violet/30 bg-violet-soft text-ink hover:border-violet'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-3">
          <span
            className={`relative h-7 w-12 rounded-full border-2 border-ink transition-colors ${
              isPrivate ? 'bg-violet' : 'bg-paper'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full border-2 border-ink bg-paper transition-all ${
                isPrivate ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </span>
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="sr-only"
          />
          <span className="font-semibold">Salle privée</span>
        </label>

        <button onClick={handleCreate} disabled={loading} className="btn-pill text-lg">
          {loading ? 'Création...' : 'Créer la salle'}
        </button>

        <button onClick={() => router.push('/')} className="btn-outline">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            arrow_back
          </span>
          Retour
        </button>
      </div>
    </QuizScreen>
  );
}
