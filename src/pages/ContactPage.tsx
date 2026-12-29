import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Clock, Copy, Mail, Send, Zap } from 'lucide-react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { useLanguage } from '../i18n/useLanguage';
import type { MessageKey } from '../i18n/messages';

const SITE_URL = 'https://seriuscrypto.id';
const EMAIL_ADDRESS = 'hi@seriuscrypto.id';

const TOPICS: Array<{ id: string; labelKey: MessageKey }> = [
  { id: 'collab', labelKey: 'contact.topic1' },
  { id: 'press', labelKey: 'contact.topic2' },
  { id: 'feedback', labelKey: 'contact.topic3' },
  { id: 'general', labelKey: 'contact.topic4' },
];

export function ContactPage() {
  const { prices, btcData, isLive } = useMarketData();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [topic, setTopic] = useState<string>(TOPICS[0].id);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setSEO({
      title: 'Kontak Redaksi & Kolaborasi | SeriusCryptoID',
      description:
        'Hubungi tim redaksi SeriusCryptoID melalui email resmi hi@seriuscrypto.id untuk press release, kolaborasi media, atau pertanyaan umum.',
      ogType: 'website',
      ogUrl: `${SITE_URL}/contact`,
      canonical: `${SITE_URL}/contact`,
      ldJson: {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Kontak SeriusCryptoID',
        url: `${SITE_URL}/contact`,
        mainEntity: {
          '@type': 'Organization',
          name: 'SeriusCryptoID',
          url: SITE_URL,
          email: EMAIL_ADDRESS,
        },
      },
    });
    return () => resetSEO();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const topicLabel = t(TOPICS.find((item) => item.id === topic)?.labelKey || 'contact.topic1');
    const finalSubject = `[${topicLabel}] ${subject.trim() || t('contact.mailFallbackSubject')}`;
    const bodyLines = [
      t('contact.mailHello'),
      '',
      message.trim(),
      '',
      `---`,
      `${t('contact.mailName')}: ${name.trim()}`,
      `${t('contact.mailTopic')}: ${topicLabel}`,
    ];
    const mailtoUrl = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
      finalSubject,
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    window.location.href = mailtoUrl;
  };

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Masthead */}
        <section className="border-b border-white/[0.08] pb-6">
          <p className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {t('contact.kicker')}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t('contact.title')}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            {t('contact.lead')}
          </p>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Email Form */}
          <section className="editorial-card rounded-2xl p-5 sm:p-7 lg:col-span-7">
            <h2 className="text-lg font-bold text-white">{t('contact.formTitle')}</h2>
            <p className="mt-1 text-xs text-slate-400">
              {t('contact.formLead')}{' '}
              <span className="font-mono text-amber-300">{EMAIL_ADDRESS}</span>.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {t('contact.name')}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('contact.namePlaceholder')}
                    className="admin-control"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-300">{t('contact.topic')}</span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="admin-control"
                  >
                    {TOPICS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {t(item.labelKey)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">{t('contact.subject')}</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t('contact.subjectPlaceholder')}
                  className="admin-control"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">{t('contact.message')}</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder={t('contact.messagePlaceholder')}
                  className="admin-control"
                  required
                />
              </label>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_20px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.01] active:scale-[0.99] sm:w-auto"
              >
                <Send className="h-4 w-4" />
                <span>{t('contact.send')}</span>
              </button>
            </form>
          </section>

          {/* Direct Email & Official Channels */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="editorial-card-gold rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/15 text-amber-300">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    {t('contact.official')}
                  </p>
                  <p className="font-mono text-base font-bold text-white select-all">
                    {EMAIL_ADDRESS}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-black/40 px-3.5 py-2.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/15"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{t('contact.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t('contact.copy')}</span>
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${EMAIL_ADDRESS}?subject=Inquiry%20from%20seriuscrypto.id`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <span>{t('contact.direct')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-3.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>{t('contact.response')}</span>
              </div>
            </div>

            <div className="editorial-card rounded-2xl p-5 sm:p-6">
              <h2 className="text-sm font-bold text-white">{t('contact.channels')}</h2>
              <p className="mt-1 text-xs text-slate-400">
                {t('contact.channelsLead')}
              </p>
              <a
                href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-slate-950"
              >
                <Zap className="h-4 w-4" />
                <span>{t('community.join')}</span>
              </a>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold">
                <a href="https://www.instagram.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-300 hover:border-amber-400/40 hover:text-amber-300">Instagram</a>
                <a href="https://www.tiktok.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-300 hover:border-amber-400/40 hover:text-amber-300">TikTok</a>
                <a href="https://www.threads.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-300 hover:border-amber-400/40 hover:text-amber-300">Threads</a>
                <a href="https://www.facebook.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-300 hover:border-amber-400/40 hover:text-amber-300">Facebook</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </EditorialLayout>
  );
}
