import { Link } from '@/i18n/routing';
import { getReciters, getRadios, getHadithBooks } from '@/lib/api';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import {
  Mic2,
  Radio as RadioIcon,
  BookOpen,
  PlayCircle,
  Quote,
  ArrowRight,
  Library,
  HeartHandshake,
  Clock
} from 'lucide-react';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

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
  const services = [
    {
      title: t('service1'),
      desc: t('service1Desc'),
      icon: <Mic2 size={32} />,
      href: '/reciters',
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50/40 dark:bg-blue-900/10',
      borderColor: 'hover:border-blue-200 dark:hover:border-blue-800'
    },
    {
      title: t('service2'),
      desc: t('service2Desc'),
      icon: <RadioIcon size={32} />,
      href: '/radio',
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50/40 dark:bg-purple-900/10',
      borderColor: 'hover:border-purple-200 dark:hover:border-purple-800'
    },
    {
      title: t('service3'),
      desc: t('service3Desc'),
      icon: <PlayCircle size={32} />,
      href: '/videos',
      color: 'text-teal-600 dark:text-teal-400',
      bg: 'bg-teal-50/40 dark:bg-teal-900/10',
      borderColor: 'hover:border-teal-200 dark:hover:border-teal-800'
    },
    {
      title: t('service4'),
      desc: t('service4Desc'),
      icon: <HeartHandshake size={32} />,
      href: '/sadaqah',
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50/40 dark:bg-rose-900/10',
      borderColor: 'hover:border-rose-200 dark:hover:border-rose-800'
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950 overflow-hidden">
      {/* 1. Cinematic Hero Section */}
      <section className="relative min-h-svh py-24 overflow-hidden flex items-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-linear-to-b from-emerald-50/60 dark:from-emerald-900/20 to-transparent -z-10"></div>

        <div className="mx-auto max-w-7xl px-6 text-center w-full">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-8 dark:bg-emerald-900/30 dark:border-emerald-800/50 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              {t('platformLabel')}
            </span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-slate-100 mb-8 tracking-tighter leading-[0.9]">
            {t('title')} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">
              {t('divineLight')}
            </span>
          </h1>

          <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            {t('description')}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/mushaf" className="px-10 py-5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-bold shadow-2xl shadow-slate-900/20 hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-all active:scale-95">
              {isRtl ? 'اقرأ المصحف' : 'Read Quran'}
            </Link>
            <Link href="/reciters" className="px-10 py-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm active:scale-95">
              {t('startListening')}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 space-y-40">

        {/* 2. Premium Services Grid */}
        <section className="py-12">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400 mb-3">
              {t('servicesTitle')}
            </h2>
            <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {t('servicesSubtitle')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
            {services.map((service, i) => (
              <Link
                key={i}
                href={service.href as any}
                className={`group relative p-8 md:p-10 ${service.bg} rounded-[40px] border-2 border-transparent ${service.borderColor} transition-all duration-500 hover:bg-white dark:hover:bg-slate-900 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-black/20`}
              >
                <div className={`flex flex-col items-center sm:items-start gap-6 ${isRtl ? 'text-center sm:text-right' : 'text-center sm:text-left'}`}>
                  <div className={`w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center ${service.color} group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    {service.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {service.title}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-sm">
                      {service.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. [NEW] The Digital Mushaf Showcase */}
        <section className="relative bg-emerald-900 dark:bg-emerald-950 rounded-[50px] overflow-hidden p-10 lg:p-20 text-white shadow-2xl">
          {/* Ambient Glows */}
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500 rounded-full blur-[120px] opacity-40 pointer-events-none" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-500 rounded-full blur-[120px] opacity-30 pointer-events-none" />

          <div className={`relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16 ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className={`max-w-xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-800/50 border border-emerald-700/50 text-sm font-black uppercase tracking-[0.2em] text-emerald-300 mb-6 backdrop-blur-md">
                <Library size={16} />
                {isRtl ? 'المصحف والتفسير' : 'Mushaf & Tafsir'}
              </h2>
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-[1.1] tracking-tight">
                {isRtl ? 'تجربة قراءة وتفسير تلامس الروح' : 'A Reading Experience with Tafsir'}
              </h3>
              <p className="text-emerald-100/80 text-lg mb-6 leading-relaxed font-medium">
                {isRtl ? 'خطوط عثمانية أصيلة، ألوان مريحة للعين، وواجهة خالية من المشتتات لتعيش مع آيات الله والتفسير في أي وقت.' : 'Authentic Uthmani fonts, eye-friendly colors, and a distraction-free interface to connect with the words of Allah and the tafsir anytime.'}
              </p>
              <div className="flex flex-wrap gap-2 mb-10">
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-emerald-100">{isRtl ? 'التفسير المدمج' : 'Built-in Tafsir'}</span>
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-emerald-100">{isRtl ? 'قراءة مريحة' : 'Comfort Reading'}</span>
              </div>
              <Link href="/mushaf" className="inline-flex items-center gap-3 px-8 py-4 bg-white text-emerald-900 rounded-2xl font-bold hover:bg-emerald-50 transition-all active:scale-95 shadow-xl shadow-white/10 group">
                <span>{isRtl ? 'تصفح المصحف والتفسير' : 'Open Mushaf & Tafsir'}</span>
                <ArrowRight size={20} className={`transition-transform group-hover:${isRtl ? '-translate-x-1' : 'translate-x-1'} ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            {/* Abstract Aesthetic Visual */}
            <div className="relative w-full lg:w-1/2 aspect-square lg:aspect-video bg-emerald-950/40 rounded-[40px] border border-emerald-800/50 backdrop-blur-md flex items-center justify-center overflow-hidden shadow-2xl">
              <BookOpen size={120} className="text-emerald-500/20 absolute" />
              <div className="absolute text-emerald-400/30 font-arabic text-4xl md:text-5xl leading-loose text-center px-10 select-none drop-shadow-lg">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-emerald-900 to-transparent"></div>
            </div>
          </div>
        </section>

        {/* 4. [NEW] Daily Essentials Showcase */}
        <section>
          <div className={`flex flex-col md:flex-row items-end justify-between gap-8 mb-12 ${isRtl ? 'md:flex-row-reverse' : ''}`}>
            <div className={`max-w-2xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className={`flex items-center gap-3 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-px w-10 bg-rose-500"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-rose-600 dark:text-rose-400">
                  {isRtl ? 'رفيقك اليومي والختمة' : 'Daily Companion & Khatma'}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-4 tracking-tight">
                {isRtl ? 'الأذكار ومواقيت الصلاة والختمة' : 'Daily Azkar, Prayer Times & Khatma'}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-lg leading-relaxed">
                {isRtl ? 'حافظ على أذكارك اليومية وتابع مواقيت الصلاة والختمة بدقة حسب موقعك من خلال واجهة تفاعلية.' : 'Maintain your daily supplications and track accurate prayer times and Khatma progress based on your location.'}
              </p>
              <div className="flex flex-wrap gap-2 mt-6">
                <span className="px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-100 dark:border-rose-800/40">
                  {isRtl ? 'الختمة اليومية' : 'Daily Khatma'}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-700">
                  {isRtl ? 'متابعة التقدم' : 'Progress Tracking'}
                </span>
              </div>
            </div>
            <Link href="/daily" className="shrink-0 group flex items-center gap-3 px-8 py-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-2xl font-bold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all border border-rose-100 dark:border-rose-900/50">
              <span>{isRtl ? 'تصفح الأذكار والختمة' : 'Explore Azkar & Khatma'}</span>
              <ArrowRight size={20} className={`transition-transform group-hover:${isRtl ? '-translate-x-1' : 'translate-x-1'} ${isRtl ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Feature 1: Azkar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[40px] p-10 hover:shadow-xl hover:border-amber-200 dark:hover:border-amber-900/50 transition-all duration-500 group flex flex-col justify-between">
              <div>
                <div className={`flex items-center gap-6 mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <div className="h-16 w-16 bg-amber-50 dark:bg-amber-900/20 text-amber-500 dark:text-amber-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-sm">
                    <HeartHandshake size={32} />
                  </div>
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-1">{isRtl ? 'أذكار تفاعلية' : 'Interactive Azkar'}</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-sm uppercase tracking-widest">{isRtl ? 'عداد ذكي' : 'Smart Counter'}</p>
                  </div>
                </div>
                <p className={`text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {isRtl ? 'واجهة تفاعلية لتتبع قراءتك للأذكار الصباحية والمسائية بكل سهولة وتنبيهك عند الانتهاء.' : 'An interactive interface to track your morning and evening supplications with visual feedback.'}
                </p>
              </div>
              <div className={`w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="text-slate-400 dark:text-slate-500 font-bold text-sm uppercase tracking-widest">{isRtl ? 'المتبقي' : 'Remaining'}</span>
                <span className="h-10 w-24 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl flex items-center justify-center font-black shadow-md text-xs tracking-widest uppercase">{isRtl ? 'الختمة' : 'Khatma'}</span>
              </div>
            </div>

            {/* Feature 2: Prayers */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[40px] p-10 hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-900/50 transition-all duration-500 group flex flex-col justify-between">
              <div>
                <div className={`flex items-center gap-6 mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <div className="h-16 w-16 bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 shadow-sm">
                    <Clock size={32} />
                  </div>
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-1">{isRtl ? 'مواقيت دقيقة' : 'Accurate Timings'}</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-sm uppercase tracking-widest">{isRtl ? 'مبنية على موقعك' : 'Location Based'}</p>
                  </div>
                </div>
                <p className={`text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {isRtl ? 'تحديد تلقائي لموقعك الجغرافي لعرض أوقات الصلاة والتاريخ الهجري بأعلى درجات الدقة.' : 'Automatic geolocation detection to display highly precise prayer times and Hijri dates.'}
                </p>
              </div>
              <div className={`w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="text-slate-900 dark:text-slate-100 font-black">{isRtl ? 'الفجر' : 'Fajr'}</span>
                <span className="text-blue-600 dark:text-blue-400 font-black text-xl tracking-tighter">04:31</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Authentic Hadith Showcase */}
        <section className="relative">
          <div className={`flex items-end justify-between mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <div className={`flex items-center gap-3 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-px w-10 bg-amber-500"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">
                  {isRtl ? 'المصادر الموثوقة' : 'Authentic Sources'}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-2">{isRtl ? 'كتب الحديث الشريف' : 'The Hadith Collections'}</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{isRtl ? 'استكشف آلاف الأحاديث النبوية من المصادر الموثوقة' : 'Explore thousands of Hadiths from trusted sources'}</p>
            </div>
            <Link href="/hadith" className="hidden md:flex items-center gap-2 px-6 py-3 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-xl font-bold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all border border-amber-100 dark:border-amber-900/50">
              <span>{t('viewAll')}</span>
              <ArrowRight size={18} className={isRtl ? 'rotate-180' : ''} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredHadiths.map((book) => {
              const displayName = isRtl ? (HADITH_BOOK_MAPPING[book.bookSlug] || book.bookName) : book.bookName;
              return (
                <Link key={book.id} href={`/hadith/${book.bookSlug}` as any} className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[32px] hover:border-amber-400 dark:hover:border-amber-600/60 hover:shadow-xl transition-all duration-500">
                  <div className="h-12 w-12 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-all shadow-sm">
                    <Quote size={24} />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-2">{displayName}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">{book.hadiths_count} {isRtl ? 'حديث' : 'Hadiths'}</p>
                </Link>
              )
            })}
          </div>
        </section>

        {/* 6. Master Reciters Showcase */}
        <section>
          <div className={`flex items-end justify-between mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <div className={`flex items-center gap-3 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-px w-10 bg-blue-500"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
                  {isRtl ? 'أعذب الأصوات' : 'Beautiful Voices'}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-2">{t('masterReciters')}</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{t('masterRecitersDesc')}</p>
            </div>
            <Link href="/reciters" className="hidden md:block px-6 py-3 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all border border-blue-100 dark:border-blue-900/50">
              {t('viewAll')}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredReciters.map((r) => (
              <Link key={r.id} href={`/reciters/${r.id}` as any} className="group relative bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600/60 transition-all duration-500 hover:shadow-xl">
                <div className="aspect-square rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6 overflow-hidden relative">
                  <span className="text-4xl font-black text-slate-200 dark:text-slate-600 group-hover:text-blue-100 dark:group-hover:text-blue-800 transition-colors">{r.name.charAt(0)}</span>
                  <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-center line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{r.name}</h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center uppercase tracking-widest mt-2">{t('surahCount')}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Glassmorphic Radio Section */}
        <section className="relative rounded-[50px] bg-slate-900 p-12 md:p-20 text-white overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500/20 blur-[150px] -z-0"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className={`max-w-lg ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className={`flex items-center gap-3 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-px w-10 bg-purple-500"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-purple-400">
                  {isRtl ? 'بث متواصل' : 'Continuous Stream'}
                </span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 leading-[1.1]">{t('liveRadio')}</h2>
              <p className="text-slate-400 text-lg font-medium mb-12 leading-relaxed">
                {t('liveRadioDesc')}
              </p>
              <Link href="/radio" className="inline-flex items-center gap-3 px-8 py-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-500 transition-all active:scale-95 shadow-lg shadow-purple-900/50">
                <RadioIcon size={20} />
                <span>{t('startRadio')}</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
              {featuredRadios.map((radio) => (
                <div key={radio.id} className="p-6 bg-white/5 border border-white/10 rounded-[28px] backdrop-blur-md hover:bg-white/10 transition-colors">
                  <div className="h-10 w-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                    <RadioIcon size={18} className="text-purple-400" />
                  </div>
                  <p className="text-sm font-bold truncate text-purple-200">{radio.name}</p>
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

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations('Index');

  return createLocalizedMetadata({
    locale,
    pathname: '',
    title: localeTitle(locale, 'القرآن الكريم - QuranPro', 'QuranPro - Quran Explorer'),
    description: t('description'),
    keywords: ['quran', 'mushaf', 'tafsir', 'hadith', 'reciters', 'radio', 'videos', 'sadaqah', 'khatma'],
  });
}
