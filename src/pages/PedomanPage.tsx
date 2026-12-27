import { useEffect } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { CONTACT_EMAIL, PAGE_SEO, SITE_URL } from '../../shared/site';

export function PedomanPage() {
  const { prices, btcData, isLive } = useMarketData();
  const seo = PAGE_SEO.pedoman;

  useEffect(() => {
    setSEO({
      title: seo.title,
      description: seo.description,
      ogType: 'website',
      ogUrl: `${SITE_URL}/pedoman-media-siber`,
      canonical: `${SITE_URL}/pedoman-media-siber`,
    });
    return () => resetSEO();
  }, [seo.description, seo.title]);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">Standar Redaksi</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{seo.h1}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            SeriusCryptoID mengikuti semangat Pedoman Pemberitaan Media Siber: akurat, berimbang, independen, dan
            menghormati hak pembaca.
          </p>
        </header>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Akurasi dan verifikasi</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Redaksi berupaya memverifikasi fakta penting sebelum publikasi, termasuk angka pasar, pernyataan pejabat,
            dan kutipan sumber. Judul tidak boleh menyesatkan isi berita. Opini dan analisis dibedakan dari laporan
            faktual.
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Independensi</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Konten bersponsor, jika ada, akan ditandai secara jelas. SeriusCryptoID tidak memberikan rekomendasi beli
            atau jual aset. Pembaca wajib melakukan riset mandiri.
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Koreksi, pembaruan, dan hak jawab</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Kesalahan faktual akan dikoreksi secepatnya. Artikel yang diperbarui menampilkan waktu pembaruan.
            Permintaan koreksi atau hak jawab dapat dikirim ke{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-300 hover:underline">
              {CONTACT_EMAIL}
            </a>{' '}
            dengan menyertakan URL artikel dan bagian yang perlu ditinjau.
          </p>
        </section>

        <p className="text-sm text-slate-400">
          <a href="/about" className="text-amber-300 hover:underline">
            Profil dan tim redaksi
          </a>
          {' · '}
          <a href="/privacy" className="text-amber-300 hover:underline">
            Kebijakan Privasi
          </a>
          {' · '}
          <a href="/contact" className="text-amber-300 hover:underline">
            Kontak
          </a>
        </p>
      </article>
    </EditorialLayout>
  );
}
