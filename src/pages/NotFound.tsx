import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-hover shadow-lg shadow-primary/30">
        <GraduationCap size={32} className="text-white" />
      </span>
      <h1 className="mt-6 text-5xl font-extrabold text-text">404</h1>
      <p className="mt-2 text-muted">This page wandered off. Let's get you back.</p>
      <Link to="/" className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover">
        Back to Home
      </Link>
    </div>
  );
}
