import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useVideos } from '@/context/VideosContext';
import { getThumbnail, difficultyColor, categoryColor, dailyGoals } from '@/lib/helpers';
import type { Video } from '@/types';
import {
  ArrowLeft, Clock, Coins, PlayCircle, CheckCircle2, XCircle, HelpCircle,
  Award, Trophy, RotateCcw, ArrowRight, Lock, Sparkles, Star,
} from 'lucide-react';

const COIN_CORRECT = 10;
const COIN_PERFECT_BONUS = 20;
const COIN_VIDEO_BONUS = 10;
const COIN_DAILY_GOAL_BONUS = 50;

type Phase = 'watch' | 'quiz' | 'done';

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { videos, loading, getById } = useVideos();

  const video = useMemo(() => (id ? getById(Number(id)) : undefined), [id, getById, videos]) as Video;

  const [phase, setPhase] = useState<Phase>('watch');
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [floatCoin, setFloatCoin] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-center text-muted">Loading video…</div>
    );
  }

  if (!video) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-text">Video not found</h1>
        <p className="mt-2 text-muted">This video may have been removed from videos.json.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white">Back to Home</Link>
      </div>
    );
  }

  const alreadyCompleted = user ? user.progress.completedVideos.includes(video.id) : false;

  function handleStartQuiz() {
    setPhase('quiz');
    setQIndex(0);
    setCorrectCount(0);
    setSelected(null);
    setAnswered(false);
  }

  function handleAnswer(idx: number) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    const isCorrect = idx === video.quiz[qIndex].answer;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setCoinsEarned((c) => c + COIN_CORRECT);
      setFloatCoin(`+${COIN_CORRECT}`);
      setTimeout(() => setFloatCoin(null), 1000);
    }
  }

  function handleNext() {
    if (qIndex + 1 < video.quiz.length) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    if (!user) return;
    const total = video.quiz.length;
    const perfect = correctCount === total;
    const videoBonus = !alreadyCompleted ? COIN_VIDEO_BONUS : 0;
    const perfectBonus = perfect ? COIN_PERFECT_BONUS : 0;

    let totalEarned = correctCount * COIN_CORRECT + perfectBonus + videoBonus;
    let goalBonus = 0;

    const prevProgress = user.progress;
    const willCompleteGoal =
      !prevProgress.dailyGoalClaimed &&
      dailyGoals({
        ...prevProgress,
        todayVideos: prevProgress.todayVideos + (videoBonus ? 1 : 0),
        todayQuizzes: prevProgress.todayQuizzes + 1,
        todayCoins: prevProgress.todayCoins + totalEarned,
      }).allDone;

    if (willCompleteGoal) {
      goalBonus = COIN_DAILY_GOAL_BONUS;
      totalEarned += goalBonus;
    }

    setCoinsEarned(totalEarned);

    updateUser((u) => {
      const p = { ...u.progress };
      const newCompletedVideos = p.completedVideos.includes(video.id) ? p.completedVideos : [...p.completedVideos, video.id];
      const newCompletedQuizzes = p.completedQuizzes.includes(video.id) ? p.completedQuizzes : [...p.completedQuizzes, video.id];
      return {
        ...u,
        coins: u.coins + totalEarned,
        progress: {
          ...p,
          completedVideos: newCompletedVideos,
          completedQuizzes: newCompletedQuizzes,
          quizScores: { ...p.quizScores, [video.id]: { correct: correctCount, total } },
          todayVideos: p.todayVideos + (videoBonus ? 1 : 0),
          todayQuizzes: p.todayQuizzes + 1,
          todayCoins: p.todayCoins + totalEarned,
          lifetimeCoins: p.lifetimeCoins + totalEarned,
          totalCorrect: p.totalCorrect + correctCount,
          totalQuestions: p.totalQuestions + total,
          dailyGoalClaimed: p.dailyGoalClaimed || willCompleteGoal,
        },
      };
    });

    setPhase('done');
  }

  function handleRestart() {
    setPhase('watch');
    setQIndex(0);
    setSelected(null);
    setAnswered(false);
    setCorrectCount(0);
    setCoinsEarned(0);
  }

  const thumb = getThumbnail(video.youtubeId, video.thumbnail);
  const currentQ = video.quiz[qIndex];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-text">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${categoryColor(video.category)}`}>{video.category}</span>
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${difficultyColor(video.difficulty)}`}>{video.difficulty}</span>
            <span className="inline-flex items-center gap-1 text-xs text-muted"><Clock size={12} /> {video.estimatedTime} min</span>
          </div>
          <h1 className="text-xl font-bold text-text sm:text-2xl">{video.title}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-3 py-1.5 text-sm font-bold text-coin">
            <Coins size={16} className="fill-coin/30" /> +{video.coins}
          </span>
        </div>
      </div>

      {/* Phases */}
      {phase === 'watch' && (
        <div className="animate-fade-in">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
            <iframe
              key={video.youtubeId}
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube.com/embed/${video.youtubeId}?rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">About this video</h2>
              <p className="mt-2 text-sm leading-relaxed text-text/90">{video.description}</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="text-sm font-bold text-text">Reward Breakdown</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li className="flex items-center justify-between"><span className="text-muted">Per correct answer</span><span className="font-semibold text-coin">+{COIN_CORRECT}</span></li>
                <li className="flex items-center justify-between"><span className="text-muted">Perfect quiz bonus</span><span className="font-semibold text-coin">+{COIN_PERFECT_BONUS}</span></li>
                <li className="flex items-center justify-between"><span className="text-muted">Complete video bonus</span><span className="font-semibold text-coin">+{COIN_VIDEO_BONUS}</span></li>
                <li className="flex items-center justify-between"><span className="text-muted">Daily goal bonus</span><span className="font-semibold text-coin">+{COIN_DAILY_GOAL_BONUS}</span></li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <HelpCircle size={24} />
            </span>
            <div>
              <p className="font-bold text-text">Ready to earn your coins?</p>
              <p className="text-sm text-muted">Take a {video.quiz.length}-question quiz to lock in your rewards.</p>
            </div>
            <button onClick={handleStartQuiz} className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover active:scale-[0.99]">
              Start Quiz <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {phase === 'quiz' && (
        <div className="animate-fade-in">
          {/* Progress dots */}
          <div className="mb-5 flex items-center gap-2">
            {video.quiz.map((_, i) => (
              <div key={i} className={`h-2 flex-1 rounded-full transition-colors ${i < qIndex ? 'bg-success' : i === qIndex ? 'bg-primary' : 'bg-surface-2'}`} />
            ))}
          </div>

          <div className="relative rounded-2xl border border-border bg-surface p-6 sm:p-8">
            {floatCoin && (
              <div className="pointer-events-none absolute right-6 top-4 animate-float-up text-lg font-extrabold text-coin">
                {floatCoin}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs font-semibold text-muted">
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">Question {qIndex + 1} of {video.quiz.length}</span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-text sm:text-xl">{currentQ.question}</h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.answer;
                const isSelected = idx === selected;
                let cls = 'border-border bg-surface-2 hover:border-primary/50 hover:bg-primary/5 text-text';
                if (answered) {
                  if (isCorrect) cls = 'border-success/50 bg-success/10 text-text';
                  else if (isSelected) cls = 'border-error/50 bg-error/10 text-text';
                  else cls = 'border-border bg-surface-2 text-muted opacity-70';
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    disabled={answered}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${cls} ${!answered ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {opt}
                    </span>
                    {answered && isCorrect && <CheckCircle2 size={20} className="shrink-0 text-success" />}
                    {answered && isSelected && !isCorrect && <XCircle size={20} className="shrink-0 text-error" />}
                  </button>
                );
              })}
            </div>

            {/* Feedback */}
            {answered && (
              <div className={`mt-5 flex items-center justify-between rounded-xl border p-4 animate-pop-in ${
                selected === currentQ.answer ? 'border-success/30 bg-success/10' : 'border-error/30 bg-error/10'
              }`}>
                <div className="flex items-center gap-2">
                  {selected === currentQ.answer ? (
                    <><CheckCircle2 size={20} className="text-success" /><p className="text-sm font-semibold text-success">Correct! +{COIN_CORRECT} coins</p></>
                  ) : (
                    <><XCircle size={20} className="text-error" /><p className="text-sm font-semibold text-error">Not quite. The correct answer is {String.fromCharCode(65 + currentQ.answer)}.</p></>
                  )}
                </div>
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover"
                >
                  {qIndex + 1 < video.quiz.length ? 'Next Question' : 'Finish Quiz'} <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'done' && user && (
        <FinishScreen
          correct={correctCount}
          total={video.quiz.length}
          coinsEarned={coinsEarned}
          videoTitle={video.title}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}

function FinishScreen({
  correct, total, coinsEarned, videoTitle, onRestart,
}: { correct: number; total: number; coinsEarned: number; videoTitle: string; onRestart: () => void }) {
  const wrong = total - correct;
  const perfect = correct === total;
  const accuracy = Math.round((correct / total) * 100);

  return (
    <div className="animate-fade-in-up">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-primary-soft p-8 text-center">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coin/10 blur-3xl" />
        <div className="relative">
          <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${perfect ? 'bg-coin/20' : 'bg-primary/15'}`}>
            <Trophy size={40} className={perfect ? 'text-coin' : 'text-primary'} />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-text">{perfect ? 'Perfect Score!' : 'Quiz Complete!'}</h2>
          <p className="mt-1 text-sm text-muted">{videoTitle}</p>

          {/* Completion badge */}
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-coin/40 bg-coin/10 px-4 py-1.5 text-sm font-bold text-coin animate-pop-in">
            <Award size={16} /> Completion Badge Earned
          </div>

          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
            <Stat label="Correct" value={correct} icon={CheckCircle2} color="text-success" />
            <Stat label="Wrong" value={wrong} icon={XCircle} color="text-error" />
            <Stat label="Accuracy" value={`${accuracy}%`} icon={Star} color="text-coin" />
          </div>

          <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-3 rounded-2xl border border-coin/30 bg-coin/10 px-5 py-4">
            <Coins size={28} className="text-coin" />
            <div className="text-left">
              <p className="text-xs font-medium text-coin/80">Coins Earned</p>
              <p className="text-2xl font-extrabold text-coin">+{coinsEarned}</p>
            </div>
          </div>

          {perfect && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-coin">
              <Sparkles size={15} /> Perfect quiz bonus included!
            </p>
          )}

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button onClick={onRestart} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-text transition hover:bg-surface-2">
              <RotateCcw size={16} /> Retake Quiz
            </button>
            <Link to="/" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover">
              <PlayCircle size={16} /> Watch More Videos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-2xl border border-border bg-bg/60 p-3">
      <Icon size={18} className={`mx-auto ${color}`} />
      <p className="mt-1 text-xl font-extrabold text-text">{value}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
