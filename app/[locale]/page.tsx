import { Link } from '@/i18n/routing';
import { getReciters, getRadios } from '@/lib/api';
import { getTranslations } from 'next-intl/server';

// NOTE: No "use client" here. This is a Server Component.
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isRtl = locale === 'ar';
  const t = await getTranslations('Index');

  // Fetching data directly on the server for better SEO and speed
  const [reciters, radios] = await Promise.all([
    getReciters(locale),
    getRadios(locale),
  ]);

  const featuredReciters = reciters.slice(0, 8);
  const featuredRadios = radios.slice(0, 6);

  return (
    <main className="min-h-screen bg-[#FDFDFF] pb-32">
      {/* 1. Cinematic Hero Section */}
      <section className="relative pt-24 pb-40 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-emerald-50/60 to-transparent -z-10"></div>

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

          <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 tracking-tighter leading-[0.9]">
            {t('title')} <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
               {t('divineLight')}
            </span>
          </h1>

          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            {t('description')}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/reciters" className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold shadow-2xl shadow-slate-900/20 hover:bg-slate-800 transition-all">
              {t('startListening')}
            </Link>
            <Link href="/videos" className="px-10 py-5 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm">
              {t('visualQuran')}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 space-y-32">

        {/* 2. Premium Services Section */}
        <section>
          <div className="text-center mb-16">
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-emerald-600 mb-3">{t('servicesTitle')}</h2>
            <h3 className="text-3xl md:text-4xl font-black text-slate-900">{t('servicesSubtitle')}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { title: t('service1'), desc: t('service1Desc'), icon: '🎙️', href: '/reciters', bg: 'bg-blue-50/50' },
              { title: t('service2'), desc: t('service2Desc'), icon: '📻', href: '/radio', bg: 'bg-purple-50/50' },
              { title: t('service3'), desc: t('service3Desc'), icon: '📚', href: '/reciters', bg: 'bg-amber-50/50' },
              { title: t('service4'), desc: t('service4Desc'), icon: '🎬', href: '/videos', bg: 'bg-emerald-50/50' },
            ].map((service, i) => (
              <Link key={i} href={service.href as any} className={`group p-10 ${service.bg} rounded-[40px] border border-white hover:border-emerald-200 transition-all duration-500`}>
                <div className={`flex items-start gap-6 ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <span className="text-5xl group-hover:scale-110 transition-transform duration-500">{service.icon}</span>
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <h4 className="text-2xl font-black text-slate-900 mb-3">{service.title}</h4>
                    <p className="text-slate-500 font-medium leading-relaxed">{service.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. Master Reciters Showcase */}
        <section>
          <div className={`flex items-end justify-between mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-2">{t('masterReciters')}</h2>
              <p className="text-slate-500 font-medium">{t('masterRecitersDesc')}</p>
            </div>
            <Link href="/reciters" className="hidden md:block px-6 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-bold hover:bg-emerald-100 transition-all">
              {t('viewAll')}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredReciters.map((r) => (
              <Link key={r.id} href={`/reciters/${r.id}` as any} className="group relative bg-white p-6 rounded-[32px] border border-slate-100 hover:border-emerald-300 transition-all duration-500 hover:shadow-xl">
                <div className="aspect-square rounded-2xl bg-slate-50 flex items-center justify-center mb-6 overflow-hidden relative">
                  <span className="text-4xl font-black text-slate-200 group-hover:text-emerald-100 transition-colors">{r.name.charAt(0)}</span>
                  <div className="absolute inset-0 bg-emerald-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </div>
                <h4 className="font-bold text-slate-900 text-center line-clamp-1 group-hover:text-emerald-600 transition-colors">{r.name}</h4>
                <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest mt-2">{t('surahCount')}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Glassmorphic Radio Section */}
        <section className="relative rounded-[50px] bg-slate-900 p-12 md:p-20 text-white overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/20 blur-[150px] -z-0"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className={`max-w-lg ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="text-4xl md:text-6xl font-black mb-6 leading-[1.1]">{t('liveRadio')}</h2>
              <p className="text-slate-400 text-lg font-medium mb-12 leading-relaxed">
                {t('liveRadioDesc')}
              </p>
              <Link href="/radio" className="inline-flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all">
                <span>{t('startRadio')}</span>
                <span className={isRtl ? 'rotate-180' : ''}>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
              {featuredRadios.map((radio) => (
                <div key={radio.id} className="p-6 bg-white/5 border border-white/10 rounded-[28px] backdrop-blur-md hover:bg-white/10 transition-colors">
                  <div className="h-10 w-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">📻</div>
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