import { supabase } from '../lib/supabase';

type IndexingAction = 'URL_UPDATED' | 'URL_DELETED';

export async function requestIndexing(slug: string, type: IndexingAction = 'URL_UPDATED') {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    throw new Error('Sesi admin tidak ditemukan. Silakan login kembali.');
  }

  const response = await fetch('/api/indexing', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: `https://seriuscrypto.id/news/${encodeURIComponent(slug)}`,
      type,
    }),
  });

  const result = await response.json().catch(() => null) as { error?: string } | null;
  if (!response.ok) {
    throw new Error(result?.error || 'Gagal mengirim permintaan indexing Google.');
  }
}
