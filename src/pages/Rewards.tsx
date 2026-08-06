// import { useEffect, useState } from 'react';
// import { useAuth } from '@/context/AuthContext';
// import { computeAchievements, dailyGoals } from '@/lib/helpers';
// import { supabase, type ProductRow, type RedemptionRow } from '@/lib/supabaseClient';
// import {
//   Coins, Calendar, Flame, PlayCircle, HelpCircle, TrendingUp, Target,
//   Award, Lock, Trophy, Crown, Medal, BarChart3, Gift, PackageX, Clock3,
//   CheckCircle2, XCircle,
// } from 'lucide-react';

// export default function Rewards() {
//   const { user, users } = useAuth();
//   if (!user) return null;

//   const p = user.progress;
//   const goals = dailyGoals(p);
//   const achievements = computeAchievements(user);
//   const quizAccuracy = p.totalQuestions > 0 ? Math.round((p.totalCorrect / p.totalQuestions) * 100) : 0;
//   const goalPct = Math.round((goals.completedCount / goals.total) * 100);

//   // Leaderboard: top coin earners
//   const ranked = [...users].sort((a, b) => b.coins - a.coins).slice(0, 10);
//   const myRank = ranked.findIndex((u) => u.id === user.id);

//   // Top quiz scores (by accuracy, min 1 quiz)
//   const quizRanked = users
//     .filter((u) => u.progress.totalQuestions > 0)
//     .map((u) => ({
//       user: u,
//       acc: Math.round((u.progress.totalCorrect / u.progress.totalQuestions) * 100),
//       quizzes: u.progress.completedQuizzes.length,
//     }))
//     .sort((a, b) => b.acc - a.acc || b.quizzes - a.quizzes)
//     .slice(0, 10);

//   const stats = [
//     { label: 'Current Coins', value: user.coins.toLocaleString(), icon: Coins, color: 'text-coin', bg: 'bg-coin/10 border-coin/30' },
//     { label: "Today's Coins", value: p.todayCoins, icon: Calendar, color: 'text-primary', bg: 'bg-primary/10 border-primary/30' },
//     { label: 'Lifetime Coins', value: p.lifetimeCoins.toLocaleString(), icon: TrendingUp, color: 'text-success', bg: 'bg-success/10 border-success/30' },
//     { label: 'Videos Completed', value: p.completedVideos.length, icon: PlayCircle, color: 'text-info', bg: 'bg-info/10 border-info/30' },
//     { label: 'Quizzes Completed', value: p.completedQuizzes.length, icon: HelpCircle, color: 'text-violet-300', bg: 'bg-violet-500/10 border-violet-500/30' },
//     { label: 'Quiz Accuracy', value: `${quizAccuracy}%`, icon: Target, color: 'text-rose-300', bg: 'bg-rose-500/10 border-rose-500/30' },
//   ];

//   return (
//     <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
//       <div className="mb-6">
//         <h1 className="text-2xl font-extrabold text-text sm:text-3xl">My Rewards</h1>
//         <p className="mt-1 text-sm text-muted">Track your progress, achievements, and leaderboard rankings.</p>
//       </div>

//       {/* Stats grid */}
//       <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
//         {stats.map((s) => (
//           <div key={s.label} className={`rounded-2xl border p-5 ${s.bg}`}>
//             <div className="flex items-center justify-between">
//               <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 ${s.color}`}>
//                 <s.icon size={20} />
//               </span>
//               <span className="text-2xl font-extrabold text-text">{s.value}</span>
//             </div>
//             <p className="mt-3 text-sm font-medium text-muted">{s.label}</p>
//           </div>
//         ))}
//       </div>

//       {/* Daily goal progress */}
//       <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary"><Target size={18} /></span>
//             <h2 className="text-lg font-bold text-text">Daily Goals</h2>
//           </div>
//           <span className="text-sm font-bold text-primary">{goalPct}%</span>
//         </div>
//         <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
//           <div className="h-full rounded-full bg-gradient-to-r from-primary to-coin transition-all duration-700" style={{ width: `${goalPct}%` }} />
//         </div>
//         <div className="mt-4 grid gap-3 sm:grid-cols-3">
//           {[
//             { label: 'Watch 1 Video', done: goals.video.done, current: goals.video.current, target: 1, icon: PlayCircle },
//             { label: 'Complete 1 Quiz', done: goals.quiz.done, current: goals.quiz.current, target: 1, icon: HelpCircle },
//             { label: 'Earn 50 Coins', done: goals.coin.done, current: goals.coin.current, target: 50, icon: Coins },
//           ].map((g) => (
//             <div key={g.label} className={`flex items-center gap-3 rounded-xl border p-3 ${g.done ? 'border-success/40 bg-success/10' : 'border-border bg-bg/40'}`}>
//               <g.icon size={18} className={g.done ? 'text-success' : 'text-muted'} />
//               <div className="flex-1">
//                 <p className="text-sm font-semibold text-text">{g.label}</p>
//                 <p className="text-xs text-muted">{g.current}/{g.target}</p>
//               </div>
//               {g.done ? <Trophy size={16} className="text-success" /> : <Lock size={16} className="text-muted" />}
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Achievements */}
//       <div className="mt-8">
//         <div className="mb-4 flex items-center gap-2">
//           <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin"><Award size={18} /></span>
//           <h2 className="text-lg font-bold text-text">Achievements</h2>
//           <span className="text-sm text-muted">({achievements.filter((a) => a.unlocked).length}/{achievements.length})</span>
//         </div>
//         <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
//           {achievements.map((a) => (
//             <div
//               key={a.id}
//               className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
//                 a.unlocked ? 'border-coin/30 bg-coin/5 hover:-translate-y-1' : 'border-border bg-surface opacity-60'
//               }`}
//             >
//               <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${a.unlocked ? 'bg-coin/15 text-coin' : 'bg-surface-2 text-muted'}`}>
//                 {a.unlocked ? <Award size={24} /> : <Lock size={22} />}
//               </span>
//               <p className="mt-2 text-sm font-bold text-text">{a.title}</p>
//               <p className="mt-0.5 text-xs text-muted">{a.description}</p>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Redeem Store */}
//       <RedeemStore />

