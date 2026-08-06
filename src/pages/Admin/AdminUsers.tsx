import { useEffect, useState } from 'react';
import { supabase, type ProfileRow } from '@/lib/supabaseClient';
import { ShieldCheck } from 'lucide-react';

export default function AdminUsers() {
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [adminIds, setAdminIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: profilesData }, { data: adminsData }] = await Promise.all([
        supabase.from('profiles').select('*').order('quiz_coins', { ascending: false }),
        supabase.from('admins').select('user_id'),
      ]);
      setProfiles((profilesData as ProfileRow[]) ?? []);
      setAdminIds(new Set(((adminsData as { user_id: string }[]) ?? []).map((a) => a.user_id)));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p className="text-sm text-muted">Loading users…</p>;

  return (
    <div>
      <h2 className="mb-4 text-lg font-bold text-text">Users ({profiles.length})</h2>
      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Coins</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => (
              <tr key={p.id} className="border-t border-border bg-surface">
                <td className="px-4 py-3">
                  <p className="font-medium text-text">{p.name || '—'}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    {p.email}
                    {adminIds.has(p.id) && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        <ShieldCheck size={10} /> Admin
                      </span>
                    )}
                  </p>
                </td>
                <td className="px-4 py-3 font-semibold text-coin">{p.quiz_coins.toLocaleString()}</td>
                <td className="px-4 py-3 text-muted">
                  {new Date(p.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </td>
              </tr>
            ))}
            {profiles.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-muted">No users yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
