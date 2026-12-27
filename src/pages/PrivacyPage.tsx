import { useEffect } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { CONTACT_EMAIL, PAGE_SEO, PUBLISHER, SITE_URL } from '../../shared/site';

export function PrivacyPage() {
  const { prices, btcData, isLive } = useMarketData();
  const seo = PAGE_SEO.privacy;

  useEffect(() => {
    setSEO({
      title: seo.title,
      description: seo.description,
      ogType: 'website',
      ogUrl: `${SITE_URL}/privacy`,
      canonical: `${SITE_URL}/privacy`,
    });
    return () => resetSEO();
  }, [seo.description, seo.title]);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">Legal</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{seo.h1}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            Kebijakan ini menjelaskan bagaimana {PUBLISHER.brandName} memperlakukan data pengunjung situs.
          </p>
        </header>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Pengelola</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {PUBLISHER.legalName} mengelola data yang timbul saat Anda menggunakan {SITE_URL}. Pertanyaan privasi
            dapat dikirim ke{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-300 hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Data yang dikumpulkan</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Kami dapat memproses data teknis seperti alamat IP, jenis peramban, halaman yang dikunjungi, dan waktu
            akses untuk menjaga keamanan serta mengukur kinerja situs. Jumlah pembaca artikel dicatat secara agregat.
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Formulir kontak membuka aplikasi email Anda. Isi pesan tidak disimpan di server SeriusCryptoID. Jika Anda
            menghubungi redaksi, korespondensi disimpan sebatas yang diperlukan untuk menindaklanjuti pesan.
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Cookie dan analitik</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Situs dapat memakai cookie atau penyimpanan lokal untuk preferensi tampilan dan sesi admin. Kami
            menggunakan Google Tag Manager atau analitik untuk memahami lalu lintas secara agregat.
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">Hak pembaca</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Anda dapat meminta informasi, koreksi, atau penghapusan data pribadi yang kami kuasai melalui email
            redaksi, sepanjang tidak bertentangan dengan kewajiban hukum atau kepentingan pengarsipan jurnalistik.
          </p>
        </section>
      </article>
    </EditorialLayout>
  );
}
