import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Bold,
  Check,
  Italic,
  Link,
  List,
  ListOrdered,
  FileImage,
  FilePlus2,
  Eye,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { sanitizeRichText } from '../lib/richText';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  deleteArticle,
  getAdminArticles,
  saveArticle,
  uploadArticleCover,
  type Article,
  type ArticleInput,
  type ArticleStatus,
} from '../services/articles';
import { getAdminPopup, savePopup, type PopupSettings } from '../services/popup';
import { getOptimizedImageUrl } from '../lib/media';
import { requestIndexing } from '../services/indexing';

const emptyArticle: ArticleInput = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  short_slug: null,
  cover_image_url: null,
  category: 'Market',
  tags: [],
  status: 'draft',
  seo_title: null,
  seo_description: null,
  published_at: null,
  scheduled_at: null,
};

const categories = ['Market', 'Regulasi', 'Blockchain', 'Geopolitik'];
const statuses: ArticleStatus[] = ['draft', 'published', 'scheduled', 'archived'];

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

function shortSlugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 40);
}

export function AdminPage() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [editing, setEditing] = useState<Article | null>(null);
  const [form, setForm] = useState<ArticleInput>(emptyArticle);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [popup, setPopup] = useState<PopupSettings | null>(null);
  const [popupHeadline, setPopupHeadline] = useState('');
  const [popupImageUrl, setPopupImageUrl] = useState<string | null>(null);
  const [popupTargetUrl, setPopupTargetUrl] = useState('');
  const [popupActive, setPopupActive] = useState(false);

  const loadArticles = async () => {
    setLoading(true);
    try {
      setArticles(await getAdminArticles());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Gagal memuat artikel.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSessionEmail(data.session?.user.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSessionEmail(currentSession?.user.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessionEmail) void loadArticles();
  }, [sessionEmail]);

  useEffect(() => {
    if (!sessionEmail) return;
    getAdminPopup()
      .then((settings) => {
        setPopup(settings);
        setPopupHeadline(settings.headline);
        setPopupImageUrl(settings.image_url);
        setPopupTargetUrl(settings.target_url ?? '');
        setPopupActive(settings.is_active);
      })
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Gagal memuat popup.'));
  }, [sessionEmail]);

  const visibleArticles = useMemo(() => articles.filter((article) => {
    const matchesStatus = statusFilter === 'all' || article.status === statusFilter;
    return matchesStatus && `${article.title} ${article.category}`.toLowerCase().includes(query.toLowerCase());
  }), [articles, query, statusFilter]);

  const stats = {
    total: articles.length,
    views: articles.reduce((sum, article) => sum + article.views_count, 0),
    published: articles.filter((article) => article.status === 'published').length,
    drafts: articles.filter((article) => article.status === 'draft').length,
    scheduled: articles.filter((article) => article.status === 'scheduled').length,
  };

  const updateForm = <K extends keyof ArticleInput>(key: K, value: ArticleInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyArticle);
    setError('');
    setMessage('');
  };

  const openEdit = (article: Article) => {
    setEditing(article);
    setForm({ ...article, tags: article.tags ?? [] });
    setError('');
    setMessage('');
  };

  const submitArticle = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const savedArticle = await saveArticle({ ...form, slug: form.slug || slugify(form.title) }, editing?.id);
      let indexingMessage = '';
      if (savedArticle.status === 'published') {
        try {
          await requestIndexing(savedArticle.slug);
          indexingMessage = ' Permintaan indexing Google terkirim.';
        } catch (indexingError) {
          indexingMessage = ` Artikel tersimpan, tetapi indexing Google gagal: ${indexingError instanceof Error ? indexingError.message : 'kesalahan tidak diketahui.'}`;
        }
      } else if (editing?.status === 'published') {
        try {
          await requestIndexing(savedArticle.slug, 'URL_DELETED');
          indexingMessage = ' Permintaan penghapusan dari indeks Google terkirim.';
        } catch (indexingError) {
          indexingMessage = ` Artikel tersimpan, tetapi pembaruan indeks Google gagal: ${indexingError instanceof Error ? indexingError.message : 'kesalahan tidak diketahui.'}`;
        }
      }
      setMessage(`${editing ? 'Artikel berhasil diperbarui.' : 'Artikel berhasil dibuat.'}${indexingMessage}`);
      setEditing(null);
      setForm(emptyArticle);
      await loadArticles();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Gagal menyimpan artikel.');
    } finally {
      setLoading(false);
    }
  };

  const handleCover = async (file: File) => {
    setLoading(true);
    try {
      updateForm('cover_image_url', await uploadArticleCover(file));
      setMessage('Cover berhasil diunggah.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Gagal mengunggah cover.');
    } finally {
      setLoading(false);
    }
  };

  const handlePopupImage = async (file: File) => {
    setLoading(true);
    setError('');
    try {
      setPopupImageUrl(await uploadArticleCover(file));
      setMessage('Gambar popup berhasil diunggah.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Gagal mengunggah gambar popup.');
    } finally {
      setLoading(false);
    }
  };

  const submitPopup = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const saved = await savePopup({
        is_active: popupActive,
        headline: popupHeadline.trim(),
        image_url: popupImageUrl,
        target_url: popupTargetUrl.trim() || null,
      });
      setPopup(saved);
      setMessage('Pengaturan popup berhasil disimpan.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Gagal menyimpan popup.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (article: Article) => {
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;
    setLoading(true);
    try {
      await deleteArticle(article.id);
      setArticles((current) => current.filter((item) => item.id !== article.id));
      setMessage('Artikel berhasil dihapus.');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Gagal menghapus artikel.');
    } finally {
      setLoading(false);
    }
  };

  const login = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(`Login gagal: ${loginError.message}`);
    setLoading(false);
  };

  if (!isSupabaseConfigured) {
    return <AdminShell><Notice title="Supabase belum dikonfigurasi">Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada `.env.local` sebelum menggunakan dashboard admin.</Notice></AdminShell>;
  }

  if (!sessionEmail) {
    return <AdminShell><form onSubmit={login} className="mx-auto mt-16 max-w-md ios-glass rounded-3xl border border-amber-400/20 p-7 sm:p-9">
      <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Restricted access</p><h1 className="mt-2 text-3xl font-bold text-white">Admin newsroom</h1><p className="mt-2 text-sm text-slate-400">Masuk untuk mengelola publikasi SeriusCryptoID.</p></div>
      <Input label="Email admin" type="email" value={email} onChange={setEmail} required />
      <Input label="Password" type="password" value={password} onChange={setPassword} required />
      {error && <p className="mb-4 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}
      <button disabled={loading} className="w-full rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50">{loading ? 'Memproses...' : 'Masuk ke dashboard'}</button>
    </form></AdminShell>;
  }

  return <AdminShell>
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Editorial control</p><h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Dashboard berita</h1><p className="mt-2 text-sm text-slate-400">Login sebagai {sessionEmail}</p></div>
      <div className="flex gap-2"><button onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"><Plus className="h-4 w-4" /> Artikel baru</button><button onClick={() => void supabase?.auth.signOut()} className="rounded-xl border border-amber-400/20 px-3 py-2.5 text-slate-300 hover:text-white" title="Keluar"><LogOut className="h-4 w-4" /></button></div>
    </div>
    {message && <Notice title="Berhasil">{message}</Notice>}
    {error && <Notice title="Terjadi masalah" danger>{error}</Notice>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{[['Total artikel', stats.total], ['Total pembaca', stats.views], ['Published', stats.published], ['Draft', stats.drafts], ['Scheduled', stats.scheduled]].map(([label, value]) => <div key={label} className="ios-glass-subtle rounded-2xl border border-amber-400/10 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold text-white">{value.toLocaleString('id-ID')}</p></div>)}</div>
    <section className="mt-8 ios-glass rounded-3xl border border-amber-400/15 p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Homepage campaign</p><h2 className="mt-1 text-xl font-bold text-white">Popup pengunjung</h2><p className="mt-1 text-sm text-slate-400">Tampil sekali per sesi browser saat popup diaktifkan.</p></div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-200"><input type="checkbox" checked={popupActive} onChange={(event) => setPopupActive(event.target.checked)} className="h-4 w-4 accent-amber-400" /> Aktifkan popup</label>
      </div>
      <form onSubmit={submitPopup} className="grid gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
        <Input label="Headline popup" value={popupHeadline} onChange={setPopupHeadline} required />
        <Input label="Link tujuan (https://...)" type="url" value={popupTargetUrl} onChange={setPopupTargetUrl} />
        <button disabled={loading || !popup} className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50">{loading ? 'Menyimpan...' : 'Simpan popup'}</button>
        <div className="lg:col-span-3"><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/20 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/10"><FileImage className="h-4 w-4" /> Upload gambar popup<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void handlePopupImage(file); }} /></label>{popupImageUrl && <img src={getOptimizedImageUrl(popupImageUrl, 320, 60)} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = popupImageUrl; }} alt={popupHeadline || 'Preview popup'} width="320" height="180" loading="lazy" decoding="async" className="mt-3 h-28 w-48 rounded-xl object-cover" />}</div>
      </form>
    </section>
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(260px,0.65fr)_minmax(0,2fr)]">
      <section className="ios-glass-subtle rounded-3xl border border-amber-400/10 p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari artikel..." className="w-full rounded-xl border border-amber-400/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-amber-400/50" /></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | ArticleStatus)} className="rounded-xl border border-amber-400/15 bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none"><option value="all">Semua status</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
        <div className="max-h-[34rem] space-y-2 overflow-y-auto pr-1">{loading ? [1, 2, 3, 4].map((item) => <div key={item} className="h-20 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" />) : visibleArticles.map((article) => <div key={article.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2.5 transition hover:border-amber-400/20 hover:bg-white/[0.05]"><div className="h-14 w-14 overflow-hidden rounded-xl bg-white/5">{article.cover_image_url ? <img src={getOptimizedImageUrl(article.cover_image_url, 160, 60)} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = article.cover_image_url || ''; }} alt={article.title} width="160" height="96" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <FileImage className="mx-auto mt-4 h-5 w-5 text-slate-600" />}</div><div className="min-w-0"><p className="truncate text-sm font-bold leading-5 text-white" title={article.title}>{article.title}</p><p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-[11px] text-slate-500"><span className="truncate">{article.category}</span><span>·</span><StatusBadge status={article.status} /><span>·</span><Eye className="h-3 w-3 shrink-0" /><span>{article.views_count.toLocaleString('id-ID')}</span></p></div><div className="flex justify-end gap-0.5"><button onClick={() => openEdit(article)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-amber-300" title="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => void handleDelete(article)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300" title="Hapus"><Trash2 className="h-4 w-4" /></button></div></div>)}</div>
        {!loading && visibleArticles.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada artikel.</p>}
      </section>
      <section className="ios-glass rounded-3xl border border-amber-400/15 p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">{editing ? 'Edit artikel' : 'Artikel baru'}</p><h2 className="mt-1 text-xl font-bold text-white">{editing ? 'Perbarui publikasi' : 'Tulis berita'}</h2></div>{editing && <button onClick={openNew} className="text-slate-500 hover:text-white"><X className="h-5 w-5" /></button>}</div>
        <form onSubmit={submitArticle} className="space-y-4">
          <Input label="Headline" value={form.title} onChange={(value) => { updateForm('title', value); if (!editing) updateForm('slug', slugify(value)); }} required />
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Slug panjang" value={form.slug} onChange={(value) => updateForm('slug', value)} required /><Input label="Shortlink (opsional)" value={form.short_slug ?? ''} onChange={(value) => updateForm('short_slug', value ? shortSlugify(value) : null)} placeholder="contoh: btc-naik" /><CategoryInput value={form.category} onChange={(value) => updateForm('category', value)} /></div>
          <div><label className="mb-1.5 block text-xs font-semibold text-slate-300">Ringkasan</label><textarea value={form.excerpt} onChange={(event) => updateForm('excerpt', event.target.value)} rows={3} className="admin-control" required /></div>
          <RichTextEditor value={form.content} onChange={(value) => updateForm('content', value)} />
          <div className="grid gap-4 sm:grid-cols-2"><Select label="Status" value={form.status} options={statuses} onChange={(value) => updateForm('status', value as ArticleStatus)} /><Input label="Tags (pisahkan koma)" value={form.tags.join(', ')} onChange={(value) => updateForm('tags', value.split(',').map((tag) => tag.trim()).filter(Boolean))} /></div>
          {form.status === 'scheduled' && <Input label="Jadwal tayang" type="datetime-local" value={form.scheduled_at ? form.scheduled_at.slice(0, 16) : ''} onChange={(value) => updateForm('scheduled_at', value ? new Date(value).toISOString() : null)} required />}
          <div><label className="mb-1.5 block text-xs font-semibold text-slate-300">Cover image</label><div className="flex flex-wrap items-center gap-3"><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/20 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/10"><FilePlus2 className="h-4 w-4" /> Upload foto<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleCover(file); }} /></label>{form.cover_image_url && <img src={getOptimizedImageUrl(form.cover_image_url, 160, 60)} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = form.cover_image_url || ''; }} alt="Preview cover" width="160" height="96" loading="lazy" decoding="async" className="h-10 w-16 rounded-lg object-cover" />}</div><p className="mt-1.5 text-[11px] text-slate-500">JPG, PNG, WebP, atau AVIF. Maksimal 5 MB; gambar akan dikompresi ke WebP.</p></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="SEO title" value={form.seo_title ?? ''} onChange={(value) => updateForm('seo_title', value || null)} /><Input label="SEO description" value={form.seo_description ?? ''} onChange={(value) => updateForm('seo_description', value || null)} /></div>
          <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => setShowPreview(true)} className="flex-1 rounded-xl border border-amber-400/20 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400/10">Preview</button><button disabled={loading} className="flex-1 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50">{loading ? 'Menyimpan...' : editing ? 'Simpan perubahan' : 'Simpan artikel'}</button></div>
        </form>
      </section>
    </div>
    {showPreview && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><div className="ios-glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-400/25 p-5 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Preview artikel</p><h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{form.title || 'Tanpa headline'}</h2></div><button onClick={() => setShowPreview(false)} className="text-slate-400 hover:text-white" aria-label="Tutup preview"><X className="h-5 w-5" /></button></div>{form.cover_image_url && <img src={getOptimizedImageUrl(form.cover_image_url, 800, 70)} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = form.cover_image_url || ''; }} alt={form.title || 'Preview cover'} width="800" height="450" loading="lazy" decoding="async" className="mt-6 h-56 w-full rounded-2xl object-cover" />}<p className="mt-6 text-lg text-slate-300">{form.excerpt || 'Belum ada ringkasan.'}</p><div className="rich-article-content mt-6 text-sm leading-7 text-slate-400" dangerouslySetInnerHTML={{ __html: sanitizeRichText(form.content || '<p>Belum ada isi artikel.</p>') }} /></div></div>}
  </AdminShell>;
}

function RichTextEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value;
  }, [value]);

  const saveSelection = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      selectionRef.current = range.cloneRange();
    }
  };

  const updateActiveFormats = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !editor.contains(selection.anchorNode)) return;
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
    });
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    const savedRange = selectionRef.current;
    if (!editor) return;
    editor.focus();
    if (!savedRange || !editor.contains(savedRange.commonAncestorContainer)) return;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange);
  };

  const command = (name: string, commandValue?: string) => {
    restoreSelection();
    if (!document.execCommand(name, false, commandValue)) return;
    saveSelection();
    updateActiveFormats();
    onChange(editorRef.current?.innerHTML || '');
  };

  const addLink = () => {
    restoreSelection();
    const url = window.prompt('Masukkan URL (https://...)');
    if (url && /^https?:\/\//i.test(url)) command('createLink', url);
  };

  return <div><label className="mb-1.5 block text-xs font-semibold text-slate-300">Isi berita</label><div className="overflow-hidden rounded-xl border border-amber-400/15 bg-white/5 focus-within:border-amber-400/50"><div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-white/10 bg-slate-950/95 p-2 backdrop-blur"><ToolbarButton label="Tebal" active={activeFormats.bold} onClick={() => command('bold')}><Bold className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Miring" active={activeFormats.italic} onClick={() => command('italic')}><Italic className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Garis bawah" active={activeFormats.underline} onClick={() => command('underline')}><span className="text-sm font-bold underline">U</span></ToolbarButton><ToolbarButton label="Poin / bullet" active={activeFormats.insertUnorderedList} onClick={() => command('insertUnorderedList')}><List className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Angka / numbering" active={activeFormats.insertOrderedList} onClick={() => command('insertOrderedList')}><ListOrdered className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Tautan" onClick={addLink}><Link className="h-4 w-4" /></ToolbarButton></div><div ref={editorRef} contentEditable onInput={() => { saveSelection(); updateActiveFormats(); onChange(editorRef.current?.innerHTML || ''); }} onMouseUp={() => { saveSelection(); updateActiveFormats(); }} onKeyUp={() => { saveSelection(); updateActiveFormats(); }} onBlur={() => { saveSelection(); updateActiveFormats(); onChange(editorRef.current?.innerHTML || ''); }} data-placeholder="Tulis isi artikel..." className="rich-editor min-h-80 max-h-[60vh] overflow-y-auto p-3 text-sm leading-7 text-white outline-none" role="textbox" aria-multiline="true" /></div><p className="mt-1.5 text-[11px] text-slate-500">Format hasil copy dari Word/Google Docs akan dipertahankan. Toolbar tetap terlihat saat menulis artikel panjang.</p></div>;
}

