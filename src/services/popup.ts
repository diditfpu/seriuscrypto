import { supabase } from '../lib/supabase';

export type PopupSettings = {
  id: boolean;
  is_active: boolean;
  headline: string;
  image_url: string | null;
  target_url: string | null;
  updated_by: string | null;
  updated_at: string;
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function getActivePopup() {
  const { data, error } = await requireSupabase()
    .from('popup_settings')
    .select('*')
    .eq('id', true)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat popup: ${error.message}`);
  return data as PopupSettings | null;
}

export async function getAdminPopup() {
  const { data, error } = await requireSupabase()
    .from('popup_settings')
    .select('*')
    .eq('id', true)
    .single();

  if (error) throw new Error(`Gagal memuat pengaturan popup: ${error.message}`);
  return data as PopupSettings;
}

export async function savePopup(input: Pick<PopupSettings, 'is_active' | 'headline' | 'image_url' | 'target_url'>) {
  const client = requireSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData.user) throw new Error('Sesi admin tidak ditemukan. Silakan login kembali.');

  const { data, error } = await client
    .from('popup_settings')
    .update({ ...input, updated_by: userData.user.id, updated_at: new Date().toISOString() })
    .eq('id', true)
    .select()
    .single();

  if (error) throw new Error(`Gagal menyimpan popup: ${error.message}`);
  return data as PopupSettings;
}
