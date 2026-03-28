"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { HeartHandshake, Share2, Check, ChevronLeft, ChevronRight, HandHeart } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface DecodedData {
  n: string;
  g: 'm' | 'f';
}

export default function SadaqahSharedPage() {
  const { locale, token } = useParams();
  const isRtl = locale === 'ar';

  const [data, setData] = useState<DecodedData | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  // 🔥 حالة العدادات (كل دعاء له عداد خاص)
  const [counts, setCounts] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!token) return;

    try {
      let base64 = (token as string).replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }

      const decodedString = decodeURIComponent(atob(base64));
      const parsed = JSON.parse(decodedString);

      if (parsed.n && parsed.g) {
        setData(parsed);

        // تحميل العدادات المحفوظة محلياً لهذا الرابط تحديداً
        const savedCounts = localStorage.getItem(`quranpro_sadaqah_count_${token}`);
        if (savedCounts) {
          setCounts(JSON.parse(savedCounts));
        }
      } else {
        setError(true);
      }
    } catch (e) {
      console.error("Decode Error:", e);
      setError(true);
    }
  }, [token]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 🔥 دالة لزيادة العداد عند الضغط
  const handleTap = (index: number) => {
    const newCounts = { ...counts, [index]: (counts[index] || 0) + 1 };
    setCounts(newCounts);
    localStorage.setItem(`quranpro_sadaqah_count_${token}`, JSON.stringify(newCounts));
  };

  if (error) {
    return <div className="min-h-screen flex flex-col gap-4 items-center justify-center text-slate-500 font-bold">
      <p>{isRtl ? 'الرابط غير صالح أو تم تغييره' : 'Invalid or corrupted link'}</p>
      <Link href="/sadaqah" className="px-6 py-2 bg-emerald-600 text-white rounded-xl">
        {isRtl ? 'العودة للصفحة الرئيسية' : 'Go back'}
      </Link>
    </div>;
  }

  if (!data) return null;

  const isM = data.g === 'm';
  // حساب إجمالي الدعوات التي قام بها هذا المستخدم
  const totalRecitations = Object.values(counts).reduce((a, b) => a + b, 0);

  const duaas = [
    `اللهم اغفر لـ (${data.n}) وارحم${isM ? 'ه' : 'ها'}، وعاف${isM ? 'ه' : 'ها'} واعف عن${isM ? 'ه' : 'ها'}، وأكرم نزل${isM ? 'ه' : 'ها'}، ووسع مدخل${isM ? 'ه' : 'ها'}، واغسل${isM ? 'ه' : 'ها'} بالماء والثلج والبرد.`,

    `اللهم اجعل قبر${isM ? 'ه' : 'ها'} روضةً من رياض الجنة، واملأه نورًا وضياءً وسرورًا، ولا تجعله حفرةً من حفر النار.`,

    `اللهم إن كان${isM ? '' : 'ت'} محسناً فزد في حسنات${isM ? 'ه' : 'ها'}، وإن كان${isM ? '' : 'ت'} مسيئاً فتجاوز عن سيئات${isM ? 'ه' : 'ها'} وبدلها حسنات.`,

    `اللهم يمّن كتاب${isM ? 'ه' : 'ها'}، ويسّر حساب${isM ? 'ه' : 'ها'}، وثقّل بالحسنات ميزان${isM ? 'ه' : 'ها'}، وثبّت على الصراط أقدام${isM ? 'ه' : 'ها'}.`,

    `اللهم آنس وحدت${isM ? 'ه' : 'ها'}، وارحم غربت${isM ? 'ه' : 'ها'}، واجعل قبر${isM ? 'ه' : 'ها'} خير منزلٍ ينزل${isM ? '' : ''}ه.`,

    `اللهم اجعل${isM ? 'ه' : 'ها'} من أهل الجنة، واجعل${isM ? 'ه' : 'ها'} في الفردوس الأعلى من غير حساب ولا سابقة عذاب.`,

    `اللهم اجعل القرآن شفيعًا لـ ${data.n}، ونورًا في قبر${isM ? 'ه' : 'ها'}، ورفعةً في درجات${isM ? 'ه' : 'ها'}.`,

    `اللهم افسح له في قبر${isM ? 'ه' : 'ها'} مدّ بصر${isM ? 'ه' : 'ها'}، وافتح له بابًا إلى الجنة يأتيه من روحها وطيبها.`,

    `اللهم اجعل${isM ? 'ه' : 'ها'} في ظل عرشك يوم لا ظل إلا ظلك، واجمعنا به في جناتك.`,

    `اللهم ارحم${isM ? 'ه' : 'ها'} رحمةً واسعة، واغفر له${isM ? '' : ''}، واجعل${isM ? 'ه' : 'ها'} من الضاحكين المستبشرين بالجنة.`,

    `اللهم اجعل أعمال${isM ? 'ه' : 'ها'} الصالحة نورًا له${isM ? '' : ''} في قبر${isM ? 'ه' : 'ها'}، وسببًا لرفعة درجات${isM ? 'ه' : 'ها'}.`,

    `اللهم لا تحرم${isM ? 'ه' : 'ها'} لذة النظر إلى وجهك الكريم، ولا تحرمنا أجر الدعاء له.`,

    `اللهم اجعل${isM ? 'ه' : 'ها'} في كفالة إبراهيم عليه السلام، وارزق${isM ? 'ه' : 'ها'} نعيمًا دائمًا لا ينقطع.`,

    `اللهم اغفر له${isM ? '' : ''} ما تقدم من ذنبه وما تأخر، واجعل آخر عهده بالدنيا شهادة أن لا إله إلا الله.`,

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
              {data.n}
            </h1>

            {/* 🔥 إجمالي الدعوات (شخصي) */}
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
              {isRtl ? 'أدعية للمتوفي (اضغط للحساب)' : 'Prayers (Tap to count)'}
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
                  className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[32px] shadow-sm hover:shadow-xl hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-300 group cursor-pointer overflow-hidden active:scale-[0.98]"
                >
                  {/* تأثير خلفية عند الضغط/الزيادة */}
                  <div className="absolute top-0 left-0 w-full h-full bg-emerald-50 dark:bg-emerald-900/10 opacity-0 group-active:opacity-100 transition-opacity duration-100 pointer-events-none"></div>

                  <p className="text-2xl md:text-3xl text-slate-800 dark:text-slate-200 leading-[1.8] font-arabic font-bold text-center group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors relative z-10 mb-6">
                    {duaa}
                  </p>

                  {/* 🔥 العداد الفردي للدعاء */}
                  <div className="flex items-center justify-center pt-6 border-t border-slate-100/80 dark:border-slate-800 relative z-10">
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