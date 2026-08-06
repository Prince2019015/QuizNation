export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export interface Video {
  id: number;
  title: string;
  youtubeId: string;
  coins: number;
  category: string;
  difficulty: Difficulty;
  thumbnail: string;
  estimatedTime: number;
  description: string;
  quiz: QuizQuestion[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface UserProgress {
  completedVideos: number[];
  completedQuizzes: number[];
  // quizScores: Record<number, { correct: number; total: number }>;
  quizScores: Record<
    number,
    { correct: number; total: number; attemptedAt: string }
  >;
  todayDate: string;
  todayVideos: number;
  todayQuizzes: number;
  todayCoins: number;
  lifetimeCoins: number;
  totalCorrect: number;
  totalQuestions: number;
  dailyLoginClaimed: boolean;
  dailyGoalClaimed: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  coins: number;
  createdAt: string;
  progress: UserProgress;
}
