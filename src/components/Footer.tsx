import { Link } from 'react-router-dom';
import { GraduationCap, Coins } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-surface/50">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-hover">
            <GraduationCap size={18} className="text-white" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold text-text">
              QuizNation Watch &amp; Earn
            </p>
            <p className="text-xs text-muted">Learn. Watch. Earn Coins.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <Coins size={14} className="text-coin" />
          <span>Earn Quiz Coins by learning something new every day.</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <Link to="/rewards" className="hover:text-primary">
            Rewards
          </Link>
          <Link to="/profile" className="hover:text-primary">
            Profile
          </Link>
        </div>
      </div>
    </footer>
  );
}
