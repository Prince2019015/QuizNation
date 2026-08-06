import { useState } from 'react';
import { PlayCircle, Gift, PackageSearch, Users, ShieldCheck } from 'lucide-react';
import AdminVideos from './AdminVideos';
import AdminRewards from './AdminRewards';
import AdminRedemptions from './AdminRedemptions';
import AdminUsers from './AdminUsers';

type Tab = 'videos' | 'rewards' | 'redemptions' | 'users';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'videos', label: 'Videos', icon: PlayCircle },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'redemptions', label: 'Redemptions', icon: PackageSearch },
  { id: 'users', label: 'Users', icon: Users },
];

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>('videos');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary"><ShieldCheck size={20} /></span>
        <h1 className="text-2xl font-extrabold text-text">Admin Panel</h1>
      </div>

      <div className="mb-6 inline-flex flex-wrap gap-1 rounded-xl border border-border bg-surface p-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === t.id ? 'bg-primary text-white' : 'text-muted hover:text-text'
              }`}
            >
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'videos' && <AdminVideos />}
      {tab === 'rewards' && <AdminRewards />}
      {tab === 'redemptions' && <AdminRedemptions />}
      {tab === 'users' && <AdminUsers />}
    </div>
  );
}
