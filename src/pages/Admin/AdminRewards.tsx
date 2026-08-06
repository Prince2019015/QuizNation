// import { useEffect, useState } from 'react';
// import { supabase, type ProductRow } from '@/lib/supabaseClient';
// import { Plus, Pencil, Trash2, X, Save, Gift, PackageX } from 'lucide-react';

// interface FormState {
//   id: number | null;
//   name: string;
//   description: string;
//   imageUrl: string;
//   coinCost: string;
//   cashValue: string;
//   stock: string; // '' = unlimited
// }

// function toFormState(p?: ProductRow): FormState {
//   return p
//     ? {
//         id: p.id,
//         name: p.name,
//         description: p.description,
//         imageUrl: p.image_url,
//         coinCost: String(p.coin_cost),
//         cashValue: p.cash_value,
//         stock: p.stock === null ? '' : String(p.stock),
//       }
//     : { id: null, name: '', description: '', imageUrl: '', coinCost: '', cashValue: '', stock: '' };
// }

// export default function AdminRewards() {
//   const [products, setProducts] = useState<ProductRow[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [form, setForm] = useState<FormState | null>(null);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState('');

//   async function load() {
//     const { data } = await supabase.from('products').select('*').order('coin_cost', { ascending: true });
//     setProducts((data as ProductRow[]) ?? []);
//     setLoading(false);
//   }

//   useEffect(() => {
//     load();
//   }, []);

//   async function handleDelete(id: number) {
//     if (!confirm('Delete this reward? This cannot be undone.')) return;
//     const { error: err } = await supabase.from('products').delete().eq('id', id);
//     if (err) {
//       alert('Failed to delete: ' + err.message);
//       return;
//     }
//     load();
//   }

//   async function handleSave(e: React.FormEvent) {
//     e.preventDefault();
//     if (!form) return;
//     setError('');
//     if (!form.name.trim()) return setError('Name is required.');
//     if (!form.coinCost || Number(form.coinCost) <= 0) return setError('Coin cost must be greater than 0.');

//     setSaving(true);
//     const payload = {
//       name: form.name.trim(),
//       description: form.description.trim(),
//       image_url: form.imageUrl.trim(),
//       coin_cost: Number(form.coinCost),
//       cash_value: form.cashValue.trim(),
//       stock: form.stock.trim() === '' ? null : Number(form.stock),
//     };

//     const { error: err } = form.id
//       ? await supabase.from('products').update(payload).eq('id', form.id)
//       : await supabase.from('products').insert(payload);

//     setSaving(false);
//     if (err) {
//       setError(err.message);
//       return;
//     }
//     setForm(null);
//     load();
//   }

//   if (loading) return <p className="text-sm text-muted">Loading rewards…</p>;

//   return (
//     <div>
//       <div className="mb-4 flex items-center justify-between">
//         <h2 className="text-lg font-bold text-text">Rewards ({products.length})</h2>
//         <button
//           onClick={() => { setError(''); setForm(toFormState()); }}
//           className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover"
//         >
//           <Plus size={16} /> Add Reward
//         </button>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//         {products.map((p) => {
//           const outOfStock = p.stock !== null && p.stock <= 0;
//           return (
//             <div key={p.id} className="flex flex-col rounded-2xl border border-border bg-surface p-5">
//               <div className="flex items-start justify-between gap-2">
//                 <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-coin/15 text-coin"><Gift size={18} /></span>
//                 <div className="flex gap-2">
//                   <button onClick={() => { setError(''); setForm(toFormState(p)); }} className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-primary" aria-label="Edit">
//                     <Pencil size={14} />
//                   </button>
//                   <button onClick={() => handleDelete(p.id)} className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-error" aria-label="Delete">
//                     <Trash2 size={14} />
//                   </button>
//                 </div>
//               </div>
//               <h3 className="mt-3 font-bold text-text">{p.name}</h3>
//               {p.description && <p className="mt-1 text-xs text-muted line-clamp-2">{p.description}</p>}
//               <div className="mt-3 flex items-center justify-between">
//                 <span className="text-sm font-bold text-coin">{p.coin_cost.toLocaleString()} coins</span>
//                 {outOfStock ? (
//                   <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
//                     <PackageX size={11} /> Out of Stock
//                   </span>
//                 ) : (
//                   <span className="text-xs text-muted">{p.stock === null ? 'Unlimited' : `${p.stock} left`}</span>
//                 )}
//               </div>
//             </div>
//           );
//         })}
//         {products.length === 0 && (
//           <div className="col-span-full rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
//             No rewards yet. Add your first one.
//           </div>
//         )}
//       </div>

