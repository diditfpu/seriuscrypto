import { supabase } from '../lib/supabase';

export type ArticleStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export type Article = {
  id: string;
  title: string;
  slug: string;
  short_slug: string | null;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category: string;
  tags: string[];
  status: ArticleStatus;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  views_count: number;
  author_id: string;
  created_at: string;
  updated_at: string;
};

export type ArticleSummary = Omit<Article, 'content'>;
export type ArticleInput = Omit<Article, 'id' | 'author_id' | 'created_at' | 'updated_at' | 'views_count'>;

const articleListFields = 'id, title, slug, short_slug, excerpt, cover_image_url, category, tags, status, seo_title, seo_description, published_at, scheduled_at, views_count, author_id, created_at, updated_at';
const articleDetailFields = `${articleListFields}, content`;
const maxCoverSize = 5 * 1024 * 1024;
const allowedCoverTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

async function optimizeCover(file: File) {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error('File cover tidak dapat dibaca sebagai gambar.');
  const maxDimension = 2400;
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
  image.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
  if (!blob) throw new Error('Cover gagal dikompresi.');
  return new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' });
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  const { data, error } = await requireSupabase()
    .from('articles')
    .select(articleListFields)
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) throw new Error(`Gagal memuat berita: ${error.message}`);
  return data as ArticleSummary[];
}

export async function getPublishedArticleBySlug(slug: string) {
  const { data, error } = await requireSupabase()
    .from('articles')
    .select(articleDetailFields)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat artikel: ${error.message}`);
  return data as Article | null;
}

export async function getPublishedArticleByShortSlug(shortSlug: string) {
  const { data, error } = await requireSupabase()
    .from('articles')
    .select(articleDetailFields)
    .eq('short_slug', shortSlug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat artikel: ${error.message}`);
  return data as Article | null;
}

export async function getAdminArticles() {
  const { data, error } = await requireSupabase()
    .from('articles')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) throw new Error(`Gagal memuat artikel admin: ${error.message}`);
  return data as Article[];
}

export async function incrementArticleView(id: string) {
  const { data, error } = await requireSupabase().rpc('increment_article_view', {
    article_id: id,
  });
  if (error) throw new Error(`Gagal mencatat pembaca: ${error.message}`);
  return Number(data ?? 0);
}

export async function saveArticle(input: ArticleInput, id?: string) {
  const client = requireSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData.user) throw new Error('Sesi admin tidak ditemukan. Silakan login kembali.');

  const payload = {
    ...input,
    published_at: input.status === 'published' ? input.published_at || new Date().toISOString() : input.published_at,
    author_id: userData.user.id,
  };
  const query = id
    ? client.from('articles').update(payload).eq('id', id).select().single()
    : client.from('articles').insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw new Error(`Gagal menyimpan artikel: ${error.message}`);
  return data as Article;
}

export async function deleteArticle(id: string) {
  const { error } = await requireSupabase().from('articles').delete().eq('id', id);
  if (error) throw new Error(`Gagal menghapus artikel: ${error.message}`);
}

export async function uploadArticleCover(file: File) {
  const client = requireSupabase();
  if (!allowedCoverTypes.has(file.type)) {
    throw new Error('Format cover tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.');
  }
  if (file.size > maxCoverSize) {
    throw new Error('Ukuran cover maksimal 5 MB.');
  }

  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error('File cover tidak dapat dibaca sebagai gambar.');
  const isValidDimension = image.width > 0 && image.height > 0 && image.width <= 10000 && image.height <= 10000;
  image.close();
  if (!isValidDimension) {
    throw new Error('Dimensi cover tidak valid atau melebihi 10.000 piksel.');
  }

  const optimizedFile = await optimizeCover(file);
  const path = `${crypto.randomUUID()}.webp`;
  const { error } = await client.storage.from('article-covers').upload(path, optimizedFile, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw new Error(`Gagal mengunggah cover: ${error.message}`);
  const { data } = client.storage.from('article-covers').getPublicUrl(path);
  return data.publicUrl;
}
