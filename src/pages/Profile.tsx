import { useAuth } from '@/context/AuthContext';
import { computeAchievements } from '@/lib/helpers';
import CoinBadge from '@/components/CoinBadge';
import {
  Mail, Calendar, PlayCircle, HelpCircle, Target, Award, Coins, LogOut, Flame, TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const p = user.progress;
  const quizAccuracy = p.totalQuestions > 0 ? Math.round((p.totalCorrect / p.totalQuestions) * 100) : 0;
  const achievements = computeAchievements(user);
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const joinedDate = new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Profile header */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-primary-soft p-6 sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-hover text-3xl font-extrabold text-white shadow-lg shadow-primary/30">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-extrabold text-text">{user.name}</h1>
            <div className="mt-2 flex flex-wrap justify-center gap-3 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Mail size={14} /> {user.email}</span>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Calendar size={14} /> Joined {joinedDate}</span>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <CoinBadge amount={user.coins} size="lg" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-sm font-medium text-muted">
                <Flame size={16} className="text-warning" /> Active learner
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-muted transition hover:border-error/40 hover:text-error"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Coins Balance', value: user.coins.toLocaleString(), icon: Coins, color: 'text-coin' },
          { label: 'Videos Completed', value: p.completedVideos.length, icon: PlayCircle, color: 'text-primary' },
          { label: 'Quizzes Completed', value: p.completedQuizzes.length, icon: HelpCircle, color: 'text-info' },
          { label: 'Quiz Accuracy', value: `${quizAccuracy}%`, icon: Target, color: 'text-rose-300' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-surface p-5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 ${s.color}`}><s.icon size={20} /></span>
            <p className="mt-3 text-2xl font-extrabold text-text">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Extra stats row */}
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 text-success"><TrendingUp size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{p.lifetimeCoins.toLocaleString()}</p>
          <p className="text-xs text-muted">Lifetime Coins</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 text-coin"><Award size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{unlocked}/{achievements.length}</p>
          <p className="text-xs text-muted">Achievements Unlocked</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 text-info"><Calendar size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{p.todayCoins}</p>
          <p className="text-xs text-muted">Coins Earned Today</p>
        </div>
      </div>

      {/* Achievements preview */}
      <div className="mt-6 rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin"><Award size={18} /></span>
          <h2 className="text-lg font-bold text-text">Achievements</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {achievements.map((a) => (
            <div key={a.id} className={`flex flex-col items-center rounded-xl border p-3 text-center ${a.unlocked ? 'border-coin/30 bg-coin/5' : 'border-border bg-bg/40 opacity-60'}`}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${a.unlocked ? 'bg-coin/15 text-coin' : 'bg-surface-2 text-muted'}`}>
                <Award size={20} />
              </span>
              <p className="mt-2 text-xs font-bold text-text">{a.title}</p>
              <p className="mt-0.5 text-[11px] text-muted">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
