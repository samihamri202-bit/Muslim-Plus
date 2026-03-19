import { Link } from '@/i18n/routing';
import { getReciters, getRadios, getHadithBooks } from '@/lib/api';
import { getTranslations } from 'next-intl/server';
import {
  Mic2,
  Radio as RadioIcon,
  BookOpen,
  PlayCircle,
  Quote,
  ArrowRight,
  Library
} from 'lucide-react';

// Mapping for Arabic translations for Hadith Books
const HADITH_BOOK_MAPPING: Record<string, string> = {
  "sahih-bukhari": "صحيح البخاري",
  "sahih-muslim": "صحيح مسلم",
  "al-tirmidhi": "جامع الترمذي",
  "abu-dawood": "سنن أبي داود",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isRtl = locale === 'ar';
  const t = await getTranslations('Index');

  // Fetching all data on the server
  const [reciters, radios, hadithBooks] = await Promise.all([
    getReciters(locale),
    getRadios(locale),
    getHadithBooks()
  ]);

  const featuredReciters = reciters.slice(0, 8);
  const featuredRadios = radios.slice(0, 6);
  const featuredHadiths = hadithBooks.slice(0, 4);

  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950">
      {/* 1. Cinematic Hero Section */}
      <section className="relative pt-24 pb-40 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-linear-to-b from-emerald-50/60 dark:from-emerald-900/20 to-transparent -z-10"></div>

        <div className="mx-auto max-w-7xl px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700">
              {t('platformLabel')}
            </span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-slate-100 mb-8 tracking-tighter leading-[0.9]">
            {t('title')} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">
              {t('divineLight')}
            </span>
          </h1>

          <p className="text-xl text-slate-500 dark:text-slate-300 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            {t('description')}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/reciters" className="px-10 py-5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-bold shadow-2xl shadow-slate-900/20 hover:bg-slate-800 dark:hover:bg-slate-200 transition-all">
              {t('startListening')}
            </Link>
            <Link href="/hadith" className="px-10 py-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              {isRtl ? 'الأحاديث النبوية' : 'Explore Hadith'}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 space-y-40">

        {/* 2. Premium Services Section */}
        <section className="py-24">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-emerald-600 mb-3">
              {t('servicesTitle')}
            </h2>
            <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {t('servicesSubtitle')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {[
              {
                title: t('service1'),
                desc: t('service1Desc'),
                icon: <Mic2 size={32} />,
                href: '/reciters',
                color: 'text-blue-600',
                bg: 'bg-blue-50/40',
                borderColor: 'hover:border-blue-200'
              },
              {
                title: t('service2'),
                desc: t('service2Desc'),
                icon: <RadioIcon size={32} />,
                href: '/radio',
                color: 'text-purple-600',
                bg: 'bg-purple-50/40',
                borderColor: 'hover:border-purple-200'
              },
              {
                title: isRtl ? 'السنة النبوية' : 'Prophetic Sunnah',
                desc: isRtl ? 'تصفح كتب الأحاديث الشريفة من المصادر الموثوقة' : 'Browse authentic Hadith collections',
                icon: <Library size={32} />,
                href: '/hadith',
                color: 'text-amber-600',
                bg: 'bg-amber-50/40',
                borderColor: 'hover:border-amber-200'
              },
              {
                title: isRtl ? 'تلاوات مرئية' : 'Visual Recitations', // Updated Title
                desc: isRtl ? 'مجموعة مختارة من التلاوات المصورة بجودة عالية' : 'A curated collection of cinematic Quranic recitations',
                icon: <PlayCircle size={32} />,
                href: '/videos',
                color: 'text-emerald-600',
                bg: 'bg-emerald-50/40',
                borderColor: 'hover:border-emerald-200'
              },
            ].map((service, i) => (
              <Link
                key={i}
                href={service.href as any}
                className={`group relative p-8 md:p-10 ${service.bg} rounded-[40px] border-2 border-transparent ${service.borderColor} transition-all duration-500 hover:bg-white dark:hover:bg-slate-900 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-black/20`}
              >
                <div className={`flex flex-col sm:flex-row items-center sm:items-start gap-6 ${isRtl ? 'sm:flex-row-reverse text-center sm:text-right' : 'text-center sm:text-left'}`}>
                  {/* Icon Container */}
                  <div className={`flex-shrink-0 w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center ${service.color} group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    {service.icon}
                  </div>

                  <div className="flex-1">
                    <h4 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 group-hover:text-emerald-600 transition-colors">
                      {service.title}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-300 font-medium leading-relaxed max-w-sm mx-auto sm:mx-0">
                      {service.desc}
                    </p>
                  </div>

                  {/* Hidden Arrow that appears on hover */}
                  <div className={`hidden sm:flex self-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform ${isRtl ? 'group-hover:-translate-x-2' : 'group-hover:translate-x-2'}`}>
                    <ArrowRight className={`text-slate-300 ${isRtl ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. New Hadith Showcase Section */}
        <section className="relative">
          <div className={`flex items-end justify-between mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-2">{isRtl ? 'كتب الحديث الشريف' : 'The Authentic Collections'}</h2>
              <p className="text-slate-500 dark:text-slate-300 font-medium">{isRtl ? 'استكشف آلاف الأحاديث النبوية من المصادر الموثوقة' : 'Explore thousands of Hadiths from trusted sources'}</p>
            </div>
            <Link href="/hadith" className="hidden md:flex items-center gap-2 px-6 py-3 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-xl font-bold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all">
              <span>{t('viewAll')}</span>
              <ArrowRight size={18} className={isRtl ? 'rotate-180' : ''} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredHadiths.map((book) => {
              const displayName = isRtl ? (HADITH_BOOK_MAPPING[book.bookSlug] || book.bookName) : book.bookName;
              return (
                <Link key={book.id} href={`/hadith/${book.bookSlug}` as any} className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 p-8 rounded-[32px] hover:border-amber-400 dark:hover:border-amber-600/60 hover:shadow-xl transition-all duration-500">
                  <div className="h-12 w-12 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-all">
                    <Quote size={24} />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-2">{displayName}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">{book.hadiths_count} {isRtl ? 'حديث' : 'Hadiths'}</p>
                </Link>
              )
            })}
          </div>
        </section>

        {/* 4. Master Reciters Showcase */}
        <section>
          <div className={`flex items-end justify-between mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-2">{t('masterReciters')}</h2>
              <p className="text-slate-500 dark:text-slate-300 font-medium">{t('masterRecitersDesc')}</p>
            </div>
            <Link href="/reciters" className="hidden md:block px-6 py-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-xl font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all">
              {t('viewAll')}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredReciters.map((r) => (
              <Link key={r.id} href={`/reciters/${r.id}` as any} className="group relative bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-100 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600/60 transition-all duration-500 hover:shadow-xl">
                <div className="aspect-square rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6 overflow-hidden relative">
                  <span className="text-4xl font-black text-slate-200 dark:text-slate-500 group-hover:text-emerald-100 transition-colors">{r.name.charAt(0)}</span>
                  <div className="absolute inset-0 bg-emerald-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-center line-clamp-1 group-hover:text-emerald-600 transition-colors">{r.name}</h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center uppercase tracking-widest mt-2">{t('surahCount')}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Glassmorphic Radio Section */}
        <section className="relative rounded-[50px] bg-slate-900 p-12 md:p-20 text-white overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/20 blur-[150px] -z-0"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className={`max-w-lg ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="text-4xl md:text-6xl font-black mb-6 leading-[1.1]">{t('liveRadio')}</h2>
              <p className="text-slate-400 dark:text-slate-300 text-lg font-medium mb-12 leading-relaxed">
                {t('liveRadioDesc')}
              </p>
              <Link href="/radio" className="inline-flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all">
                <span>{t('startRadio')}</span>
                <span className={isRtl ? 'rotate-180' : ''}><ArrowRight size={20} /></span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
              {featuredRadios.map((radio) => (
                <div key={radio.id} className="p-6 bg-white/5 border border-white/10 rounded-[28px] backdrop-blur-md hover:bg-white/10 transition-colors">
                  <div className="h-10 w-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">
                    <RadioIcon size={18} className="text-emerald-400" />
                  </div>
                  <p className="text-sm font-bold truncate text-emerald-400">{radio.name}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">{t('liveStream')}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}