//       {/* Leaderboards */}
//       <div className="mt-8 grid gap-5 lg:grid-cols-2">
//         <LeaderboardCard
//           title="Top Coin Earners"
//           icon={Crown}
//           accent="bg-coin/15 text-coin"
//           rows={ranked.map((u, i) => ({
//             id: u.id,
//             name: u.name,
//             highlight: u.id === user.id,
//             value: `${u.coins.toLocaleString()} coins`,
//             rank: i + 1,
//           }))}
//           myRank={myRank}
//         />
//         <LeaderboardCard
//           title="Top Quiz Scores"
//           icon={BarChart3}
//           accent="bg-info/15 text-info"
//           rows={quizRanked.map((entry, i) => ({
//             id: entry.user.id,
//             name: entry.user.name,
//             highlight: entry.user.id === user.id,
//             value: `${entry.acc}% acc · ${entry.quizzes} quizzes`,
//             rank: i + 1,
//           }))}
//         />
//       </div>
//     </div>
//   );
// }

// function LeaderboardCard({
//   title, icon: Icon, accent, rows, myRank,
// }: {
//   title: string;
//   icon: React.ElementType;
//   accent: string;
//   rows: { id: string; name: string; highlight: boolean; value: string; rank: number }[];
//   myRank?: number;
// }) {
//   return (
//     <div className="rounded-2xl border border-border bg-surface p-5">
//       <div className="mb-4 flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}><Icon size={18} /></span>
//           <h3 className="font-bold text-text">{title}</h3>
//         </div>
//         {myRank !== undefined && myRank >= 0 && (
//           <span className="text-xs font-semibold text-muted">Your rank: #{myRank + 1}</span>
//         )}
//       </div>
//       {rows.length === 0 ? (
//         <p className="py-6 text-center text-sm text-muted">No data yet. Complete a quiz to appear here.</p>
//       ) : (
//         <ol className="space-y-2">
//           {rows.map((r) => (
//             <li
//               key={r.id}
//               className={`flex items-center gap-3 rounded-xl border p-2.5 ${r.highlight ? 'border-primary/40 bg-primary/10' : 'border-border bg-bg/40'}`}
//             >
//               <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
//                 r.rank === 1 ? 'bg-coin/20 text-coin' : r.rank === 2 ? 'bg-surface-2 text-text' : r.rank === 3 ? 'bg-orange-500/15 text-orange-300' : 'bg-surface-2 text-muted'
//               }`}>
//                 {r.rank === 1 ? <Crown size={13} /> : r.rank === 2 ? <Medal size={13} /> : r.rank === 3 ? <Medal size={13} /> : r.rank}
//               </span>
//               <span className="flex-1 truncate text-sm font-medium text-text">{r.name}{r.highlight && <span className="ml-1 text-xs text-primary">(You)</span>}</span>
//               <span className="text-xs font-semibold text-muted">{r.value}</span>
//             </li>
//           ))}
//         </ol>
//       )}
//     </div>
//   );
// }

// function RedeemStore() {
//   const { user, refreshProfile } = useAuth();
//   const [products, setProducts] = useState<ProductRow[]>([]);
//   const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [redeemingId, setRedeemingId] = useState<number | null>(null);
//   const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

//   async function loadData() {
//     const [{ data: productsData }, { data: redemptionsData }] = await Promise.all([
//       supabase.from('products').select('*').order('coin_cost', { ascending: true }),
//       user
//         ? supabase.from('redemptions').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
//         : Promise.resolve({ data: [] as RedemptionRow[] }),
//     ]);
//     setProducts((productsData as ProductRow[]) ?? []);
//     setRedemptions((redemptionsData as RedemptionRow[]) ?? []);
//     setLoading(false);
//   }

//   useEffect(() => {
//     loadData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [user?.id]);

//   async function handleRedeem(product: ProductRow) {
//     if (!user) return;
//     setMessage(null);
//     setRedeemingId(product.id);
//     const { error } = await supabase.rpc('redeem_product', { p_product_id: product.id });
//     setRedeemingId(null);
//     if (error) {
//       setMessage({ type: 'error', text: error.message || 'Redemption failed.' });
//       return;
//     }
//     setMessage({ type: 'success', text: `Request placed for ${product.name}! It's now pending approval.` });
//     await refreshProfile();
//     await loadData();
//   }

