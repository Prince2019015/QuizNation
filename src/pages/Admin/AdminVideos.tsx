import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useVideos } from '@/context/VideosContext';
import { extractYoutubeId } from '@/lib/helpers';
import type { Video, QuizQuestion, Difficulty } from '@/types';
import { Plus, Pencil, Trash2, X, Save, PlayCircle } from 'lucide-react';

const emptyQuestion = (): QuizQuestion => ({ question: '', options: ['', '', '', ''], answer: 0 });

interface FormState {
  id: number | null;
  title: string;
  youtubeUrlOrId: string;
  coins: string;
  category: string;
  difficulty: Difficulty;
  estimatedTime: string;
  description: string;
  quiz: QuizQuestion[];
}

function toFormState(v?: Video): FormState {
  return v
    ? {
        id: v.id,
        title: v.title,
        youtubeUrlOrId: v.youtubeId,
        coins: String(v.coins),
        category: v.category,
        difficulty: v.difficulty,
        estimatedTime: String(v.estimatedTime),
        description: v.description,
        quiz: v.quiz.length ? v.quiz.map((q) => ({ ...q, options: [...q.options] })) : [emptyQuestion()],
      }
    : {
        id: null,
        title: '',
        youtubeUrlOrId: '',
        coins: '50',
        category: '',
        difficulty: 'Easy',
        estimatedTime: '10',
        description: '',
        quiz: [emptyQuestion()],
      };
}

export default function AdminVideos() {
  const { videos, loading, refresh } = useVideos();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function openAdd() {
    setError('');
    setForm(toFormState());
  }

  function openEdit(v: Video) {
    setError('');
    setForm(toFormState(v));
  }

  function closeForm() {
    setForm(null);
    setError('');
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this video? This cannot be undone.')) return;
    const { error: err } = await supabase.from('videos').delete().eq('id', id);
    if (err) {
      alert('Failed to delete: ' + err.message);
      return;
    }
    refresh();
  }

  function updateQuestion(i: number, patch: Partial<QuizQuestion>) {
    if (!form) return;
    const quiz = form.quiz.map((q, idx) => (idx === i ? { ...q, ...patch } : q));
    setForm({ ...form, quiz });
  }

  function updateOption(qIdx: number, optIdx: number, value: string) {
    if (!form) return;
    const quiz = form.quiz.map((q, idx) => {
      if (idx !== qIdx) return q;
      const options = [...q.options];
      options[optIdx] = value;
      return { ...q, options };
    });
    setForm({ ...form, quiz });
  }

  function addQuestion() {
    if (!form) return;
    setForm({ ...form, quiz: [...form.quiz, emptyQuestion()] });
  }

  function removeQuestion(i: number) {
    if (!form) return;
    setForm({ ...form, quiz: form.quiz.filter((_, idx) => idx !== i) });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError('');

    const youtubeId = extractYoutubeId(form.youtubeUrlOrId);
    if (!form.title.trim()) return setError('Title is required.');
    if (!youtubeId) return setError('A valid YouTube link or video ID is required.');
    if (!form.category.trim()) return setError('Category is required.');
    for (const q of form.quiz) {
      if (!q.question.trim()) return setError('Every quiz question needs question text.');
      if (q.options.some((o) => !o.trim())) return setError('Every option must be filled in.');
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      youtube_id: youtubeId,
      coins: Number(form.coins) || 0,
      category: form.category.trim(),
      difficulty: form.difficulty,
      thumbnail: '',
      estimated_time: Number(form.estimatedTime) || 0,
      description: form.description.trim(),
      quiz: form.quiz,
    };

    const { error: err } = form.id
      ? await supabase.from('videos').update(payload).eq('id', form.id)
      : await supabase.from('videos').insert(payload);

    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    closeForm();
    refresh();
  }

  if (loading) return <p className="text-sm text-muted">Loading videos…</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-text">Videos ({videos.length})</h2>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover"
        >
          <Plus size={16} /> Add Video
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Coins</th>
              <th className="px-4 py-3">Quiz</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v) => (
              <tr key={v.id} className="border-t border-border bg-surface">
                <td className="px-4 py-3 font-medium text-text">
                  <span className="inline-flex items-center gap-2">
                    <PlayCircle size={14} className="text-primary" />
                    <span className="line-clamp-1 max-w-xs">{v.title}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">{v.category}</td>
                <td className="px-4 py-3 text-muted">{v.difficulty}</td>
                <td className="px-4 py-3 text-coin font-semibold">{v.coins}</td>
                <td className="px-4 py-3 text-muted">{v.quiz.length} Qs</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(v)} className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-primary" aria-label="Edit">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(v.id)} className="rounded-lg border border-border bg-bg/40 p-1.5 text-muted hover:text-error" aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {videos.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">No videos yet. Add your first one.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8">
          <form onSubmit={handleSave} className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">{form.id ? 'Edit Video' : 'Add Video'}</h3>
              <button type="button" onClick={closeForm} className="text-muted hover:text-text"><X size={20} /></button>
            </div>

            {error && <div className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">{error}</div>}

            <div className="space-y-4">
              <Field label="Title">
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
              </Field>

              <Field label="YouTube Link or Video ID" hint="Paste the full YouTube URL — used with the embedded player so views/watch time count on your channel.">
                <input value={form.youtubeUrlOrId} onChange={(e) => setForm({ ...form, youtubeUrlOrId: e.target.value })} placeholder="https://youtu.be/xxxxxxxxxxx" className={inputCls} />
              </Field>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Field label="Coins">
                  <input type="number" min={0} value={form.coins} onChange={(e) => setForm({ ...form, coins: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Est. Time (min)">
                  <input type="number" min={0} value={form.estimatedTime} onChange={(e) => setForm({ ...form, estimatedTime: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Category">
                  <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Difficulty">
                  <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className={inputCls}>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </Field>
              </div>

              <Field label="Description">
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
              </Field>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-text">Quiz Questions</label>
                  <button type="button" onClick={addQuestion} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    <Plus size={13} /> Add Question
                  </button>
                </div>
                <div className="space-y-4">
                  {form.quiz.map((q, i) => (
                    <div key={i} className="rounded-xl border border-border bg-bg/40 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-muted">Question {i + 1}</span>
                        {form.quiz.length > 1 && (
                          <button type="button" onClick={() => removeQuestion(i)} className="text-muted hover:text-error"><Trash2 size={13} /></button>
                        )}
                      </div>
                      <input
                        value={q.question}
                        onChange={(e) => updateQuestion(i, { question: e.target.value })}
                        placeholder="Question text"
                        className={`${inputCls} mb-2`}
                      />
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => (
                          <label key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-${i}`}
                              checked={q.answer === oi}
                              onChange={() => updateQuestion(i, { answer: oi })}
                              className="accent-primary"
                            />
                            <input
                              value={opt}
                              onChange={(e) => updateOption(i, oi, e.target.value)}
                              placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                              className={inputCls}
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeForm} className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-text hover:bg-surface-2">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-60">
                <Save size={16} /> {saving ? 'Saving…' : 'Save Video'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-border bg-surface py-2 px-3 text-sm text-text placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-text">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
