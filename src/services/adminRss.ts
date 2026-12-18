import { supabase } from '../lib/supabase';

export interface RssIngestResult {
  inserted: number;
  scanned: number;
  activeSources: number;
  aiConfigured?: boolean;
  aiRewritten: boolean;
  aiError?: string;
  titles?: string[];
  message?: string;
}

export async function triggerRssIngest(limit = 3): Promise<RssIngestResult> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (sessionError || !accessToken) {
    throw new Error('Sesi admin tidak ditemukan. Silakan login kembali.');
  }

  const response = await fetch(`/api/rss-ingest?limit=${limit}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Gagal mengambil RSS (HTTP ${response.status}).`);
  }

  return payload as RssIngestResult;
}