//   if (loading) return null;

//   return (
//     <div className="mt-8">
//       <div className="mb-4 flex items-center gap-2">
//         <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin"><Gift size={18} /></span>
//         <h2 className="text-lg font-bold text-text">Redeem Store</h2>
//       </div>

//       {message && (
//         <div
//           className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm animate-fade-in ${
//             message.type === 'success' ? 'border-success/30 bg-success/10 text-success' : 'border-error/30 bg-error/10 text-error'
//           }`}
//         >
//           {message.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {message.text}
//         </div>
//       )}

//       {products.length === 0 ? (
//         <div className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
//           No rewards available right now. Check back soon!
//         </div>
//       ) : (
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//           {products.map((p) => {
//             const outOfStock = p.stock !== null && p.stock <= 0;
//             const canAfford = !!user && user.coins >= p.coin_cost;
//             const disabled = outOfStock || !canAfford || redeemingId === p.id;
//             return (
//               <div key={p.id} className="flex flex-col rounded-2xl border border-border bg-surface p-5">
//                 <div className="flex items-start justify-between gap-2">
//                   <h3 className="font-bold text-text">{p.name}</h3>
//                   {outOfStock && (
//                     <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
//                       <PackageX size={11} /> Out of Stock
//                     </span>
//                   )}
//                 </div>
//                 {p.description && <p className="mt-1 text-xs text-muted">{p.description}</p>}
//                 {p.cash_value && <p className="mt-2 text-sm font-semibold text-primary">{p.cash_value}</p>}
//                 <div className="mt-3 flex items-center justify-between">
//                   <span className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-2.5 py-1 text-sm font-bold text-coin">
//                     <Coins size={14} className="fill-coin/30" /> {p.coin_cost.toLocaleString()}
//                   </span>
//                   {p.stock !== null && !outOfStock && (
//                     <span className="text-xs text-muted">{p.stock} left</span>
//                   )}
//                 </div>
//                 <button
//                   onClick={() => handleRedeem(p)}
//                   disabled={disabled}
//                   className="mt-4 w-full rounded-xl bg-primary py-2 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
//                 >
//                   {redeemingId === p.id ? 'Redeeming…' : outOfStock ? 'Out of Stock' : !canAfford ? 'Not Enough Coins' : 'Redeem'}
//                 </button>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {redemptions.length > 0 && (
//         <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
//           <h3 className="mb-3 font-bold text-text">My Redemptions</h3>
//           <ul className="space-y-2">
//             {redemptions.map((r) => (
//               <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg/40 p-3">
//                 <div>
//                   <p className="text-sm font-semibold text-text">{r.product_name}</p>
//                   <p className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} · {r.coin_cost.toLocaleString()} coins</p>
//                 </div>
//                 <RedemptionStatusBadge status={r.status} />
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// }

// function RedemptionStatusBadge({ status }: { status: RedemptionRow['status'] }) {
//   if (status === 'fulfilled') {
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
//         <CheckCircle2 size={12} /> Fulfilled
//       </span>
//     );
//   }
//   if (status === 'rejected') {
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2.5 py-1 text-xs font-semibold text-error">
//         <XCircle size={12} /> Rejected
//       </span>
//     );
//   }
//   return (
//     <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">
//       <Clock3 size={12} /> Pending
//     </span>
//   );
// }

// import { useEffect, useState } from 'react';
// import { useAuth } from '@/context/AuthContext';
// import { computeAchievements, dailyGoals } from '@/lib/helpers';
// import {
//   supabase,
//   type ProductRow,
//   type RedemptionRow,
// } from '@/lib/supabaseClient';
// import {
//   Coins,
//   Calendar,
//   Flame,
//   PlayCircle,
//   HelpCircle,
//   TrendingUp,
//   Target,
//   Award,
//   Lock,
//   Trophy,
//   Crown,
//   Medal,
//   BarChart3,
//   Gift,
//   PackageX,
//   Clock3,
//   CheckCircle2,
//   XCircle,
// } from 'lucide-react';

// export default function Rewards() {
//   const { user, users } = useAuth();
//   if (!user) return null;

//   const p = user.progress;
//   const goals = dailyGoals(p);
//   const achievements = computeAchievements(user);
//   const quizAccuracy =
//     p.totalQuestions > 0
//       ? Math.round((p.totalCorrect / p.totalQuestions) * 100)
//       : 0;
//   const goalPct = Math.round((goals.completedCount / goals.total) * 100);

//   // Leaderboard: top coin earners
//   const ranked = [...users].sort((a, b) => b.coins - a.coins).slice(0, 10);
//   const myRank = ranked.findIndex((u) => u.id === user.id);

//   // Top quiz scores (by accuracy, min 1 quiz)
//   const quizRanked = users
//     .filter((u) => u.progress.totalQuestions > 0)
//     .map((u) => ({
//       user: u,
//       acc: Math.round(
//         (u.progress.totalCorrect / u.progress.totalQuestions) * 100,
//       ),
//       quizzes: u.progress.completedQuizzes.length,
//     }))
//     .sort((a, b) => b.acc - a.acc || b.quizzes - a.quizzes)
//     .slice(0, 10);

