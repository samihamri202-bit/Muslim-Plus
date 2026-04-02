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
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-16 px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-3xl mx-auto space-y-12">

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="h-16 w-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <HeartHandshake size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {isRtl ? 'صدقة جارية ودعاء' : 'Sadaqah & Duaa'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg max-w-xl mx-auto leading-relaxed">
            {isRtl
              ? 'قم بإنشاء صفحة مخصصة للدعاء لمن تحب من المتوفين، وشاركها مع العائلة والأصدقاء ليكون دعاءً مستمراً لهم.'
              : 'Create a dedicated Duaa page for your deceased loved ones, and share it with family and friends.'}
          </p>
        </div>

        {/* Creation Form */}
        <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200/60 dark:border-slate-800 p-8 md:p-12 shadow-2xl shadow-slate-200/50 dark:shadow-black/20">
          <form onSubmit={handleCreate} className="space-y-8">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                {isRtl ? 'اسم المتوفي' : 'Name of the Deceased'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isRtl ? "مثال: جدي محمد، والدي، الخ..." : "e.g., My Grandfather, John..."}
                  className={`w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-2xl py-4 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none ${isRtl ? 'pr-14 pl-6' : 'pl-14 pr-6'}`}
                />
                <User className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${isRtl ? 'right-5' : 'left-5'}`} size={20} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                {isRtl ? 'النوع (لضبط صيغة الدعاء)' : 'Gender (To adjust Arabic grammar)'}
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setGender('m')}
                  className={`py-4 rounded-2xl font-bold transition-all border-2 ${gender === 'm' ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {isRtl ? 'ذكر' : 'Male'}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('f')}
                  className={`py-4 rounded-2xl font-bold transition-all border-2 ${gender === 'f' ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  {isRtl ? 'أنثى' : 'Female'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 disabled:dark:bg-slate-800 disabled:text-slate-500 text-white rounded-2xl font-black text-lg transition-all active:scale-95 shadow-lg shadow-emerald-600/30 disabled:shadow-none flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              {isRtl ? 'إنشاء صفحة الدعاء' : 'Create Duaa Page'}
            </button>
          </form>
        </div>

        {/* Saved Links */}
        {savedLinks.length > 0 && (
          <div className="space-y-6">
            <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {isRtl ? 'الصفحات التي أنشأتها' : 'Your Created Pages'}
              </h3>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
            </div>

            <div className="grid gap-4">
              {savedLinks.map((link) => (
                <div key={link.tokenKey} className="group flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-lg transition-all cursor-pointer" onClick={() => router.push(`/sadaqah/${link.urlParam}`)}>
                  <div className={`flex items-center gap-4 w-full sm:w-auto ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}>
                    <div className="h-12 w-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                      <LinkIcon size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-slate-100 text-lg">{link.name}</h4>
                      <p className="text-xs font-bold text-slate-400 dark:text-slate-500">{link.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button onClick={(e) => copyToClipboard(link.urlParam, e)} className="flex-1 sm:flex-none px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                      <Share2 size={16} />
                      {isRtl ? 'نسخ الرابط' : 'Copy Link'}
                    </button>
                    <button onClick={(e) => removeLink(link.tokenKey, e)} className="px-4 py-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl text-sm font-bold transition-colors">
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