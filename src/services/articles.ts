import { restRpc, restSelect } from '../lib/publicRest';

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

const articleListFields =
  'id,title,slug,short_slug,excerpt,cover_image_url,category,tags,status,seo_title,seo_description,published_at,scheduled_at,views_count,author_id,created_at,updated_at';
const articleDetailFields = `${articleListFields},content`;

export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  try {
    return await restSelect<ArticleSummary[]>('articles', {
      select: articleListFields,
      status: 'eq.published',
      order: 'published_at.desc',
    });
  } catch (error) {
    throw new Error(`Gagal memuat berita: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  try {
    return await restSelect<Article | null>(
      'articles',
      {
        select: articleDetailFields,
        slug: `eq.${slug}`,
        status: 'eq.published',
        limit: '1',
      },
      { single: true },
    );
  } catch (error) {
    throw new Error(`Gagal memuat artikel: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getPublishedArticleByShortSlug(shortSlug: string): Promise<Article | null> {
  try {
    return await restSelect<Article | null>(
      'articles',
      {
        select: articleDetailFields,
        short_slug: `eq.${shortSlug}`,
        status: 'eq.published',
        limit: '1',
      },
      { single: true },
    );
  } catch (error) {
    throw new Error(`Gagal memuat artikel: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function incrementArticleView(id: string): Promise<number> {
  try {
    const data = await restRpc<number>('increment_article_view', { article_id: id });
    return Number(data ?? 0);
  } catch (error) {
    throw new Error(`Gagal mencatat pembaca: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
