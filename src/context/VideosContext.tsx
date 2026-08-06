import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Video } from '@/types';
import { supabase, type VideoRow } from '@/lib/supabaseClient';

interface VideosContextValue {
  videos: Video[];
  loading: boolean;
  error: string | null;
  getById: (id: number) => Video | undefined;
  refresh: () => Promise<void>;
}

const VideosContext = createContext<VideosContextValue | undefined>(undefined);

function rowToVideo(row: VideoRow): Video {
  return {
    id: row.id,
    title: row.title,
    youtubeId: row.youtube_id,
    coins: row.coins,
    category: row.category,
    difficulty: (row.difficulty as Video['difficulty']) ?? 'Easy',
    thumbnail: row.thumbnail,
    estimatedTime: row.estimated_time,
    description: row.description,
    quiz: row.quiz ?? [],
  };
}

export function VideosProvider({ children }: { children: ReactNode }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('videos')
      .select('*')
      .order('id', { ascending: true });
    if (err) {
      setError(err.message);
    } else {
      setVideos((data as VideoRow[]).map(rowToVideo));
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getById = (id: number) => videos.find((v) => v.id === id);

  return (
    <VideosContext.Provider value={{ videos, loading, error, getById, refresh }}>
      {children}
    </VideosContext.Provider>
  );
}

export function useVideos() {
  const ctx = useContext(VideosContext);
  if (!ctx) throw new Error('useVideos must be used within VideosProvider');
  return ctx;
}