//   const stats = [
//     {
//       label: 'Current Coins',
//       value: user.coins.toLocaleString(),
//       icon: Coins,
//       color: 'text-coin',
//       bg: 'bg-coin/10 border-coin/30',
//     },
//     {
//       label: "Today's Coins",
//       value: p.todayCoins,
//       icon: Calendar,
//       color: 'text-primary',
//       bg: 'bg-primary/10 border-primary/30',
//     },
//     {
//       label: 'Lifetime Coins',
//       value: p.lifetimeCoins.toLocaleString(),
//       icon: TrendingUp,
//       color: 'text-success',
//       bg: 'bg-success/10 border-success/30',
//     },
//     {
//       label: 'Videos Completed',
//       value: p.completedVideos.length,
//       icon: PlayCircle,
//       color: 'text-info',
//       bg: 'bg-info/10 border-info/30',
//     },
//     {
//       label: 'Quizzes Completed',
//       value: p.completedQuizzes.length,
//       icon: HelpCircle,
//       color: 'text-violet-300',
//       bg: 'bg-violet-500/10 border-violet-500/30',
//     },
//     {
//       label: 'Quiz Accuracy',
//       value: `${quizAccuracy}%`,
//       icon: Target,
//       color: 'text-rose-300',
//       bg: 'bg-rose-500/10 border-rose-500/30',
//     },
//   ];

//   return (
//     <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
//       <div className="mb-6">
//         <h1 className="text-2xl font-extrabold text-text sm:text-3xl">
//           My Rewards
//         </h1>
//         <p className="mt-1 text-sm text-muted">
//           Track your progress, achievements, and leaderboard rankings.
//         </p>
//       </div>

//       {/* Stats grid */}
//       <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
//         {stats.map((s) => (
//           <div key={s.label} className={`rounded-2xl border p-5 ${s.bg}`}>
//             <div className="flex items-center justify-between">
//               <span
//                 className={`flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 ${s.color}`}
//               >
//                 <s.icon size={20} />
//               </span>
//               <span className="text-2xl font-extrabold text-text">
//                 {s.value}
//               </span>
//             </div>
//             <p className="mt-3 text-sm font-medium text-muted">{s.label}</p>
//           </div>
//         ))}
//       </div>

//       {/* Daily goal progress */}
//       <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
//               <Target size={18} />
//             </span>
//             <h2 className="text-lg font-bold text-text">Daily Goals</h2>
//           </div>
//           <span className="text-sm font-bold text-primary">{goalPct}%</span>
//         </div>
//         <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
//           <div
//             className="h-full rounded-full bg-gradient-to-r from-primary to-coin transition-all duration-700"
//             style={{ width: `${goalPct}%` }}
//           />
//         </div>
//         <div className="mt-4 grid gap-3 sm:grid-cols-3">
//           {[
//             {
//               label: 'Watch 1 Video',
//               done: goals.video.done,
//               current: goals.video.current,
//               target: 1,
//               icon: PlayCircle,
//             },
//             {
//               label: 'Complete 1 Quiz',
//               done: goals.quiz.done,
//               current: goals.quiz.current,
//               target: 1,
//               icon: HelpCircle,
//             },
//             {
//               label: 'Earn 50 Coins',
//               done: goals.coin.done,
//               current: goals.coin.current,
//               target: 50,
//               icon: Coins,
//             },
//           ].map((g) => (
//             <div
//               key={g.label}
//               className={`flex items-center gap-3 rounded-xl border p-3 ${g.done ? 'border-success/40 bg-success/10' : 'border-border bg-bg/40'}`}
//             >
//               <g.icon
//                 size={18}
//                 className={g.done ? 'text-success' : 'text-muted'}
//               />
//               <div className="flex-1">
//                 <p className="text-sm font-semibold text-text">{g.label}</p>
//                 <p className="text-xs text-muted">
//                   {g.current}/{g.target}
//                 </p>
//               </div>
//               {g.done ? (
//                 <Trophy size={16} className="text-success" />
//               ) : (
//                 <Lock size={16} className="text-muted" />
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Achievements */}
//       <div className="mt-8">
//         <div className="mb-4 flex items-center gap-2">
//           <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin">
//             <Award size={18} />
//           </span>
//           <h2 className="text-lg font-bold text-text">Achievements</h2>
//           <span className="text-sm text-muted">
//             ({achievements.filter((a) => a.unlocked).length}/
//             {achievements.length})
//           </span>
//         </div>
//         <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
//           {achievements.map((a) => (
//             <div
//               key={a.id}
//               className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
//                 a.unlocked
//                   ? 'border-coin/30 bg-coin/5 hover:-translate-y-1'
//                   : 'border-border bg-surface opacity-60'
//               }`}
//             >
//               <span
//                 className={`flex h-12 w-12 items-center justify-center rounded-xl ${a.unlocked ? 'bg-coin/15 text-coin' : 'bg-surface-2 text-muted'}`}
//               >
//                 {a.unlocked ? <Award size={24} /> : <Lock size={22} />}
//               </span>
//               <p className="mt-2 text-sm font-bold text-text">{a.title}</p>
//               <p className="mt-0.5 text-xs text-muted">{a.description}</p>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Redeem Store */}
//       <RedeemStore />

