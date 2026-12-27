"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { HeartHandshake, Link as LinkIcon, Share2, Plus, User } from 'lucide-react';
import {
  buildReadableSadaqahParam,
  decodeLegacySadaqahToken,
  encodeLegacySadaqahToken,
  parseSadaqahParam,
} from '@/lib/sadaqahUrl';

interface SavedSadaqah {
  urlParam: string;
  tokenKey: string;
  name: string;
  date: string;
}

export default function SadaqahCreatePage() {
  const { locale } = useParams();
  const router = useRouter();
  const isRtl = locale === 'ar';

  const [name, setName] = useState("");
  const [gender, setGender] = useState<'m' | 'f'>('m');
  const [savedLinks, setSavedLinks] = useState<SavedSadaqah[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('quranpro_sadaqah_links');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Array<{
          token?: string;
          urlParam?: string;
          tokenKey?: string;
          name?: string;
          date?: string;
        }>;

        const normalized = parsed
          .map((item) => {
            const oldToken = item.token?.trim();
            const currentParam = item.urlParam?.trim() || oldToken || '';
            if (!currentParam) return null;

            const parsedParam = parseSadaqahParam(currentParam);
            const legacyData = oldToken ? decodeLegacySadaqahToken(oldToken) : null;

            return {
              urlParam: item.urlParam || (parsedParam.data ? buildReadableSadaqahParam(parsedParam.data) : currentParam),
              tokenKey: item.tokenKey || parsedParam.tokenKey || oldToken || currentParam,
              name: item.name || parsedParam.data?.n || legacyData?.n || currentParam,
              date: item.date || new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US'),
            } as SavedSadaqah;
          })
          .filter((item): item is SavedSadaqah => Boolean(item));

        const timeoutId = window.setTimeout(() => {
          setSavedLinks(normalized);
        }, 0);

        return () => window.clearTimeout(timeoutId);
      } catch {}
    }
  }, [locale]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = { n: name.trim(), g: gender };
    const urlParam = buildReadableSadaqahParam(payload);
    const tokenKey = encodeLegacySadaqahToken(payload);

    const newEntry: SavedSadaqah = {
      urlParam,
      tokenKey,
      name: name.trim(),
      date: new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
    };

    const updatedLinks = [newEntry, ...savedLinks.filter((l) => l.tokenKey !== tokenKey)];
    localStorage.setItem('quranpro_sadaqah_links', JSON.stringify(updatedLinks));
    setSavedLinks(updatedLinks);

    router.push(`/sadaqah/${urlParam}`);
  };

  const removeLink = (tokenKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedLinks = savedLinks.filter((l) => l.tokenKey !== tokenKey);
    localStorage.setItem('quranpro_sadaqah_links', JSON.stringify(updatedLinks));
    setSavedLinks(updatedLinks);
  };

  const copyToClipboard = (urlParam: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const lang = locale === 'ar' ? 'ar' : 'en';
    navigator.clipboard.writeText(`${window.location.origin}/${lang}/sadaqah/${urlParam}`);
    alert(isRtl ? 'تم النسخ!' : 'Copied!');
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden py-20 px-4 sm:px-6 text-white font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* خلفية المصحف الشريف التي رفعتها */}
      <img
        src="/pexels-defrinomaasy-28823663.jpg"
        alt={isRtl ? "صدقة جارية" : "Sadaqah Jariyah"}
        className="fixed inset-0 w-full h-full object-cover z-0"
      />
      {/* تدرج خفيف لإبراز جمال المصحف ووضوح النصوص الزجاجية */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75 z-0" />

      <div className="relative z-10 max-w-3xl mx-auto space-y-10">

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="h-16 w-16 bg-white/15 backdrop-blur-md border border-white/25 text-amber-300 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <HeartHandshake size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white/95 tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            {isRtl ? 'صدقة جارية ودعاء' : 'Sadaqah & Duaa'}
          </h1>
          <p className="text-white/85 font-medium text-base sm:text-lg max-w-xl mx-auto leading-relaxed drop-shadow">
            {isRtl
              ? 'قم بإنشاء صفحة مخصصة للدعاء لمن تحب من المتوفين، وشاركها مع العائلة والأصدقاء ليكون دعاءً مستمراً لهم.'
              : 'Create a dedicated Duaa page for your deceased loved ones, and share it with family and friends.'}
          </p>
        </div>

        {/* Creation Form (بطاقة زجاجية شفافة عصرية) */}
        <div className="bg-white/10 backdrop-blur-md rounded-[36px] border border-white/25 p-6 sm:p-10 shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
          <form onSubmit={handleCreate} className="space-y-6 sm:space-y-8">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-white/90">
                {isRtl ? 'اسم المتوفي' : 'Name of the Deceased'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isRtl ? "مثال: جدي محمد، والدي، الخ..." : "e.g., My Grandfather, John..."}
                  className={`w-full bg-black/30 backdrop-blur-md border border-white/25 text-white placeholder:text-white/50 rounded-2xl py-4 focus:ring-2 focus:ring-white/40 focus:border-white/60 transition-all outline-none ${isRtl ? 'pr-14 pl-6' : 'pl-14 pr-6'}`}
                />
                <User className={`absolute top-1/2 -translate-y-1/2 text-white/60 ${isRtl ? 'right-5' : 'left-5'}`} size={20} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-bold text-white/90">
                {isRtl ? 'النوع (لضبط صيغة الدعاء)' : 'Gender (To adjust Arabic grammar)'}
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setGender('m')}
                  className={`py-4 rounded-2xl font-bold transition-all border backdrop-blur-sm cursor-pointer ${
                    gender === 'm'
                      ? 'bg-white/25 border-white/70 text-white shadow-lg scale-[1.02]'
                      : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/15'
                  }`}
                >
                  {isRtl ? 'ذكر' : 'Male'}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('f')}
                  className={`py-4 rounded-2xl font-bold transition-all border backdrop-blur-sm cursor-pointer ${
                    gender === 'f'
                      ? 'bg-white/25 border-white/70 text-white shadow-lg scale-[1.02]'
                      : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/15'
                  }`}
                >
                  {isRtl ? 'أنثى' : 'Female'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full py-4 sm:py-5 bg-white/90 hover:bg-white disabled:bg-white/10 disabled:text-white/40 text-black rounded-2xl font-black text-base sm:text-lg transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={20} />
              {isRtl ? 'إنشاء صفحة الدعاء' : 'Create Duaa Page'}
            </button>
          </form>
        </div>

        {/* Saved Links (الصفحات المحفوظة بأسلوب زجاجي شفاف) */}
        {savedLinks.length > 0 && (
          <div className="space-y-5">
            <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <div className="h-px flex-1 bg-white/20"></div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest text-white/80">
                {isRtl ? 'الصفحات التي أنشأتها' : 'Your Created Pages'}
              </h3>
              <div className="h-px flex-1 bg-white/20"></div>
            </div>

            <div className="grid gap-4">
              {savedLinks.map((link) => (
                <div
                  key={link.tokenKey}
                  className="group flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/20 hover:bg-white/20 hover:border-white/40 transition-all cursor-pointer shadow-lg"
                  onClick={() => router.push(`/sadaqah/${link.urlParam}`)}
                >
                  <div className={`flex items-center gap-4 w-full sm:w-auto ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
                    <div className="h-12 w-12 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-amber-300">
                      <LinkIcon size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{link.name}</h4>
                      <p className="text-xs font-bold text-white/70">{link.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={(e) => copyToClipboard(link.urlParam, e)}
                      className="flex-1 sm:flex-none px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/20 text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Share2 size={16} />
                      {isRtl ? 'نسخ الرابط' : 'Copy Link'}
                    </button>
                    <button
                      onClick={(e) => removeLink(link.tokenKey, e)}
                      className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 rounded-xl text-sm font-bold transition-colors cursor-pointer"
                    >
                      {isRtl ? 'حذف' : 'Remove'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
