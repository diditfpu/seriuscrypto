import {
  CONTACT_EMAIL,
  EDITORIAL_TEAM,
  PAGE_SEO,
  PUBLISHER,
  SITE_URL,
} from '../../shared/site.js';
import { escapeHtml } from './http.js';
import type { ArticleListItem } from './http.js';
import { homeJsonLd, pageJsonLd, renderArticleCards, renderDocument } from './document.js';

function section(title: string, html: string) {
  return `<section style="margin:0 0 28px;">
    <h2 style="margin:0 0 10px;font-size:1.35rem;color:#fff;">${escapeHtml(title)}</h2>
    ${html}
  </section>`;
}

function paragraphs(items: string[]) {
  return items.map((item) => `<p style="margin:0 0 12px;line-height:1.7;color:#cbd5e1;">${item}</p>`).join('');
}

export function renderHomePage(articles: ArticleListItem[]) {
  const seo = PAGE_SEO.home;
  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/`,
    jsonLd: homeJsonLd(),
    body: `
      <p style="margin:0 0 8px;color:#fbbf24;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Media Insight Crypto &amp; Geopolitik Indonesia</p>
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.15;color:#fff;">${escapeHtml(seo.h1)}</h1>
      <p style="margin:0 0 24px;max-width:42rem;line-height:1.7;color:#cbd5e1;">Kami menyaring kebisingan pasar untuk menyajikan berita aset digital, likuiditas makro ekonomi, dan dinamika geopolitik yang berdampak pada pembaca Indonesia.</p>
      <p style="margin:0 0 28px;"><a href="/news" style="color:#0f172a;background:#fbbf24;padding:10px 14px;border-radius:12px;text-decoration:none;font-weight:700;">Jelajahi Berita</a></p>
      <h2 style="margin:0 0 16px;color:#fff;">Berita Utama &amp; Terbaru</h2>
      ${renderArticleCards(articles)}
    `,
  });
}

export function renderNewsPage(articles: ArticleListItem[]) {
  const seo = PAGE_SEO.news;
  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/news`,
    jsonLd: pageJsonLd('/news', seo.title, seo.description),
    body: `
      <p style="margin:0 0 8px;color:#fbbf24;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Newsroom SeriusCryptoID</p>
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">${escapeHtml(seo.h1)}</h1>
      <p style="margin:0 0 24px;max-width:42rem;line-height:1.7;color:#94a3b8;">Liputan terkurasi seputar aset kripto, kebijakan bank sentral, regulasi, dan dinamika geopolitik global.</p>
      ${renderArticleCards(articles)}
    `,
  });
}