//       {/* Leaderboards */}
//       <div className="mt-8 grid gap-5 lg:grid-cols-2">
//         <LeaderboardCard
//           title="Top Coin Earners"
//           icon={Crown}
//           accent="bg-coin/15 text-coin"
//           rows={ranked.map((u, i) => ({
//             id: u.id,
//             name: u.name,
//             highlight: u.id === user.id,
//             value: `${u.coins.toLocaleString()} coins`,
//             rank: i + 1,
//           }))}
//           myRank={myRank}
//         />
//         <LeaderboardCard
//           title="Top Quiz Scores"
//           icon={BarChart3}
//           accent="bg-info/15 text-info"
//           rows={quizRanked.map((entry, i) => ({
//             id: entry.user.id,
//             name: entry.user.name,
//             highlight: entry.user.id === user.id,
//             value: `${entry.acc}% acc · ${entry.quizzes} quizzes`,
//             rank: i + 1,
//           }))}
//         />
//       </div>
//     </div>
//   );
// }

// function LeaderboardCard({
//   title,
//   icon: Icon,
//   accent,
//   rows,
//   myRank,
// }: {
//   title: string;
//   icon: React.ElementType;
//   accent: string;
//   rows: {
//     id: string;
//     name: string;
//     highlight: boolean;
//     value: string;
//     rank: number;
//   }[];
//   myRank?: number;
// }) {
//   return (
//     <div className="rounded-2xl border border-border bg-surface p-5">
//       <div className="mb-4 flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           <span
//             className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}
//           >
//             <Icon size={18} />
//           </span>
//           <h3 className="font-bold text-text">{title}</h3>
//         </div>
//         {myRank !== undefined && myRank >= 0 && (
//           <span className="text-xs font-semibold text-muted">
//             Your rank: #{myRank + 1}
//           </span>
//         )}
//       </div>
//       {rows.length === 0 ? (
//         <p className="py-6 text-center text-sm text-muted">
//           No data yet. Complete a quiz to appear here.
//         </p>
//       ) : (
//         <ol className="space-y-2">
//           {rows.map((r) => (
//             <li
//               key={r.id}
//               className={`flex items-center gap-3 rounded-xl border p-2.5 ${r.highlight ? 'border-primary/40 bg-primary/10' : 'border-border bg-bg/40'}`}
//             >
//               <span
//                 className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
//                   r.rank === 1
//                     ? 'bg-coin/20 text-coin'
//                     : r.rank === 2
//                       ? 'bg-surface-2 text-text'
//                       : r.rank === 3
//                         ? 'bg-orange-500/15 text-orange-300'
//                         : 'bg-surface-2 text-muted'
//                 }`}
//               >
//                 {r.rank === 1 ? (
//                   <Crown size={13} />
//                 ) : r.rank === 2 ? (
//                   <Medal size={13} />
//                 ) : r.rank === 3 ? (
//                   <Medal size={13} />
//                 ) : (
//                   r.rank
//                 )}
//               </span>
//               <span className="flex-1 truncate text-sm font-medium text-text">
//                 {r.name}
//                 {r.highlight && (
//                   <span className="ml-1 text-xs text-primary">(You)</span>
//                 )}
//               </span>
//               <span className="text-xs font-semibold text-muted">
//                 {r.value}
//               </span>
//             </li>
//           ))}
//         </ol>
//       )}
//     </div>
//   );
// }

// function RedeemStore() {
//   const { user, refreshProfile } = useAuth();
//   const [products, setProducts] = useState<ProductRow[]>([]);
//   const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [redeemingId, setRedeemingId] = useState<number | null>(null);
//   const [message, setMessage] = useState<{
//     type: 'success' | 'error';
//     text: string;
//   } | null>(null);

//   async function loadData() {
//     const [{ data: productsData }, { data: redemptionsData }] =
//       await Promise.all([
//         supabase
//           .from('products')
//           .select('*')
//           .order('coin_cost', { ascending: true }),
//         user
//           ? supabase
//               .from('redemptions')
//               .select('*')
//               .eq('user_id', user.id)
//               .order('created_at', { ascending: false })
//           : Promise.resolve({ data: [] as RedemptionRow[] }),
//       ]);
//     setProducts((productsData as ProductRow[]) ?? []);
//     setRedemptions((redemptionsData as RedemptionRow[]) ?? []);
//     setLoading(false);
//   }

//   useEffect(() => {
//     loadData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [user?.id]);

//   async function handleRedeem(product: ProductRow) {
//     if (!user) return;
//     setMessage(null);
//     setRedeemingId(product.id);
//     const { error } = await supabase.rpc('redeem_product', {
//       p_product_id: product.id,
//     });
//     setRedeemingId(null);
//     if (error) {
//       setMessage({
//         type: 'error',
//         text: error.message || 'Redemption failed.',
//       });
//       return;
//     }
//     setMessage({
//       type: 'success',
//       text: `Request placed for ${product.name}! It's now pending approval.`,
//     });
//     await refreshProfile();
//     await loadData();
//   }

