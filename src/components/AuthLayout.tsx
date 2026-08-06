import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Coins,
  PlayCircle,
  Award,
  ArrowRight,
} from 'lucide-react';

export default function AuthLayout({
  title,
  subtitle,
  children,
  altLink,
  altText,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  altLink: string;
  altText: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-0px)] lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-soft via-bg to-bg p-10 lg:flex">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-coin/10 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover shadow-lg shadow-primary/30">
            <GraduationCap size={22} className="text-white" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-text">
              QuizNation
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-coin">
              Watch &amp; Earn
            </span>
          </span>
        </Link>

        <div className="relative space-y-8">
          <h2 className="text-3xl font-extrabold leading-tight text-text">
            Learn something new.
            <br />
            Earn Quiz Coins.
          </h2>
          <div className="space-y-5">
            {[
              {
                icon: PlayCircle,
                title: 'Watch educational videos',
                desc: 'Curated lessons across competitive exam topics.',
              },
              {
                icon: Award,
                title: 'Complete quizzes',
                desc: 'Test your knowledge and earn coins for every correct answer.',
              },
              {
                icon: Coins,
                title: 'Climb the leaderboard',
                desc: 'Track progress, hit daily goals, and collect achievements.',
              },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface/80 text-primary">
                  <f.icon size={20} />
                </span>
                <div>
                  <p className="font-semibold text-text">{f.title}</p>
                  <p className="text-sm text-muted">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-muted">
          © {new Date().getFullYear()} QuizNation Watch &amp; Earn. A learning
          rewards platform.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-bg px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-fade-in-up">
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover">
              <GraduationCap size={22} className="text-white" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-extrabold text-text">
                QuizNation
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-coin">
                Watch &amp; Earn
              </span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-text">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <Link
            to={altLink}
            className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover"
          >
            {altText} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