//       {form && (
//         <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8">
//           <form onSubmit={handleSave} className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6">
//             <div className="mb-4 flex items-center justify-between">
//               <h3 className="text-lg font-bold text-text">{form.id ? 'Edit Reward' : 'Add Reward'}</h3>
//               <button type="button" onClick={() => setForm(null)} className="text-muted hover:text-text"><X size={20} /></button>
//             </div>

//             {error && <div className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">{error}</div>}

//             <div className="space-y-4">
//               <Field label="Name">
//                 <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="iPhone" />
//               </Field>
//               <Field label="Description">
//                 <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
//               </Field>
//               <Field label="Display value (optional)" hint="Shown on the card, e.g. ₹1000 or iPhone 15">
//                 <input value={form.cashValue} onChange={(e) => setForm({ ...form, cashValue: e.target.value })} className={inputCls} />
//               </Field>
//               <div className="grid grid-cols-2 gap-4">
//                 <Field label="QuizCoins Cost">
//                   <input type="number" min={1} value={form.coinCost} onChange={(e) => setForm({ ...form, coinCost: e.target.value })} className={inputCls} />
//                 </Field>
//                 <Field label="Stock" hint="Leave blank for unlimited">
//                   <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={inputCls} placeholder="Unlimited" />
//                 </Field>
//               </div>
//             </div>

//             <div className="mt-6 flex justify-end gap-3">
//               <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-text hover:bg-surface-2">
//                 Cancel
//               </button>
//               <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-60">
//                 <Save size={16} /> {saving ? 'Saving…' : 'Save Reward'}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }

// const inputCls = 'w-full rounded-lg border border-border bg-surface py-2 px-3 text-sm text-text placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30';

// function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
//   return (
//     <div>
//       <label className="mb-1.5 block text-sm font-medium text-text">{label}</label>
//       {children}
//       {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
//     </div>
//   );
// }

import { useEffect, useRef, useState } from 'react';
import { supabase, type ProductRow } from '@/lib/supabaseClient';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Gift,
  PackageX,
  ImageUp,
  Loader2,
} from 'lucide-react';

interface FormState {
  id: number | null;
  name: string;
  description: string;
  imageUrl: string;
  coinCost: string;
  cashValue: string;
  stock: string; // '' = unlimited
}

function toFormState(p?: ProductRow): FormState {
  return p
    ? {
        id: p.id,
        name: p.name,
        description: p.description,
        imageUrl: p.image_url,
        coinCost: String(p.coin_cost),
        cashValue: p.cash_value,
        stock: p.stock === null ? '' : String(p.stock),
      }
    : {
        id: null,
        name: '',
        description: '',
        imageUrl: '',
        coinCost: '',
        cashValue: '',
        stock: '',
      };
}