export function renderAboutPage() {
  const seo = PAGE_SEO.about;
  const team = EDITORIAL_TEAM.map(
    (member) => `<li style="margin:0 0 14px;padding:14px;border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
      <p style="margin:0 0 4px;color:#fbbf24;font-size:12px;font-weight:700;text-transform:uppercase;">${escapeHtml(member.role)}</p>
      <p style="margin:0 0 6px;color:#fff;font-weight:700;">${escapeHtml(member.name)}</p>
      <p style="margin:0;color:#94a3b8;line-height:1.6;">${escapeHtml(member.bio)}</p>
    </li>`,
  ).join('');

  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/about`,
    jsonLd: pageJsonLd('/about', seo.title, seo.description),
    body: `
      <h1 id="redaksi" style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">${escapeHtml(seo.h1)}</h1>
      ${paragraphs([
        `<strong style="color:#fbbf24;">${escapeHtml(PUBLISHER.brandName)}</strong> adalah media dan edukasi independen Indonesia yang membahas aset kripto, kebijakan makro ekonomi, dan dinamika geopolitik secara jernih.`,
        'Misi editorial kami adalah menyajikan informasi berbasis data, konteks, dan verifikasi agar pembaca dapat melakukan riset mandiri. Konten bersifat edukatif dan bukan nasihat keuangan.',
      ])}
      ${section(
        'Informasi Penerbit',
        paragraphs([
          `Nama media: ${escapeHtml(PUBLISHER.legalName)}`,
          `Situs resmi: <a href="${SITE_URL}/" style="color:#fbbf24;">${SITE_URL}/</a>`,
          `Email redaksi: <a href="mailto:${CONTACT_EMAIL}" style="color:#fbbf24;">${CONTACT_EMAIL}</a>`,
          `Wilayah liputan: ${escapeHtml(PUBLISHER.areaServed)}`,
          PUBLISHER.foundingNote,
        ]),
      )}
      ${section('Struktur Tim Redaksi', `<ul style="list-style:none;padding:0;margin:0;">${team}</ul>`)}
      ${section(
        'Standar Editorial',
        paragraphs([
          'Setiap naskah mengutamakan akurasi, konteks makro, dan pemisahan yang jelas antara fakta serta opini.',
          `Pedoman lengkap tersedia di <a href="/pedoman-media-siber" style="color:#fbbf24;">Pedoman Media Siber</a>. Kebijakan data pembaca ada di <a href="/privacy" style="color:#fbbf24;">Kebijakan Privasi</a>.`,
        ]),
      )}
    `,
  });
}

export function renderContactPage() {
  const seo = PAGE_SEO.contact;
  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/contact`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: seo.title,
      url: `${SITE_URL}/contact`,
      mainEntity: {
        '@type': 'Organization',
        name: PUBLISHER.brandName,
        url: SITE_URL,
        email: CONTACT_EMAIL,
      },
    },
    body: `
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">${escapeHtml(seo.h1)}</h1>
      ${paragraphs([
        `Punya press release, peluang partnership, koreksi berita, atau masukan untuk tim editorial <strong style="color:#fbbf24;">SeriusCryptoID</strong>? Hubungi kami melalui email resmi.`,
        `Email: <a href="mailto:${CONTACT_EMAIL}" style="color:#fbbf24;">${CONTACT_EMAIL}</a>`,
        'Estimasi respons tim redaksi: 1×24 jam kerja.',
        `Untuk standar koreksi, baca <a href="/pedoman-media-siber" style="color:#fbbf24;">Pedoman Media Siber</a>.`,
      ])}
    `,
  });
}