//   if (loading) return null;

//   return (
//     <div className="mt-8">
//       <div className="mb-4 flex items-center gap-2">
//         <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin">
//           <Gift size={18} />
//         </span>
//         <h2 className="text-lg font-bold text-text">Redeem Store</h2>
//       </div>

//       {message && (
//         <div
//           className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm animate-fade-in ${
//             message.type === 'success'
//               ? 'border-success/30 bg-success/10 text-success'
//               : 'border-error/30 bg-error/10 text-error'
//           }`}
//         >
//           {message.type === 'success' ? (
//             <CheckCircle2 size={16} />
//           ) : (
//             <XCircle size={16} />
//           )}{' '}
//           {message.text}
//         </div>
//       )}

//       {products.length === 0 ? (
//         <div className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
//           No rewards available right now. Check back soon!
//         </div>
//       ) : (
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//           {products.map((p) => {
//             const outOfStock = p.stock !== null && p.stock <= 0;
//             const canAfford = !!user && user.coins >= p.coin_cost;
//             const disabled = outOfStock || !canAfford || redeemingId === p.id;
//             return (
//               <div
//                 key={p.id}
//                 className="flex flex-col rounded-2xl border border-border bg-surface p-5"
//               >
//                 {p.image_url && (
//                   <img
//                     src={p.image_url}
//                     alt={p.name}
//                     className="mb-3 h-32 w-full rounded-xl border border-border object-cover"
//                   />
//                 )}
//                 <div className="flex items-start justify-between gap-2">
//                   <h3 className="font-bold text-text">{p.name}</h3>
//                   {outOfStock && (
//                     <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
//                       <PackageX size={11} /> Out of Stock
//                     </span>
//                   )}
//                 </div>
//                 {p.description && (
//                   <p className="mt-1 text-xs text-muted">{p.description}</p>
//                 )}
//                 {p.cash_value && (
//                   <p className="mt-2 text-sm font-semibold text-primary">
//                     {p.cash_value}
//                   </p>
//                 )}
//                 <div className="mt-3 flex items-center justify-between">
//                   <span className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-2.5 py-1 text-sm font-bold text-coin">
//                     <Coins size={14} className="fill-coin/30" />{' '}
//                     {p.coin_cost.toLocaleString()}
//                   </span>
//                   {p.stock !== null && !outOfStock && (
//                     <span className="text-xs text-muted">{p.stock} left</span>
//                   )}
//                 </div>
//                 <button
//                   onClick={() => handleRedeem(p)}
//                   disabled={disabled}
//                   className="mt-4 w-full rounded-xl bg-primary py-2 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
//                 >
//                   {redeemingId === p.id
//                     ? 'Redeeming…'
//                     : outOfStock
//                       ? 'Out of Stock'
//                       : !canAfford
//                         ? 'Not Enough Coins'
//                         : 'Redeem'}
//                 </button>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {redemptions.length > 0 && (
//         <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
//           <h3 className="mb-3 font-bold text-text">My Redemptions</h3>
//           <ul className="space-y-2">
//             {redemptions.map((r) => (
//               <li
//                 key={r.id}
//                 className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg/40 p-3"
//               >
//                 <div>
//                   <p className="text-sm font-semibold text-text">
//                     {r.product_name}
//                   </p>
//                   <p className="text-xs text-muted">
//                     {new Date(r.created_at).toLocaleDateString(undefined, {
//                       year: 'numeric',
//                       month: 'short',
//                       day: 'numeric',
//                     })}{' '}
//                     · {r.coin_cost.toLocaleString()} coins
//                   </p>
//                 </div>
//                 <RedemptionStatusBadge status={r.status} />
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// }