export default function AdminRewards() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('coin_cost', { ascending: true });
    setProducts((data as ProductRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: number) {
    if (!confirm('Delete this reward? This cannot be undone.')) return;
    const { error: err } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    if (err) {
      alert('Failed to delete: ' + err.message);
      return;
    }
    load();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file || !form) return;

    if (!file.type.startsWith('image/'))
      return setError('Please choose an image file.');
    if (file.size > 5 * 1024 * 1024)
      return setError('Image must be smaller than 5MB.');

    setError('');
    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('reward-images')
      .upload(path, file, { upsert: true });
    setUploading(false);

    if (uploadErr) {
      setError('Upload failed: ' + uploadErr.message);
      return;
    }
    const { data } = supabase.storage.from('reward-images').getPublicUrl(path);
    setForm((f) => (f ? { ...f, imageUrl: data.publicUrl } : f));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError('');
    if (!form.name.trim()) return setError('Name is required.');
    if (!form.coinCost || Number(form.coinCost) <= 0)
      return setError('Coin cost must be greater than 0.');

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image_url: form.imageUrl.trim(),
      coin_cost: Number(form.coinCost),
      cash_value: form.cashValue.trim(),
      stock: form.stock.trim() === '' ? null : Number(form.stock),
    };

    const { error: err } = form.id
      ? await supabase.from('products').update(payload).eq('id', form.id)
      : await supabase.from('products').insert(payload);

    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    setForm(null);
    load();
  }

  if (loading) return <p className="text-sm text-muted">Loading rewards…</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-text">
          Rewards ({products.length})
        </h2>
        <button
          onClick={() => {
            setError('');
            setForm(toFormState());
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover"
        >
          <Plus size={16} /> Add Reward
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const outOfStock = p.stock !== null && p.stock <= 0;
          return (
            <div
              key={p.id}
              className="flex flex-col rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-2">
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="h-16 w-16 rounded-lg border border-border object-cover"
                  />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-coin/15 text-coin">
                    <Gift size={22} />
                  </span>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setError('');
                      setForm(toFormState(p));
                    }}
                    className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-primary"
                    aria-label="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-error"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 font-bold text-text">{p.name}</h3>
              {p.description && (
                <p className="mt-1 text-xs text-muted line-clamp-2">
                  {p.description}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-bold text-coin">
                  {p.coin_cost.toLocaleString()} coins
                </span>
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error/10 px-2 py-0.5 text-[11px] font-semibold text-error">
                    <PackageX size={11} /> Out of Stock
                  </span>
                ) : (
                  <span className="text-xs text-muted">
                    {p.stock === null ? 'Unlimited' : `${p.stock} left`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {products.length === 0 && (
          <div className="col-span-full rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
            No rewards yet. Add your first one.
          </div>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">
                {form.id ? 'Edit Reward' : 'Add Reward'}
              </h3>
              <button
                type="button"
                onClick={() => setForm(null)}
                className="text-muted hover:text-text"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <Field label="Image">
                <div className="flex items-center gap-3">
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt=""
                      className="h-16 w-16 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border text-muted">
                      <Gift size={20} />
                    </span>
                  )}
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:bg-surface-2 disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <ImageUp size={13} />
                      )}
                      {uploading
                        ? 'Uploading…'
                        : form.imageUrl
                          ? 'Change Image'
                          : 'Upload Image'}
                    </button>
                    <p className="mt-1 text-[11px] text-muted">
                      JPG/PNG, up to 5MB.
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <input
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    placeholder="Or paste an image link (https://...)"
                    className={inputCls}
                  />
                </div>
              </Field>
              <Field label="Name">
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputCls}
                  placeholder="iPhone"
                />
              </Field>
              <Field label="Description">
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field
                label="Display value (optional)"
                hint="Shown on the card, e.g. ₹1000 or iPhone 15"
              >
                <input
                  value={form.cashValue}
                  onChange={(e) =>
                    setForm({ ...form, cashValue: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="QuizCoins Cost">
                  <input
                    type="number"
                    min={1}
                    value={form.coinCost}
                    onChange={(e) =>
                      setForm({ ...form, coinCost: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label="Stock" hint="Leave blank for unlimited">
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className={inputCls}
                    placeholder="Unlimited"
                  />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-text hover:bg-surface-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                <Save size={16} /> {saving ? 'Saving…' : 'Save Reward'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-border bg-surface py-2 px-3 text-sm text-text placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-text">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
