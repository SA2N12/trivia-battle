'use client';

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { QuizScreen } from '../../components/QuizUI';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, username, password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <QuizScreen title="Trivia" badge="Battle" icon="person_add" titleSize="lg">
      <p className="mb-6 text-center font-medium text-ink/70">Crée ton compte</p>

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
          type="text"
          placeholder="Nom d'utilisateur (3-20 car.)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          minLength={3}
          maxLength={20}
          className="input-pill"
        />

        <input
          type="password"
          placeholder="Mot de passe (min 6 car.)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="input-pill"
        />

        <button type="submit" disabled={loading} className="btn-pill">
          {loading ? 'Création...' : 'Créer un compte'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        Déjà un compte ?{' '}
        <Link href="/login" className="font-semibold text-violet hover:underline">
          Se connecter
        </Link>
      </p>
    </QuizScreen>
  );
}
