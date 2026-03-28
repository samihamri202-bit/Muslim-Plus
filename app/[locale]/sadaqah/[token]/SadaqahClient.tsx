"use client";

import { useEffect, useState } from 'react';
import { HeartHandshake, Share2, Check, ChevronLeft, ChevronRight, HandHeart } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface DecodedData {
  n: string;
  g: 'm' | 'f';
}

interface Props {
  token: string;
  locale: string;
  initialData: DecodedData | null;
}

export default function SadaqahClient({ token, locale, initialData }: Props) {
  const isRtl = locale === 'ar';

  const [copied, setCopied] = useState(false);
  const [counts, setCounts] = useState<Record<number, number>>({});

  // استرجاع العدادات عند فتح الصفحة
  useEffect(() => {
    if (!initialData) return;
    try {
      const savedCounts = localStorage.getItem(`quranpro_sadaqah_count_${token}`);
      if (savedCounts) {
        setCounts(JSON.parse(savedCounts));
      }
    } catch (error) {
      console.error("Error reading from local storage", error);
    }
  }, [token, initialData]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link: ", err);
    }
  };

  const handleTap = (index: number) => {
    const newCounts = { ...counts, [index]: (counts[index] || 0) + 1 };
    setCounts(newCounts);
    localStorage.setItem(`quranpro_sadaqah_count_${token}`, JSON.stringify(newCounts));
  };

  if (!initialData) {
    return (
      <div className="min-h-screen flex flex-col gap-4 items-center justify-center text-slate-500 font-bold">
        <p>{isRtl ? 'الرابط غير صالح أو تم تغييره' : 'Invalid or corrupted link'}</p>
        <Link href="/sadaqah" className="px-6 py-2 bg-emerald-600 text-white rounded-xl">
          {isRtl ? 'العودة للصفحة الرئيسية' : 'Go back'}
        </Link>
      </div>
    );
  }

  const isM = initialData.g === 'm';
  const totalRecitations = Object.values(counts).reduce((a, b) => a + b, 0);

  const duaas = [
    `اللهم اغفر لـ (${initialData.n}) وارحم${isM ? 'ه' : 'ها'}، وعاف${isM ? 'ه' : 'ها'} واعف عن${isM ? 'ه' : 'ها'}، وأكرم نزل${isM ? 'ه' : 'ها'}، ووسع مدخل${isM ? 'ه' : 'ها'}، واغسل${isM ? 'ه' : 'ها'} بالماء والثلج والبرد.`,
    `اللهم اجعل قبر${isM ? 'ه' : 'ها'} روضةً من رياض الجنة، واملأه نورًا وضياءً وسرورًا، ولا تجعله حفرةً من حفر النار.`,
    `اللهم إن كان${isM ? '' : 'ت'} محسناً فزد في حسنات${isM ? 'ه' : 'ها'}، وإن كان${isM ? '' : 'ت'} مسيئاً فتجاوز عن سيئات${isM ? 'ه' : 'ها'} وبدلها حسنات.`,
    `اللهم يمّن كتاب${isM ? 'ه' : 'ها'}، ويسّر حساب${isM ? 'ه' : 'ها'}، وثقّل بالحسنات ميزان${isM ? 'ه' : 'ها'}، وثبّت على الصراط أقدام${isM ? 'ه' : 'ها'}.`,
    `اللهم آنس وحدت${isM ? 'ه' : 'ها'}، وارحم غربت${isM ? 'ه' : 'ها'}، واجعل قبر${isM ? 'ه' : 'ها'} خير منزلٍ ينزل${isM ? 'ه' : 'ها'}.`,
    `اللهم اجعل${isM ? 'ه' : 'ها'} من أهل الجنة، واجعل${isM ? 'ه' : 'ها'} في الفردوس الأعلى من غير حساب ولا سابقة عذاب.`,
    `اللهم اجعل القرآن شفيعًا لـ (${initialData.n})، ونورًا في قبر${isM ? 'ه' : 'ها'}، ورفعةً في درجات${isM ? 'ه' : 'ها'}.`,
    `اللهم افسح ل${isM ? 'ه' : 'ها'} في قبر${isM ? 'ه' : 'ها'} مدّ بصر${isM ? 'ه' : 'ها'}، وافتح ل${isM ? 'ه' : 'ها'} بابًا إلى الجنة يأتيه من روحها وطيبها.`,
    `اللهم اجعل${isM ? 'ه' : 'ها'} في ظل عرشك يوم لا ظل إلا ظلك، واجمعنا ب${isM ? 'ه' : 'ها'} في جناتك.`,
    `اللهم ارحم${isM ? 'ه' : 'ها'} رحمةً واسعة، واغفر ل${isM ? 'ه' : 'ها'}، واجعل${isM ? 'ه' : 'ها'} من الضاحكين المستبشرين بالجنة.`,
    `اللهم اجعل أعمال${isM ? 'ه' : 'ها'} الصالحة نورًا ل${isM ? 'ه' : 'ها'} في قبر${isM ? 'ه' : 'ها'}، وسببًا لرفعة درجات${isM ? 'ه' : 'ها'}.`,
    `اللهم لا تحرم${isM ? 'ه' : 'ها'} لذة النظر إلى وجهك الكريم، ولا تحرمنا أجر الدعاء ل${isM ? 'ه' : 'ها'}.`,
    `اللهم اجعل${isM ? 'ه' : 'ها'} في كفالة إبراهيم عليه السلام، وارزق${isM ? 'ه' : 'ها'} نعيمًا دائمًا لا ينقطع.`,
    `اللهم اغفر ل${isM ? 'ه' : 'ها'} ما تقدم من ذنب${isM ? 'ه' : 'ها'} وما تأخر، واجعل آخر عهد${isM ? 'ه' : 'ها'} بالدنيا شهادة أن لا إله إلا الله.`,
    `اللهم اجعل${isM ? 'ه' : 'ها'} ممن تقول لهم: ادخلوا الجنة لا خوف عليكم ولا أنتم تحزنون.`
  ];

  return (
    <main className="min-h-screen bg-[#FDFCF9] dark:bg-slate-950 py-12 px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-12">

        <div className="flex items-center justify-between">
          <Link href="/sadaqah" className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 hover:text-emerald-600 font-bold text-sm transition-all shadow-sm">
            {isRtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <span className="hidden sm:block">{isRtl ? 'إنشاء صفحة جديدة' : 'Create New Page'}</span>
          </Link>

          <button onClick={copyLink} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 active:scale-95">
            {copied ? <Check size={18} /> : <Share2 size={18} />}
            <span>{copied ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'مشاركة الصفحة' : 'Share Page')}</span>
          </button>
        </div>

        <div className="relative bg-slate-900 dark:bg-slate-950 rounded-[40px] p-10 md:p-20 text-center overflow-hidden shadow-2xl border border-slate-800">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-linear-to-b from-amber-500/10 to-transparent pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="h-16 w-16 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center mb-6">
              <HeartHandshake size={32} />
            </div>
            <p className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-4">
              {isRtl ? 'صدقة جارية عن روح' : 'Sadaqah Jariyah for the soul of'}
            </p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-8">
              {initialData.n}
            </h1>

            {totalRecitations > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full font-bold text-sm mb-6">
                <HandHeart size={16} />
                <span>{isRtl ? `دعوت له ${totalRecitations} مرة` : `You prayed for them ${totalRecitations} times`}</span>
              </div>
            )}

            <p className="text-slate-400 font-medium text-lg max-w-xl">
              {isRtl
                ? 'نسألكم الدعاء وقراءة الفاتحة، لعلها تكون نوراً في قبره وشفيعاً له يوم القيامة.'
                : 'Please keep them in your prayers. May Allah grant them the highest rank in Jannah.'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
              {isRtl ? 'أدعية للمتوفي' : 'Prayers'}
            </h2>
            <div className="h-1 w-12 bg-emerald-500 mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {duaas.map((duaa, index) => {
              const count = counts[index] || 0;
              return (
                <div
                  key={index}
                  onClick={() => handleTap(index)}
                  // 🔥 التعديل هنا: إضافة flex flex-col h-full
                  className="relative flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-4xl shadow-sm hover:shadow-xl hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-300 group cursor-pointer overflow-hidden active:scale-[0.98]"
                >
                  <div className="absolute top-0 left-0 w-full h-full bg-emerald-50 dark:bg-emerald-900/10 opacity-0 group-active:opacity-100 transition-opacity duration-100 pointer-events-none"></div>

                  <div className="flex-grow flex items-center justify-center mb-6">
                    <p className="text-2xl md:text-3xl text-slate-800 dark:text-slate-200 leading-[1.8] font-arabic font-bold text-center group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors relative z-10">
                      {duaa}
                    </p>
                  </div>

                  <div className="flex items-center justify-center pt-6 border-t border-slate-100/80 dark:border-slate-800 relative z-10 w-full mt-auto">
                    <div className={`h-10 w-16 rounded-xl flex items-center justify-center font-black text-lg transition-colors ${count > 0 ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </main>
  );
}