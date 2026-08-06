import type { UserProgress } from '@/types';

// Progress (completed videos/quizzes, daily counters, streaks) stays exactly
// where it always was: the browser's localStorage. Only auth + coins moved
// to Supabase. Each user's progress is namespaced by their Supabase user id
// so different accounts on the same device don't collide.
const PROGRESS_KEY_PREFIX = 'cjp_progress_';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultProgress(): UserProgress {
  return {
    completedVideos: [],
    completedQuizzes: [],
    quizScores: {},
    todayDate: todayStr(),
    todayVideos: 0,
    todayQuizzes: 0,
    todayCoins: 0,
    lifetimeCoins: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    dailyLoginClaimed: false,
    dailyGoalClaimed: false,
  };
}

export function loadProgress(userId: string): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY_PREFIX + userId);
    return raw ? (JSON.parse(raw) as UserProgress) : defaultProgress();
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(userId: string, progress: UserProgress): void {
  localStorage.setItem(PROGRESS_KEY_PREFIX + userId, JSON.stringify(progress));
}

export function refreshDaily(progress: UserProgress): UserProgress {
  const today = todayStr();
  if (progress.todayDate !== today) {
    return {
      ...progress,
      todayDate: today,
      todayVideos: 0,
      todayQuizzes: 0,
      todayCoins: 0,
      dailyLoginClaimed: false,
      dailyGoalClaimed: false,
    };
  }
  return progress;
}
