import { useAuth } from '@/context/AuthContext';
import { useVideos } from '@/context/VideosContext';
import VideoCard from '@/components/VideoCard';
import { CheckCircle2, PlayCircle, HelpCircle, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Completed() {
  const { user } = useAuth();
  const { videos } = useVideos();
  if (!user) return null;

  const completedVideoIds = user.progress.completedVideos;
  const completedQuizIds = user.progress.completedQuizzes;
  const completedVideos = videos.filter((v) => completedVideoIds.includes(v.id));
  const quizOnly = videos.filter((v) => completedQuizIds.includes(v.id) && !completedVideoIds.includes(v.id));

  const totalCorrect = user.progress.totalCorrect;
  const totalQuestions = user.progress.totalQuestions;
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-text sm:text-3xl">Completed</h1>
        <p className="mt-1 text-sm text-muted">Videos and quizzes you've finished.</p>
      </div>

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary"><PlayCircle size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{completedVideos.length}</p>
          <p className="text-xs text-muted">Videos Completed</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/15 text-info"><HelpCircle size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{completedQuizIds.length}</p>
          <p className="text-xs text-muted">Quizzes Completed</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-coin/15 text-coin"><Trophy size={20} /></span>
          <p className="mt-3 text-2xl font-extrabold text-text">{accuracy}%</p>
          <p className="text-xs text-muted">Overall Accuracy ({totalCorrect}/{totalQuestions})</p>
        </div>
      </div>

      {/* Completed videos */}
      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/15 text-success"><CheckCircle2 size={18} /></span>
          <h2 className="text-lg font-bold text-text">Completed Videos</h2>
        </div>
        {completedVideos.length === 0 ? (
          <EmptyState message="You haven't completed any videos yet. Watch one and pass the quiz to see it here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {completedVideos.map((v) => <VideoCard key={v.id} video={v} completed />)}
          </div>
        )}
      </section>

      {/* Quizzes completed (may overlap with videos) */}
      {quizOnly.length > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-info/15 text-info"><HelpCircle size={18} /></span>
            <h2 className="text-lg font-bold text-text">Quizzes Completed</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quizOnly.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-10 text-center">
      <p className="text-sm text-muted">{message}</p>
      <Link to="/" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover">
        Browse Videos
      </Link>
    </div>
  );
}