function ToolbarButton({ label, active = false, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" title={label} aria-label={label} aria-pressed={active} onMouseDown={(event) => event.preventDefault()} onClick={onClick} className={`rounded-lg p-2 transition-colors ${active ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.35)]' : 'text-slate-300 hover:bg-amber-400/15 hover:text-amber-300'}`}>{children}</button>;
}

function AdminShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-[#08090c] px-3 py-5 text-slate-100 sm:px-6 sm:py-8 lg:px-8"><header className="mx-auto mb-8 flex max-w-[1600px] flex-wrap items-center gap-3 border-b border-amber-400/10 pb-5 sm:mb-10"><LayoutDashboard className="h-5 w-5 shrink-0 text-amber-300" /><a href="/" className="font-bold text-white">SeriusCryptoID <span className="font-normal text-slate-500">/ Admin</span></a><span className="ml-auto text-[11px] text-slate-500">Editorial workspace</span></header><main className="mx-auto max-w-[1600px]">{children}</main></div>;
}

function Notice({ title, children, danger = false }: { title: string; children: ReactNode; danger?: boolean }) {
  return <div className={`mb-5 flex gap-2 rounded-xl border p-3 text-sm ${danger ? 'border-rose-400/20 bg-rose-500/10 text-rose-300' : 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'}`}><Check className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>{title}:</strong> {children}</span></div>;
}

function Input({ label, value, onChange, type = 'text', required = false, placeholder }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; placeholder?: string }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-300">{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="admin-control" required={required} placeholder={placeholder} /></label>;
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-300">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="admin-control">{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function CategoryInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-300">Kategori</span><input list="article-categories" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Pilih atau tulis kategori baru" className="admin-control" required /><datalist id="article-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist></label>;
}

function StatusBadge({ status }: { status: ArticleStatus }) {
  return <span className={status === 'published' ? 'text-emerald-400' : status === 'draft' ? 'text-amber-300' : 'text-slate-400'}>{status}</span>;
}
