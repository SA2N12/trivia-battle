'use client';

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { QuizScreen } from '../../components/QuizUI';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <QuizScreen title="Trivia" badge="Battle" icon="sports_esports" titleSize="lg">
      <p className="mb-6 text-center font-medium text-ink/70">Connecte-toi pour jouer</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="error-box">{error}</div>}

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="input-pill"
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="input-pill"
        />

        <button type="submit" disabled={loading} className="btn-pill">
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        Pas encore de compte ?{' '}
        <Link href="/register" className="font-semibold text-violet hover:underline">
          S&apos;inscrire
        </Link>
      </p>
    </QuizScreen>
  );
}
