'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { getSocket, disconnectSocket } from '../../../lib/socket';
import { Socket } from 'socket.io-client';
import { Confetti, DoodleArrow, QuizScreen, Spinner } from '../../../components/QuizUI';
import { Countdown } from '../../../components/Countdown';
import { sfx } from '../../../lib/sound';

interface Player {
  userId: string;
  username: string;
}

interface QuestionData {
  gameId: string;
  questionIndex: number;
  totalQuestions: number;
  question: {
    id: string;
    text: string;
    options: string | string[];
    category: string;
    difficulty: string;
  };
  timeLimit: number;
}

interface ScoreEntry {
  userId: string;
  username: string;
  points?: number;
  totalPoints?: number;
  correctAnswers?: number;
  rank?: number;
  user?: { username: string };
}

type GamePhase = 'lobby' | 'countdown' | 'question' | 'results' | 'finished';

export default function RoomPage() {
  const params = useParams();
  const code = (params.code as string).toUpperCase();
  const { user, token } = useAuth();
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);

  const [phase, setPhase] = useState<GamePhase>('lobby');
  const [players, setPlayers] = useState<Player[]>([]);
  const [hostId, setHostId] = useState<string>('');
  const [roomId, setRoomId] = useState<string>('');

  // Game state
  const [currentQuestion, setCurrentQuestion] = useState<QuestionData | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<{
    isCorrect: boolean;
    correctAnswer: number;
    points: number;
  } | null>(null);
  const [liveScores, setLiveScores] = useState<ScoreEntry[]>([]);
  const [finalScores, setFinalScores] = useState<ScoreEntry[]>([]);
  const [timeLeft, setTimeLeft] = useState(10);
  const [questionStartTime, setQuestionStartTime] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    setTimeLeft(10);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (!token || !user) {
      router.push('/login');
      return;
    }

    const socket = getSocket(token);
    socketRef.current = socket;

    socket.emit('joinRoom', { code });

    socket.on('roomState', (data: any) => {
      setPlayers(data.players);
      setHostId(data.room.hostId);
      setRoomId(data.room.id);
      if (data.room.status === 'IN_GAME') {
        setPhase('question');
      }
    });

    socket.on('playerJoined', (data: any) => {
      setPlayers(data.players);
    });

    socket.on('playerLeft', (data: any) => {
      setPlayers((prev) => prev.filter((p) => p.userId !== data.userId));
    });

    socket.on('gameStarted', () => {
      setPhase('countdown');
      setTimeout(() => setPhase('question'), 3000);
    });

    socket.on('newQuestion', (data: QuestionData) => {
      setCurrentQuestion(data);
      setSelectedAnswer(null);
      setAnswerResult(null);
      setQuestionStartTime(Date.now());
      setPhase('question');
      startTimer();
    });

    socket.on('answerResult', (data: any) => {
      setAnswerResult(data);
    });

    socket.on('liveScores', (scores: ScoreEntry[]) => {
      setLiveScores(scores);
    });

    socket.on('questionTimeout', (data: any) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setTimeLeft(0);
      if (data.liveScores) setLiveScores(data.liveScores);
      setPhase('results');
    });

    socket.on('gameFinished', (data: any) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setFinalScores(data.scores);
      setPhase('finished');
    });

    socket.on('error', (data: any) => {
      console.error('Socket error:', data.message);
    });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      disconnectSocket();
    };
  }, [token, user, code, router, startTimer]);

  const handleStartGame = () => {
    socketRef.current?.emit('startGame', { roomId });
  };

  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null || !currentQuestion) return;
    setSelectedAnswer(answerIndex);
    const timeMs = Date.now() - questionStartTime;

    socketRef.current?.emit('submitAnswer', {
      gameId: currentQuestion.gameId,
      questionId: currentQuestion.question.id,
      answer: answerIndex,
      timeMs,
    });
  };

  const getOptions = (q: QuestionData): string[] => {
    if (Array.isArray(q.question.options)) return q.question.options;
    try {
      return JSON.parse(q.question.options as string);
    } catch {
      return [];
    }
  };


  // ─── Bruitages (observent l'état, ne modifient rien) ─

  const prevPlayerCount = useRef(0);
  useEffect(() => {
    if (players.length > prevPlayerCount.current && prevPlayerCount.current > 0) sfx.join();
    prevPlayerCount.current = players.length;
  }, [players.length]);

  const questionKey = currentQuestion ? `${currentQuestion.gameId}-${currentQuestion.questionIndex}` : '';
  useEffect(() => {
    if (questionKey) sfx.whoosh();
  }, [questionKey]);

  useEffect(() => {
    if (!answerResult) return;
    if (answerResult.isCorrect) sfx.correct();
    else sfx.wrong();
  }, [answerResult]);

  useEffect(() => {
    if (phase === 'question' && selectedAnswer === null && timeLeft > 0 && timeLeft <= 3) sfx.tick(true);
    if (phase === 'question' && selectedAnswer === null && timeLeft === 0) sfx.timeout();
  }, [timeLeft, phase, selectedAnswer]);

  const isWinner = phase === 'finished' && finalScores.length > 0 && finalScores[0].userId === user?.id;
  useEffect(() => {
    if (phase !== 'finished') return;
    if (isWinner) sfx.win();
    else sfx.finish();
  }, [phase, isWinner]);

  // ─── Render ─────────────────────────────────────────

  const medal = (i: number) =>
    i === 0 ? 'bg-[#ffd43b] border-2 border-ink text-ink'
      : i === 1 ? 'bg-[#e3e3ea] border-2 border-ink text-ink'
        : i === 2 ? 'bg-[#ffb37a] border-2 border-ink text-ink'
          : 'bg-violet text-white';

  if (phase === 'lobby') {
    return (
      <QuizScreen title="Salle" badge={code} icon="groups">
        <div className="space-y-5 text-center">
          <p className="font-medium text-ink/70">
            Partage le code <span className="font-bold text-violet">{code}</span> à tes amis
          </p>

          <h2 className="text-center text-xs font-bold uppercase tracking-widest text-violet">
            Joueurs ({players.length})
          </h2>
          <div className="stagger scroll-area max-h-[32vh] space-y-2 text-left">
            {players.map((p, i) => (
              <div key={p.userId} className="flex items-center gap-3 rounded-full bg-violet-soft py-1.5 pl-1.5 pr-4">
                <span className="letter-badge h-9 w-9">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1 truncate font-semibold">{p.username}</span>
                {p.userId === hostId && (
                  <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold uppercase">
                    Hôte
                  </span>
                )}
              </div>
            ))}
          </div>

          {user?.id === hostId ? (
            <button onClick={handleStartGame} disabled={players.length < 1} className="btn-pill text-lg">
              <span className="material-symbols-outlined">rocket_launch</span> Lancer la partie
            </button>
          ) : (
            <p className="animate-pulse font-medium text-ink/60">En attente du lancement par l&apos;hôte...</p>
          )}

          <button onClick={() => router.push('/')} className="btn-outline">
            Quitter la salle
          </button>
        </div>
      </QuizScreen>
    );
  }

  if (phase === 'countdown') {
    return <Countdown />;
  }

  if (phase === 'question' && currentQuestion) {
    const options = getOptions(currentQuestion);
    const urgent = timeLeft <= 3;
    return (
      <QuizScreen key={questionKey} title="Quiz" badge="Time" wide titleSize="lg">
        {/* Bandeau : progression, catégorie, chrono */}
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="rounded-full bg-violet-soft px-3 py-1 text-sm font-bold text-violet">
            {currentQuestion.questionIndex + 1}/{currentQuestion.totalQuestions}
          </span>
          <span className="truncate rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold uppercase">
            {currentQuestion.question.category}
          </span>
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-2xl text-white ${
              urgent && timeLeft > 0 && selectedAnswer === null ? 'anim-timer-urgent bg-bad' : urgent ? 'bg-bad' : 'bg-ink'
            }`}
          >
            {timeLeft}
          </span>
        </div>

        <div className="flex justify-end">
          <DoodleArrow className="-my-1 h-[clamp(1.5rem,3.5vh,2.25rem)] w-auto" />
        </div>

        {/* Question */}
        <h2 className="mb-[2.5vh] text-center text-[clamp(1.05rem,2.6vh,1.5rem)] font-medium leading-snug">
          {currentQuestion.question.text}
        </h2>

        {/* Réponses */}
        <div className="stagger space-y-[1.3vh]">
          {options.map((option, idx) => {
            let pill = 'bg-violet text-white hover:bg-violet-dark';
            let badge = 'bg-violet text-white';
            if (selectedAnswer === idx) {
              if (answerResult) {
                pill = answerResult.isCorrect ? 'bg-good text-white' : 'bg-bad text-white';
                badge = pill;
              } else {
                pill = 'bg-violet-dark text-white ring-4 ring-ink';
                badge = 'bg-ink text-white';
              }
            } else if (answerResult && idx === answerResult.correctAnswer) {
              pill = 'bg-good text-white';
              badge = pill;
            } else if (selectedAnswer !== null) {
              pill = 'bg-violet/40 text-white';
              badge = 'bg-violet/40 text-white';
            }

            const feedback =
              answerResult && selectedAnswer === idx
                ? answerResult.isCorrect ? 'anim-pop' : 'anim-shake'
                : answerResult && idx === answerResult.correctAnswer ? 'anim-pop' : '';

            return (
              <button
                key={idx}
                data-sound="none"
                onClick={() => {
                  if (selectedAnswer === null) sfx.select();
                  handleAnswer(idx);
                }}
                disabled={selectedAnswer !== null}
                className={`group flex w-full items-center gap-3 disabled:cursor-default ${feedback}`}
              >
                <span className={`letter-badge transition-colors ${badge}`}>
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span
                  className={`flex-1 rounded-full px-5 py-[clamp(0.45rem,1.4vh,0.75rem)] text-center font-medium transition-all group-enabled:group-hover:-translate-y-0.5 ${pill}`}
                >
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Retour sur la réponse */}
        {answerResult && (
          <div className="relative">
            <div
              className={`anim-pop mt-[2vh] flex items-center justify-center gap-2 rounded-full py-2 font-bold ${
                answerResult.isCorrect ? 'bg-good/15 text-good' : 'bg-bad/15 text-bad'
              }`}
            >
              <span className="material-symbols-outlined">
                {answerResult.isCorrect ? 'check_circle' : 'cancel'}
              </span>
              {answerResult.isCorrect ? `Correct ! +${answerResult.points} pts` : 'Mauvaise réponse !'}
            </div>
            {answerResult.isCorrect && (
              <span className="anim-float pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 font-display text-4xl text-good text-outline">
                +{answerResult.points}
              </span>
            )}
          </div>
        )}
      </QuizScreen>
    );
  }

  if (phase === 'results') {
    return (
      <QuizScreen title="Scores" badge="Live" icon="leaderboard">
        <div className="stagger scroll-area space-y-2.5 py-1">
          {liveScores.map((s, i) => (
            <div key={s.userId} className="flex items-center gap-3 rounded-full bg-violet-soft py-1.5 pl-1.5 pr-5">
              <span className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-lg ${medal(i)}`}>
                {i + 1}
              </span>
              <span className="flex-1 truncate font-semibold">{s.username}</span>
              <span className="font-display text-xl text-violet">{s.points} pts</span>
            </div>
          ))}
        </div>
        <p className="mt-6 animate-pulse text-center font-medium text-ink/60">Question suivante...</p>
      </QuizScreen>
    );
  }

  if (phase === 'finished') {
    return (
      <>
      {isWinner && <Confetti />}
      <QuizScreen title={isWinner ? 'Bravo' : 'Game'} badge={isWinner ? 'Victoire' : 'Over'} icon="flag">
        <div className="stagger scroll-area space-y-2.5 py-1">
          {finalScores.map((s, i) => (
            <div
              key={s.userId}
              className={`flex items-center gap-3 rounded-full py-2 pl-2 pr-5 ${
                i === 0 ? 'border-2 border-ink bg-paper' : 'bg-violet-soft'
              }`}
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-xl ${medal(i)}`}>
                {i === 0 ? (
                  <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>trophy</span>
                ) : (
                  i + 1
                )}
              </span>
              <span className="flex-1 truncate font-semibold">{s.user?.username ?? s.username}</span>
              <div className="text-right leading-tight">
                <div className="font-display text-xl text-violet">{s.totalPoints ?? s.points} pts</div>
                {s.correctAnswers !== undefined && (
                  <div className="text-xs font-medium text-ink/50">
                    {s.correctAnswers} bonne{s.correctAnswers > 1 ? 's' : ''} réponse{s.correctAnswers > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => router.push('/')} className="btn-pill mt-6 text-lg">
          Retour à l&apos;accueil
        </button>
      </QuizScreen>
      </>
    );
  }

  return <Spinner />;
}
