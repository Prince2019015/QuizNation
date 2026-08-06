import { useEffect, useState } from 'react';
import { supabase, type RedemptionRow, type ProfileRow } from '@/lib/supabaseClient';
import { CheckCircle2, XCircle, Clock3, PackageSearch } from 'lucide-react';

type StatusFilter = 'all' | 'pending' | 'fulfilled' | 'rejected';

export default function AdminRedemptions() {
  const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileRow>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('pending');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function load() {
    const [{ data: redemptionsData }, { data: profilesData }] = await Promise.all([
      supabase.from('redemptions').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*'),
    ]);
    setRedemptions((redemptionsData as RedemptionRow[]) ?? []);
    const map: Record<string, ProfileRow> = {};
    ((profilesData as ProfileRow[]) ?? []).forEach((p) => { map[p.id] = p; });
    setProfiles(map);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: number, status: 'fulfilled' | 'rejected') {
    setUpdatingId(id);
    const { error } = await supabase
      .from('redemptions')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    setUpdatingId(null);
    if (error) {
      alert('Failed to update: ' + error.message);
      return;
    }
    load();
  }

  const filtered = filter === 'all' ? redemptions : redemptions.filter((r) => r.status === filter);
  const pendingCount = redemptions.filter((r) => r.status === 'pending').length;

  if (loading) return <p className="text-sm text-muted">Loading redemptions…</p>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-text">
          Redemptions {pendingCount > 0 && <span className="ml-1 text-sm font-normal text-warning">({pendingCount} pending)</span>}
        </h2>
        <div className="flex gap-1 rounded-xl border border-border bg-surface p-1">
          {(['pending', 'fulfilled', 'rejected', 'all'] as StatusFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                filter === f ? 'bg-primary text-white' : 'text-muted hover:text-text'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted">
          <PackageSearch className="mx-auto mb-2 text-muted" size={28} />
          No {filter !== 'all' ? filter : ''} redemptions.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-2 text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Reward</th>
                <th className="px-4 py-3">Coins</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const profile = profiles[r.user_id];
                return (
                  <tr key={r.id} className="border-t border-border bg-surface">
                    <td className="px-4 py-3">
                      <p className="font-medium text-text">{profile?.name || 'Unknown user'}</p>
                      <p className="text-xs text-muted">{profile?.email || r.user_id}</p>
                    </td>
                    <td className="px-4 py-3 text-text">{r.product_name}</td>
                    <td className="px-4 py-3 font-semibold text-coin">{r.coin_cost.toLocaleString()}</td>
                    <td className="px-4 py-3 text-muted">{new Date(r.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3">
                      {r.status === 'pending' ? (
                        <div className="flex justify-end gap-2">
                          <button
                            disabled={updatingId === r.id}
                            onClick={() => updateStatus(r.id, 'fulfilled')}
                            className="rounded-lg border border-success/30 bg-success/10 px-2.5 py-1.5 text-xs font-semibold text-success hover:bg-success/20 disabled:opacity-50"
                          >
                            Fulfill
                          </button>
                          <button
                            disabled={updatingId === r.id}
                            onClick={() => updateStatus(r.id, 'rejected')}
                            className="rounded-lg border border-error/30 bg-error/10 px-2.5 py-1.5 text-xs font-semibold text-error hover:bg-error/20 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="block text-right text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: RedemptionRow['status'] }) {
  if (status === 'fulfilled') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
        <CheckCircle2 size={12} /> Fulfilled
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2.5 py-1 text-xs font-semibold text-error">
        <XCircle size={12} /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">
      <Clock3 size={12} /> Pending
    </span>
  );
}
