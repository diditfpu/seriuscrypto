import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  Check,
  ExternalLink,
  FileEdit,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Megaphone,
  Plus,
  RefreshCw,
  Rss,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { setSEO, resetSEO } from '../lib/seo';
import {
  deleteArticle,
  getAdminArticles,
  saveArticle,
  uploadArticleCover,
} from '../services/adminArticles';
import type { Article, ArticleInput, ArticleStatus } from '../services/articles';
import { getAdminPopup, savePopup } from '../services/adminPopup';
import { triggerRssIngest } from '../services/adminRss';
import type { PopupSettings } from '../services/popup';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ArticleListPanel } from '../components/admin/ArticleListPanel';
import { ArticleEditorForm } from '../components/admin/ArticleEditorForm';
import { PopupCampaignPanel } from '../components/admin/PopupCampaignPanel';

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

type AdminTab = 'list' | 'editor' | 'popup';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminPage() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('list');
  const [articles, setArticles] = useState<Article[]>([]);
  const [editing, setEditing] = useState<Article | null>(null);
  const [form, setForm] = useState<ArticleInput>(emptyArticle);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [loading, setLoading] = useState(false);
  const [ingestingRss, setIngestingRss] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [popup, setPopup] = useState<PopupSettings | null>(null);
  const [popupHeadline, setPopupHeadline] = useState('');
  const [popupImageUrl, setPopupImageUrl] = useState<string | null>(null);
  const [popupTargetUrl, setPopupTargetUrl] = useState('');
  const [popupActive, setPopupActive] = useState(false);

  const reloadArticles = useCallback(async () => {
    setLoading(true);
    try {
      setArticles(await getAdminArticles());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Gagal memuat artikel.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSEO({
      title: 'Admin Newsroom — SeriusCryptoID',
      description: 'Panel editorial dan manajemen berita SeriusCryptoID.',
      robots: 'noindex, nofollow',
    });
    return () => resetSEO();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSessionEmail(data.session?.user.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSessionEmail(currentSession?.user.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sessionEmail) return;
    let active = true;
    getAdminArticles()
      .then((list) => {
        if (active) setArticles(list);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Gagal memuat artikel.');
      });

    getAdminPopup()
      .then((settings) => {
        if (!active) return;
        setPopup(settings);
        setPopupHeadline(settings.headline);
        setPopupImageUrl(settings.image_url);
        setPopupTargetUrl(settings.target_url ?? '');
        setPopupActive(settings.is_active);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Gagal memuat popup.');
      });

    return () => {
      active = false;
    };
  }, [sessionEmail]);

  const visibleArticles = useMemo(
    () =>
      articles.filter((article) => {
        const matchesStatus = statusFilter === 'all' || article.status === statusFilter;
        return (
          matchesStatus &&
          `${article.title} ${article.category}`.toLowerCase().includes(query.toLowerCase())
        );
      }),
    [articles, query, statusFilter],
  );

  const stats = useMemo(
    () => [
      { label: 'Total Artikel', value: articles.length },
      { label: 'Total Pembaca', value: articles.reduce((sum, a) => sum + a.views_count, 0) },
      { label: 'Published', value: articles.filter((a) => a.status === 'published').length },
      { label: 'Draft', value: articles.filter((a) => a.status === 'draft').length },
      { label: 'Scheduled', value: articles.filter((a) => a.status === 'scheduled').length },
    ],
    [articles],
  );

  const updateForm = <K extends keyof ArticleInput>(key: K, value: ArticleInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyArticle);
    setError('');
    setMessage('');
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (article: Article) => {
    setEditing(article);
    setForm({ ...article, tags: article.tags ?? [] });
    setError('');
    setMessage('');
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitArticle = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await saveArticle({ ...form, slug: form.slug || slugify(form.title) }, editing?.id);
      setMessage(editing ? 'Artikel berhasil diperbarui.' : 'Artikel berhasil dibuat.');
      setEditing(null);
      setForm(emptyArticle);
      await reloadArticles();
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
      if (editing?.id === article.id) {
        setEditing(null);
        setForm(emptyArticle);
      }
      setMessage('Artikel berhasil dihapus.');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Gagal menghapus artikel.');
    } finally {
      setLoading(false);
    }
  };

  const handleRssIngest = async () => {
    setIngestingRss(true);
    setError('');
    setMessage('');
    try {
      const result = await triggerRssIngest(3);
      if (result.inserted > 0) {
        const aiNote = result.aiRewritten
          ? ' (ditulis lengkap oleh AI Gemini ke Bahasa Indonesia)'
          : result.aiError
            ? ` (Gemini gagal: ${result.aiError})`
            : result.aiConfigured === false
              ? ' (GEMINI_API_KEY belum terdeteksi di Vercel — pastikan sudah Redeploy)'
              : '';
        setMessage(
          `Berhasil menambahkan ${result.inserted} draft berita valid dari ${result.activeSources} sumber RSS${aiNote}.`,
        );
        setStatusFilter('draft');
        setActiveTab('list');
        await reloadArticles();
      } else {
        setMessage(
          result.message ||
            `Tidak ada berita baru yang unik dari ${result.scanned} item RSS yang dipindai.`,
        );
      }
    } catch (rssError) {
      setError(rssError instanceof Error ? rssError.message : 'Gagal mengambil berita RSS.');
    } finally {
      setIngestingRss(false);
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
    return (
      <AdminShell>
        <Notice title="Supabase belum dikonfigurasi" danger>
          Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada .env.local sebelum menggunakan dashboard admin.
        </Notice>
      </AdminShell>
    );
  }

  if (!sessionEmail) {
    return (
      <AdminShell>
        <AdminLogin
          email={email}
          password={password}
          loading={loading}
          error={error}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onSubmit={login}
        />
      </AdminShell>
    );
  }

  return (
    <AdminShell
      sessionEmail={sessionEmail}
      ingestingRss={ingestingRss}
      onIngestRss={() => void handleRssIngest()}
      onNewArticle={openNew}
      onLogout={() => void supabase?.auth.signOut()}
    >
      <div className="space-y-6">
        {/* Notifications */}
        {message && <Notice title="Berhasil">{message}</Notice>}
        {error && (
          <Notice title="Terjadi masalah" danger>
            {error}
          </Notice>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label} className="editorial-card rounded-2xl p-4">
              <p className="text-[11px] font-medium text-slate-400">{stat.label}</p>
              <p className="mt-1.5 font-mono text-2xl font-extrabold text-white">
                {stat.value.toLocaleString('id-ID')}
              </p>
            </div>
          ))}
        </div>

        {/* Responsive Workspace Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Mobile shows 3 tabs; Desktop groups list+editor under Manajemen Berita */}
            <button
              type="button"
              onClick={() => setActiveTab('list')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === 'list' || (activeTab === 'editor' && false)
                  ? 'bg-amber-400 text-slate-950'
                  : activeTab !== 'popup'
                    ? 'lg:bg-amber-400 lg:text-slate-950 border border-white/10 bg-[#101218] text-slate-300 hover:text-white'
                    : 'border border-white/10 bg-[#101218] text-slate-300 hover:text-white'
              }`}
            >
              <ListFilter className="h-3.5 w-3.5" />
              <span className="lg:hidden">Daftar Berita ({articles.length})</span>
              <span className="hidden lg:inline">Manajemen Berita ({articles.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors lg:hidden ${
                activeTab === 'editor'
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-[#101218] text-slate-300 hover:text-white'
              }`}
            >
              <FileEdit className="h-3.5 w-3.5" />
              <span>{editing ? 'Edit Berita' : 'Tulis Berita'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('popup')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === 'popup'
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-[#101218] text-slate-300 hover:text-white'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              <span>Popup Campaign</span>
            </button>
          </div>
        </div>

        {/* Workspace Content */}
        {activeTab === 'popup' ? (
          <PopupCampaignPanel
            popup={popup}
            headline={popupHeadline}
            imageUrl={popupImageUrl}
            targetUrl={popupTargetUrl}
            isActive={popupActive}
            loading={loading}
            onHeadlineChange={setPopupHeadline}
            onTargetUrlChange={setPopupTargetUrl}
            onActiveChange={setPopupActive}
            onImageUpload={(file) => void handlePopupImage(file)}
            onSubmit={submitPopup}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className={`lg:col-span-5 xl:col-span-4 ${activeTab === 'editor' ? 'hidden lg:block' : 'block'}`}>
              <ArticleListPanel
                articles={visibleArticles}
                editingId={editing?.id ?? null}
                query={query}
                statusFilter={statusFilter}
                loading={loading}
                onQueryChange={setQuery}
                onStatusFilterChange={setStatusFilter}
                onEdit={openEdit}
                onDelete={(article) => void handleDelete(article)}
              />
            </div>

            <div className={`lg:col-span-7 xl:col-span-8 ${activeTab === 'list' ? 'hidden lg:block' : 'block'}`}>
              <ArticleEditorForm
                editing={editing}
                form={form}
                loading={loading}
                showPreview={showPreview}
                onUpdateForm={updateForm}
                onReset={openNew}
                onUploadCover={(file) => void handleCover(file)}
                onTogglePreview={setShowPreview}
                onSubmit={submitArticle}
              />
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

function AdminShell({
  children,
  sessionEmail,
  ingestingRss = false,
  onIngestRss,
  onNewArticle,
  onLogout,
}: {
  children: ReactNode;
  sessionEmail?: string | null;
  ingestingRss?: boolean;
  onIngestRss?: () => void;
  onNewArticle?: () => void;
  onLogout?: () => void;
}) {
  return (
    <div className="min-h-screen text-slate-100">
      <header className="sticky top-0 z-30 border-b border-amber-400/15 bg-[#0a0c12]/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-300">
              <LayoutDashboard className="h-4 w-4" />
            </div>
            <div>
              <a href="/" className="text-sm font-extrabold text-white sm:text-base">
                Serius<span className="text-amber-400">Crypto</span>ID{' '}
                <span className="font-normal text-slate-500">/ Admin</span>
              </a>
              {sessionEmail && (
                <p className="hidden text-[11px] text-slate-400 sm:block">{sessionEmail}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-amber-400/40 hover:text-white"
            >
              <span>Lihat Situs</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {onIngestRss && (
              <button
                type="button"
                onClick={onIngestRss}
                disabled={ingestingRss}
                title="Ambil berita terbaru & valid dari RSS gratis ke Draft"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/20 disabled:opacity-50"
              >
                {ingestingRss ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Rss className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{ingestingRss ? 'Mengambil RSS...' : 'Ambil RSS'}</span>
              </button>
            )}

            {onNewArticle && (
              <button
                type="button"
                onClick={onNewArticle}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:opacity-95"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Artikel Baru</span>
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 hover:border-rose-400/40 hover:text-rose-300 sm:h-9 sm:w-9"
                title="Keluar"
                aria-label="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}

function Notice({
  title,
  children,
  danger = false,
}: {
  title: string;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs sm:text-sm ${
        danger
          ? 'border-rose-400/25 bg-rose-500/10 text-rose-200'
          : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
      }`}
    >
      <Check className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        <strong>{title}:</strong> {children}
      </span>
    </div>
  );
}