export function renderPrivacyPage() {
  const seo = PAGE_SEO.privacy;
  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/privacy`,
    jsonLd: pageJsonLd('/privacy', seo.title, seo.description),
    body: `
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">${escapeHtml(seo.h1)}</h1>
      <p style="margin:0 0 20px;color:#94a3b8;">Berlaku untuk pengunjung ${escapeHtml(SITE_URL)}.</p>
      ${section(
        'Pengelola',
        paragraphs([
          `${escapeHtml(PUBLISHER.legalName)} mengelola data yang timbul saat Anda menggunakan situs ini. Pertanyaan privasi dapat dikirim ke <a href="mailto:${CONTACT_EMAIL}" style="color:#fbbf24;">${CONTACT_EMAIL}</a>.`,
        ]),
      )}
      ${section(
        'Data yang dikumpulkan',
        paragraphs([
          'Kami dapat memproses data teknis seperti alamat IP, jenis peramban, halaman yang dikunjungi, dan waktu akses untuk menjaga keamanan serta mengukur kinerja situs.',
          'Jumlah pembaca artikel dicatat secara agregat. Formulir kontak membuka aplikasi email Anda; isi pesan tidak disimpan di server SeriusCryptoID.',
          'Jika Anda menghubungi redaksi, kami menyimpan korespondensi sebatas yang diperlukan untuk menindaklanjuti pesan.',
        ]),
      )}
      ${section(
        'Cookie dan analitik',
        paragraphs([
          'Situs dapat memakai cookie atau penyimpanan lokal untuk preferensi tampilan dan sesi admin.',
          'Kami menggunakan Google Tag Manager / analitik untuk memahami lalu lintas secara agregat. Penyedia pihak ketiga memproses data sesuai kebijakan mereka masing-masing.',
        ]),
      )}
      ${section(
        'Layanan pihak ketiga',
        paragraphs([
          'Konten berita disimpan pada infrastruktur basis data. Data pasar dapat diambil dari penyedia harga publik. Tautan ke media sosial mengarah ke layanan di luar kendali kami.',
        ]),
      )}
      ${section(
        'Hak pembaca',
        paragraphs([
          'Anda dapat meminta informasi, koreksi, atau penghapusan data pribadi yang kami kuasai dengan menghubungi email redaksi, sepanjang tidak bertentangan dengan kewajiban hukum atau kepentingan sah pengarsipan jurnalistik.',
        ]),
      )}
      ${section(
        'Perubahan kebijakan',
        paragraphs([
          'Kebijakan ini dapat diperbarui. Tanggal berlaku mengikuti publikasi terakhir halaman ini. Penggunaan situs setelah pembaruan berarti Anda memahami kebijakan yang berlaku.',
        ]),
      )}
    `,
  });
}

export function renderPedomanPage() {
  const seo = PAGE_SEO.pedoman;
  return renderDocument({
    title: seo.title,
    description: seo.description,
    canonical: `${SITE_URL}/pedoman-media-siber`,
    jsonLd: pageJsonLd('/pedoman-media-siber', seo.title, seo.description),
    body: `
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">${escapeHtml(seo.h1)}</h1>
      ${paragraphs([
        'SeriusCryptoID mengikuti semangat Pedoman Pemberitaan Media Siber Dewan Pers: akurat, berimbang, independen, dan menghormati hak pembaca.',
      ])}
      ${section(
        'Akurasi dan verifikasi',
        paragraphs([
          'Redaksi berupaya memverifikasi fakta penting sebelum publikasi, termasuk angka pasar, pernyataan pejabat, dan kutipan sumber.',
          'Judul tidak boleh menyesatkan isi berita. Opini, analisis, dan iklan dibedakan dari laporan faktual.',
        ]),
      )}
      ${section(
        'Sumber dan independensi',
        paragraphs([
          'Sumber disebut sejauh tidak membahayakan keselamatan narasumber. Konten bersponsor, jika ada, akan ditandai secara jelas.',
          'SeriusCryptoID tidak memberikan rekomendasi beli atau jual aset. Pembaca wajib melakukan riset mandiri.',
        ]),
      )}
      ${section(
        'Koreksi dan pembaruan',
        paragraphs([
          'Kesalahan faktual akan dikoreksi secepatnya. Artikel yang diperbarui menampilkan waktu pembaruan. Koreksi signifikan dijelaskan di dalam naskah atau catatan redaksi.',
          `Permintaan koreksi dapat dikirim ke <a href="mailto:${CONTACT_EMAIL}" style="color:#fbbf24;">${CONTACT_EMAIL}</a> dengan menyertakan URL artikel dan bagian yang perlu ditinjau.`,
        ]),
      )}
      ${section(
        'Hak jawab',
        paragraphs([
          'Pihak yang merasa dirugikan oleh pemberitaan dapat mengajukan hak jawab secara proporsional. Redaksi meninjau setiap permintaan dan, jika berdasar, memuat hak jawab atau klarifikasi.',
        ]),
      )}
      ${section(
        'Perlindungan narasumber dan pembaca',
        paragraphs([
          'Redaksi menghindari ujaran kebencian, doxing, dan konten yang mengeksploitasi anak. Data pribadi pembaca diperlakukan sesuai Kebijakan Privasi.',
        ]),
      )}
      <p style="margin:24px 0 0;"><a href="/about" style="color:#fbbf24;">Lihat profil dan tim redaksi</a> · <a href="/contact" style="color:#fbbf24;">Hubungi redaksi</a></p>
    `,
  });
}

export function renderNotFoundPage() {
  return renderDocument({
    title: 'Halaman tidak ditemukan | SeriusCryptoID',
    description: 'Halaman yang Anda tuju tidak tersedia di SeriusCryptoID.',
    canonical: `${SITE_URL}/`,
    robots: 'noindex, follow',
    body: `
      <h1 style="margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.4rem);color:#fff;">Halaman tidak ditemukan</h1>
      <p style="margin:0 0 20px;line-height:1.7;color:#cbd5e1;">URL ini tidak tersedia. Silakan kembali ke beranda atau newsroom.</p>
      <p><a href="/" style="color:#fbbf24;">Beranda</a> · <a href="/news" style="color:#fbbf24;">Berita</a> · <a href="/contact" style="color:#fbbf24;">Kontak</a></p>
    `,
  });
}

export function renderStaticPage(path: string, articles: ArticleListItem[] = []) {
  switch (path) {
    case '/':
      return renderHomePage(articles);
    case '/news':
      return renderNewsPage(articles);
    case '/about':
      return renderAboutPage();
    case '/contact':
      return renderContactPage();
    case '/privacy':
      return renderPrivacyPage();
    case '/pedoman-media-siber':
      return renderPedomanPage();
    default:
      return null;
  }
}
