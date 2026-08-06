import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useVideos } from '@/context/VideosContext';
import VideoCard, { VideoCardSkeleton } from '@/components/VideoCard';
import { dailyGoals } from '@/lib/helpers';
import { CheckCircle2, PlayCircle, HelpCircle, Coins, Flame, TrendingUp, Sparkles, Clock } from 'lucide-react';

function Section({ title, icon: Icon, children, accent }: { title: string; icon: React.ElementType; children: React.ReactNode; accent?: string }) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent ?? 'bg-primary/15 text-primary'}`}>
          <Icon size={18} />
        </span>
        <h2 className="text-lg font-bold text-text">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const { user, updateUser } = useAuth();
  const { videos, loading } = useVideos();
  const [claimedLogin, setClaimedLogin] = useState(false);

  // Daily login bonus auto-claim
  useEffect(() => {
    if (!user) return;
    if (!user.progress.dailyLoginClaimed) {
      updateUser((u) => ({
        ...u,
        coins: u.coins + 10,
        progress: {
          ...u.progress,
          todayCoins: u.progress.todayCoins + 10,
          lifetimeCoins: u.progress.lifetimeCoins + 10,
          dailyLoginClaimed: true,
        },
      }));
      setClaimedLogin(true);
    }
  }, [user, updateUser]);

  if (!user) return null;
  const goals = dailyGoals(user.progress);

  const featured = videos.slice(0, 4);
  const recent = [...videos].slice().reverse().slice(0, 4);
  // Trending: highest coin rewards
  const trending = [...videos].sort((a, b) => b.coins - a.coins).slice(0, 4);

  const todayPct = Math.min(100, Math.round((goals.completedCount / goals.total) * 100));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary-soft via-surface to-surface p-6 sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-coin/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-coin/90">{claimedLogin ? '+10 daily login bonus claimed!' : 'Welcome back,'}</p>
            <h1 className="mt-1 text-2xl font-extrabold text-text sm:text-3xl">{user.name}</h1>
            <p className="mt-2 max-w-md text-sm text-muted">Keep your streak alive — watch a video, ace a quiz, and hit today's goal to earn bonus coins.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-3 py-1.5 text-sm font-bold text-coin">
                <Coins size={16} className="fill-coin/30" /> {user.coins.toLocaleString()} coins
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium text-muted">
                <Flame size={16} className="text-warning" /> Day streak active
              </div>
            </div>
          </div>

          {/* Today's progress card */}
          <div className="w-full max-w-sm rounded-2xl border border-border bg-bg/60 p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text">Today's Progress</h3>
              <span className="text-xs font-semibold text-primary">{todayPct}%</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-coin transition-all duration-700" style={{ width: `${todayPct}%` }} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border bg-surface/60 p-2.5">
                <PlayCircle size={16} className="mx-auto text-primary" />
                <p className="mt-1 text-lg font-bold text-text">{user.progress.todayVideos}</p>
                <p className="text-[10px] text-muted">Videos</p>
              </div>
              <div className="rounded-xl border border-border bg-surface/60 p-2.5">
                <HelpCircle size={16} className="mx-auto text-info" />
                <p className="mt-1 text-lg font-bold text-text">{user.progress.todayQuizzes}</p>
                <p className="text-[10px] text-muted">Quizzes</p>
              </div>
              <div className="rounded-xl border border-border bg-surface/60 p-2.5">
                <Coins size={16} className="mx-auto text-coin" />
                <p className="mt-1 text-lg font-bold text-text">{user.progress.todayCoins}</p>
                <p className="text-[10px] text-muted">Coins</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily goals */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Watch 1 Video', done: goals.video.done, current: goals.video.current, target: goals.video.target, icon: PlayCircle, color: 'text-primary' },
          { label: 'Complete 1 Quiz', done: goals.quiz.done, current: goals.quiz.current, target: goals.quiz.target, icon: HelpCircle, color: 'text-info' },
          { label: 'Earn 50 Coins', done: goals.coin.done, current: goals.coin.current, target: goals.coin.target, icon: Coins, color: 'text-coin' },
        ].map((g) => (
          <div key={g.label} className={`flex items-center gap-3 rounded-2xl border p-4 transition ${g.done ? 'border-success/40 bg-success/10' : 'border-border bg-surface'}`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 ${g.color}`}>
              <g.icon size={20} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-text">{g.label}</p>
              <p className="text-xs text-muted">{g.current}/{g.target}</p>
            </div>
            {g.done ? (
              <CheckCircle2 size={22} className="text-success" />
            ) : (
              <span className="h-5 w-5 rounded-full border-2 border-border" />
            )}
          </div>
        ))}
      </div>

      {/* Video sections */}
      <Section title="Featured Videos" icon={Sparkles} accent="bg-coin/15 text-coin">
        <VideoGrid loading={loading} videos={featured} completedIds={user.progress.completedVideos} />
      </Section>

      <Section title="Recently Added" icon={Clock} accent="bg-info/15 text-info">
        <VideoGrid loading={loading} videos={recent} completedIds={user.progress.completedVideos} />
      </Section>

      <Section title="Trending Videos" icon={TrendingUp} accent="bg-rose-500/15 text-rose-300">
        <VideoGrid loading={loading} videos={trending} completedIds={user.progress.completedVideos} />
      </Section>

      <Section title="All Videos" icon={PlayCircle}>
        <VideoGrid loading={loading} videos={videos} completedIds={user.progress.completedVideos} />
      </Section>
    </div>
  );
}

function VideoGrid({ loading, videos, completedIds }: { loading: boolean; videos: ReturnType<typeof Object>[] | any[]; completedIds: number[] }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <VideoCardSkeleton key={i} />)}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {videos.map((v) => <VideoCard key={v.id} video={v} completed={completedIds.includes(v.id)} />)}
    </div>
  );
}
