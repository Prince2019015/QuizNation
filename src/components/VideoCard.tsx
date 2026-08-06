import { Link } from 'react-router-dom';
import type { Video } from '@/types';
import { getThumbnail, difficultyColor, categoryColor } from '@/lib/helpers';
import { PlayCircle, Clock, Coins, CheckCircle2 } from 'lucide-react';
import CoinBadge from './CoinBadge';

interface Props {
  video: Video;
  completed?: boolean;
}

export default function VideoCard({ video, completed }: Props) {
  const thumb = getThumbnail(video.youtubeId, video.thumbnail);
  return (
    <Link
      to={`/watch/${video.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
    >
      <div className="relative aspect-video overflow-hidden">
        <img
          src={thumb}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            const t = e.currentTarget;
            if (!t.src.endsWith('hqdefault.jpg')) {
              t.src = `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
        {completed && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-success/90 px-2 py-0.5 text-xs font-bold text-white">
            <CheckCircle2 size={12} /> Completed
          </span>
        )}
        <span className={`absolute right-2 top-2 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold backdrop-blur ${difficultyColor(video.difficulty)}`}>
          {video.difficulty}
        </span>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <PlayCircle size={48} className="text-white drop-shadow-lg" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${categoryColor(video.category)}`}>
            {video.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Clock size={12} /> {video.estimatedTime} min
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-text group-hover:text-primary transition-colors">
          {video.title}
        </h3>

        <div className="mt-auto flex items-center justify-between pt-1">
          <CoinBadge amount={video.coins} size="sm" />
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-primary-hover">
            <PlayCircle size={14} /> Watch Now
          </span>
        </div>
      </div>
    </Link>
  );
}

export function VideoCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="aspect-video animate-pulse bg-surface-2" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-4 w-20 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="flex justify-between pt-1">
          <div className="h-6 w-16 animate-pulse rounded-full bg-surface-2" />
          <div className="h-7 w-24 animate-pulse rounded-lg bg-surface-2" />
        </div>
      </div>
    </div>
  );
}
