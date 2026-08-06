import type { User, Achievement, UserProgress } from '@/types';

export function getThumbnail(youtubeId: string, thumbnail: string): string {
  if (thumbnail && thumbnail.trim()) return thumbnail;
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

/** Accepts a full YouTube URL (youtu.be, watch?v=, /shorts/, /embed/) or a raw 11-char ID and returns just the ID. */
export function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return trimmed;
}

export function difficultyColor(d: string): string {
  switch (d) {
    case 'Easy':
      return 'text-success bg-success/10 border-success/30';
    case 'Medium':
      return 'text-warning bg-warning/10 border-warning/30';
    case 'Hard':
      return 'text-error bg-error/10 border-error/30';
    default:
      return 'text-muted bg-surface-2 border-border';
  }
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    BPSC: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    Polity: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    History: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Geography: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Economics: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Science: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    'Current Affairs': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    Mathematics: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    Environment: 'bg-green-500/15 text-green-300 border-green-500/30',
    Reasoning: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    English: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
    Computer: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  };
  return colors[category] ?? 'bg-surface-2 text-muted border-border';
}

const DAILY_VIDEO_GOAL = 1;
const DAILY_QUIZ_GOAL = 1;
const DAILY_COIN_GOAL = 50;

export function dailyGoals(progress: UserProgress) {
  const videoDone = progress.todayVideos >= DAILY_VIDEO_GOAL;
  const quizDone = progress.todayQuizzes >= DAILY_QUIZ_GOAL;
  const coinDone = progress.todayCoins >= DAILY_COIN_GOAL;
  const completed = videoDone && quizDone && coinDone ? 3 : [videoDone, quizDone, coinDone].filter(Boolean).length;
  return {
    video: { done: videoDone, target: DAILY_VIDEO_GOAL, current: progress.todayVideos },
    quiz: { done: quizDone, target: DAILY_QUIZ_GOAL, current: progress.todayQuizzes },
    coin: { done: coinDone, target: DAILY_COIN_GOAL, current: progress.todayCoins },
    completedCount: completed,
    total: 3,
    allDone: videoDone && quizDone && coinDone,
  };
}

export function computeAchievements(user: User): Achievement[] {
  const p = user.progress;
  const quizAccuracy = p.totalQuestions > 0 ? (p.totalCorrect / p.totalQuestions) * 100 : 0;
  return [
    { id: 'first_video', title: 'First Steps', description: 'Complete your first video', icon: 'PlayCircle', unlocked: p.completedVideos.length >= 1 },
    { id: 'first_quiz', title: 'Quiz Rookie', description: 'Complete your first quiz', icon: 'HelpCircle', unlocked: p.completedQuizzes.length >= 1 },
    { id: 'five_videos', title: 'Quick Learner', description: 'Complete 5 videos', icon: 'BookOpen', unlocked: p.completedVideos.length >= 5 },
    { id: 'ten_quizzes', title: 'Quiz Master', description: 'Complete 10 quizzes', icon: 'Award', unlocked: p.completedQuizzes.length >= 10 },
    { id: 'coins_500', title: 'Coin Collector', description: 'Earn 500 lifetime coins', icon: 'Coins', unlocked: p.lifetimeCoins >= 500 },
    { id: 'coins_1000', title: 'Coin Tycoon', description: 'Earn 1,000 lifetime coins', icon: 'Gem', unlocked: p.lifetimeCoins >= 1000 },
    { id: 'perfect_quiz', title: 'Perfectionist', description: 'Get 100% in a quiz', icon: 'Star', unlocked: Object.values(p.quizScores).some((s) => s.correct === s.total) },
    { id: 'accuracy_80', title: 'Sharp Mind', description: 'Reach 80% quiz accuracy', icon: 'Brain', unlocked: quizAccuracy >= 80 && p.totalQuestions > 0 },
    { id: 'daily_goal', title: 'Daily Champion', description: 'Complete a daily goal', icon: 'Target', unlocked: p.dailyGoalClaimed },
    { id: 'streak_login', title: 'Consistent', description: 'Claim a daily login bonus', icon: 'CalendarCheck', unlocked: p.dailyLoginClaimed },
  ];
}
