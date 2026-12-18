import { restSelect } from '../lib/publicRest';

export type PopupSettings = {
  id: boolean;
  is_active: boolean;
  headline: string;
  image_url: string | null;
  target_url: string | null;
  updated_by: string | null;
  updated_at: string;
};

export async function getActivePopup(): Promise<PopupSettings | null> {
  try {
    return await restSelect<PopupSettings | null>(
      'popup_settings',
      {
        select: '*',
        id: 'eq.true',
        is_active: 'eq.true',
        limit: '1',
      },
      { single: true },
    );
  } catch (error) {
    throw new Error(`Gagal memuat popup: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
