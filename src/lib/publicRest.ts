const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '') || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

export const isPublicApiConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function getHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function restSelect<T>(
  table: string,
  params: Record<string, string>,
  options?: { single?: boolean },
): Promise<T> {
  if (!isPublicApiConfigured) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
  }

  const query = new URLSearchParams(params).toString();
  const headers = getHeaders(
    options?.single ? { Accept: 'application/vnd.pgrst.object+json' } : undefined,
  );

  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
    method: 'GET',
    headers,
  });

  if (options?.single && response.status === 406) {
    return null as T;
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}: ${body || response.statusText}`);
  }

  return (await response.json()) as T;
}

export async function restRpc<T>(fnName: string, body: Record<string, unknown>): Promise<T> {
  if (!isPublicApiConfigured) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`RPC ${fnName} HTTP ${response.status}: ${text || response.statusText}`);
  }

  return (await response.json()) as T;
}
