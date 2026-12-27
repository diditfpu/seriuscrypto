import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type ApiHandler = (
  request: VercelRequest,
  response: VercelResponse,
) => unknown | Promise<unknown>;

export function withApiHandler(handler: ApiHandler) {
  return async (request: VercelRequest, response: VercelResponse) => {
    try {
      await handler(request, response);
    } catch (error) {
      console.error('Unhandled API error', error);
      if (!response.headersSent) {
        response.status(500).send('A temporary server error occurred.');
      }
    }
  };
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] || character);
}

export function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character] || character);
}

export function escapeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function acceptsMarkdown(request: VercelRequest) {
  const accept = request.headers.accept || '';
  return accept.split(',').some((value) => value.trim().split(';')[0] === 'text/markdown');
}

export function getSupabaseClient(): SupabaseClient | null {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.error('Unable to create Supabase client', error);
    return null;
  }
}

export function setHtmlHeaders(response: VercelResponse, cacheControl = 'public, s-maxage=300, stale-while-revalidate=3600') {
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', cacheControl);
  response.setHeader('Vary', 'Accept');
}

export function setXmlHeaders(response: VercelResponse, contentType: string) {
  response.setHeader('Content-Type', contentType);
  response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
}

export type ArticleListItem = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  published_at: string | null;
  updated_at: string | null;
  cover_image_url: string | null;
};

export type ArticleRecord = ArticleListItem & {
  content: string;
  tags: string[] | null;
  seo_title: string | null;
  seo_description: string | null;
};