// function RedemptionStatusBadge({
//   status,
// }: {
//   status: RedemptionRow['status'];
// }) {
//   if (status === 'fulfilled') {
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
//         <CheckCircle2 size={12} /> Fulfilled
//       </span>
//     );
//   }
//   if (status === 'rejected') {
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2.5 py-1 text-xs font-semibold text-error">
//         <XCircle size={12} /> Rejected
//       </span>
//     );
//   }
//   return (
//     <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">
//       <Clock3 size={12} /> Pending
//     </span>
//   );
// }

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { computeAchievements, dailyGoals } from '@/lib/helpers';
import {
  supabase,
  type ProductRow,
  type RedemptionRow,
} from '@/lib/supabaseClient';
import {
  Coins,
  Calendar,
  Flame,
  PlayCircle,
  HelpCircle,
  TrendingUp,
  Target,
  Award,
  Lock,
  Trophy,
  Crown,
  Medal,
  BarChart3,
  Gift,
  PackageX,
  Clock3,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function Rewards() {
  const { user, users } = useAuth();
  if (!user) return null;

  const p = user.progress;
  const goals = dailyGoals(p);
  const achievements = computeAchievements(user);
  const quizAccuracy =
    p.totalQuestions > 0
      ? Math.round((p.totalCorrect / p.totalQuestions) * 100)
      : 0;
  const goalPct = Math.round((goals.completedCount / goals.total) * 100);

  // Leaderboard: top coin earners
  const ranked = [...users].sort((a, b) => b.coins - a.coins).slice(0, 10);
  const myRank = ranked.findIndex((u) => u.id === user.id);

  // Top quiz scores (by accuracy, min 1 quiz)
  const quizRanked = users
    .filter((u) => u.progress.totalQuestions > 0)
    .map((u) => ({
      user: u,
      acc: Math.round(
        (u.progress.totalCorrect / u.progress.totalQuestions) * 100,
      ),
      quizzes: u.progress.completedQuizzes.length,
    }))
    .sort((a, b) => b.acc - a.acc || b.quizzes - a.quizzes)
    .slice(0, 10);

  const stats = [
    {
      label: 'Current Coins',
      value: user.coins.toLocaleString(),
      icon: Coins,
      color: 'text-coin',
      bg: 'bg-coin/10 border-coin/30',
    },
    {
      label: "Today's Coins",
      value: p.todayCoins,
      icon: Calendar,
      color: 'text-primary',
      bg: 'bg-primary/10 border-primary/30',
    },
    {
      label: 'Lifetime Coins',
      value: p.lifetimeCoins.toLocaleString(),
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/10 border-success/30',
    },
    {
      label: 'Videos Completed',
      value: p.completedVideos.length,
      icon: PlayCircle,
      color: 'text-info',
      bg: 'bg-info/10 border-info/30',
    },
    {
      label: 'Quizzes Completed',
      value: p.completedQuizzes.length,
      icon: HelpCircle,
      color: 'text-violet-300',
      bg: 'bg-violet-500/10 border-violet-500/30',
    },
    {
      label: 'Quiz Accuracy',
      value: `${quizAccuracy}%`,
      icon: Target,
      color: 'text-rose-300',
      bg: 'bg-rose-500/10 border-rose-500/30',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-text sm:text-3xl">
          My Rewards
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track your progress, achievements, and leaderboard rankings.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl border p-5 ${s.bg}`}>
            <div className="flex items-center justify-between">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-bg/40 ${s.color}`}
              >
                <s.icon size={20} />
              </span>
              <span className="text-2xl font-extrabold text-text">
                {s.value}
              </span>
            </div>
            <p className="mt-3 text-sm font-medium text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Daily goal progress */}
      <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Target size={18} />
            </span>
            <h2 className="text-lg font-bold text-text">Daily Goals</h2>
          </div>
          <span className="text-sm font-bold text-primary">{goalPct}%</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-coin transition-all duration-700"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: 'Watch 1 Video',
              done: goals.video.done,
              current: goals.video.current,
              target: 1,
              icon: PlayCircle,
            },
            {
              label: 'Complete 1 Quiz',
              done: goals.quiz.done,
              current: goals.quiz.current,
              target: 1,
              icon: HelpCircle,
            },
            {
              label: 'Earn 50 Coins',
              done: goals.coin.done,
              current: goals.coin.current,
              target: 50,
              icon: Coins,
            },
          ].map((g) => (
            <div
              key={g.label}
              className={`flex items-center gap-3 rounded-xl border p-3 ${g.done ? 'border-success/40 bg-success/10' : 'border-border bg-bg/40'}`}
            >
              <g.icon
                size={18}
                className={g.done ? 'text-success' : 'text-muted'}
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-text">{g.label}</p>
                <p className="text-xs text-muted">
                  {g.current}/{g.target}
                </p>
              </div>
              {g.done ? (
                <Trophy size={16} className="text-success" />
              ) : (
                <Lock size={16} className="text-muted" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin">
            <Award size={18} />
          </span>
          <h2 className="text-lg font-bold text-text">Achievements</h2>
          <span className="text-sm text-muted">
            ({achievements.filter((a) => a.unlocked).length}/
            {achievements.length})
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                a.unlocked
                  ? 'border-coin/30 bg-coin/5 hover:-translate-y-1'
                  : 'border-border bg-surface opacity-60'
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${a.unlocked ? 'bg-coin/15 text-coin' : 'bg-surface-2 text-muted'}`}
              >
                {a.unlocked ? <Award size={24} /> : <Lock size={22} />}
              </span>
              <p className="mt-2 text-sm font-bold text-text">{a.title}</p>
              <p className="mt-0.5 text-xs text-muted">{a.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Redeem Store */}
      <RedeemStore />

      {/* Leaderboards */}
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <LeaderboardCard
          title="Top Coin Earners"
          icon={Crown}
          accent="bg-coin/15 text-coin"
          rows={ranked.map((u, i) => ({
            id: u.id,
            name: u.name,
            highlight: u.id === user.id,
            value: `${u.coins.toLocaleString()} coins`,
            rank: i + 1,
          }))}
          myRank={myRank}
        />
        <LeaderboardCard
          title="Top Quiz Scores"
          icon={BarChart3}
          accent="bg-info/15 text-info"
          rows={quizRanked.map((entry, i) => ({
            id: entry.user.id,
            name: entry.user.name,
            highlight: entry.user.id === user.id,
            value: `${entry.acc}% acc · ${entry.quizzes} quizzes`,
            rank: i + 1,
          }))}
        />
      </div>
    </div>
  );
}

function LeaderboardCard({
  title,
  icon: Icon,
  accent,
  rows,
  myRank,
}: {
  title: string;
  icon: React.ElementType;
  accent: string;
  rows: {
    id: string;
    name: string;
    highlight: boolean;
    value: string;
    rank: number;
  }[];
  myRank?: number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}
          >
            <Icon size={18} />
          </span>
          <h3 className="font-bold text-text">{title}</h3>
        </div>
        {myRank !== undefined && myRank >= 0 && (
          <span className="text-xs font-semibold text-muted">
            Your rank: #{myRank + 1}
          </span>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">
          No data yet. Complete a quiz to appear here.
        </p>
      ) : (
        <ol className="space-y-2">
          {rows.map((r) => (
            <li
              key={r.id}
              className={`flex items-center gap-3 rounded-xl border p-2.5 ${r.highlight ? 'border-primary/40 bg-primary/10' : 'border-border bg-bg/40'}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  r.rank === 1
                    ? 'bg-coin/20 text-coin'
                    : r.rank === 2
                      ? 'bg-surface-2 text-text'
                      : r.rank === 3
                        ? 'bg-orange-500/15 text-orange-300'
                        : 'bg-surface-2 text-muted'
                }`}
              >
                {r.rank === 1 ? (
                  <Crown size={13} />
                ) : r.rank === 2 ? (
                  <Medal size={13} />
                ) : r.rank === 3 ? (
                  <Medal size={13} />
                ) : (
                  r.rank
                )}
              </span>
              <span className="flex-1 truncate text-sm font-medium text-text">
                {r.name}
                {r.highlight && (
                  <span className="ml-1 text-xs text-primary">(You)</span>
                )}
              </span>
              <span className="text-xs font-semibold text-muted">
                {r.value}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function RedeemStore() {
  const { user, refreshProfile } = useAuth();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  async function loadData() {
    const [{ data: productsData }, { data: redemptionsData }] =
      await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('coin_cost', { ascending: true }),
        user
          ? supabase
              .from('redemptions')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })
          : Promise.resolve({ data: [] as RedemptionRow[] }),
      ]);
    setProducts((productsData as ProductRow[]) ?? []);
    setRedemptions((redemptionsData as RedemptionRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleRedeem(product: ProductRow) {
    if (!user) return;
    setMessage(null);
    setRedeemingId(product.id);
    const { error } = await supabase.rpc('redeem_product', {
      p_product_id: product.id,
    });
    setRedeemingId(null);
    if (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Redemption failed.',
      });
      return;
    }
    setMessage({
      type: 'success',
      text: `Request placed for ${product.name}! It's now pending approval.`,
    });
    await refreshProfile();
    await loadData();
  }

  if (loading) return null;

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coin/15 text-coin">
          <Gift size={18} />
        </span>
        <h2 className="text-lg font-bold text-text">Redeem Store</h2>
      </div>

      {message && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm animate-fade-in ${
            message.type === 'success'
              ? 'border-success/30 bg-success/10 text-success'
              : 'border-error/30 bg-error/10 text-error'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 size={16} />
          ) : (
            <XCircle size={16} />
          )}{' '}
          {message.text}
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
          No rewards available right now. Check back soon!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const outOfStock = p.stock !== null && p.stock <= 0;
            const canAfford = !!user && user.coins >= p.coin_cost;
            const disabled = outOfStock || !canAfford || redeemingId === p.id;
            return (
              <div
                key={p.id}
                className="flex flex-col rounded-2xl border border-border bg-surface p-5"
              >
                {p.image_url && (
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="mb-3 h-32 w-full rounded-xl border border-border object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-text">{p.name}</h3>
                  {outOfStock && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
                      <PackageX size={11} /> Out of Stock
                    </span>
                  )}
                </div>
                {p.description && (
                  <p className="mt-1 text-xs text-muted">{p.description}</p>
                )}
                {p.cash_value && (
                  <p className="mt-2 text-sm font-semibold text-primary">
                    {p.cash_value}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-coin/30 bg-coin/10 px-2.5 py-1 text-sm font-bold text-coin">
                    <Coins size={14} className="fill-coin/30" />{' '}
                    {p.coin_cost.toLocaleString()}
                  </span>
                  {p.stock !== null && !outOfStock && (
                    <span className="text-xs text-muted">{p.stock} left</span>
                  )}
                </div>
                <button
                  onClick={() => handleRedeem(p)}
                  disabled={disabled}
                  className="mt-4 w-full rounded-xl bg-primary py-2 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {redeemingId === p.id
                    ? 'Redeeming…'
                    : outOfStock
                      ? 'Out of Stock'
                      : !canAfford
                        ? 'Not Enough Coins'
                        : 'Redeem'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {redemptions.length > 0 && (
        <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
          <h3 className="mb-3 font-bold text-text">My Redemptions</h3>
          <ul className="space-y-2">
            {redemptions.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg/40 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-text">
                    {r.product_name}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(r.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    · {r.coin_cost.toLocaleString()} coins
                  </p>
                </div>
                <RedemptionStatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function RedemptionStatusBadge({
  status,
}: {
  status: RedemptionRow['status'];
}) {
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
