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
      <div className="min-h-screen flex flex-col gap-4 items-center justify-center text-white font-bold bg-slate-950">
        <p>{isRtl ? 'الرابط غير صالح أو تم تغييره' : 'Invalid or corrupted link'}</p>
        <Link href="/sadaqah" className="px-6 py-2 bg-white/15 backdrop-blur-md border border-white/25 text-white rounded-xl">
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
    <main className="relative min-h-screen w-full overflow-x-hidden py-16 sm:py-20 px-4 sm:px-6 text-white font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* خلفية المصحف الشريف التي رفعتها */}
      <img
        src="/pexels-defrinomaasy-28823663.jpg"
        alt={initialData.n}
        className="fixed inset-0 w-full h-full object-cover z-0"
      />
      {/* تدرج خفيف لإبراز جمال المصحف ووضوح البطاقات الزجاجية الشفافة */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/75 z-0" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-10 sm:space-y-12">

        {/* الشريط العلوي الزجاجي الشفاف */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/sadaqah"
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 rounded-2xl text-white font-bold text-xs sm:text-sm transition-all shadow-lg"
          >
            {isRtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <span>{isRtl ? 'إنشاء صفحة جديدة' : 'Create New Page'}</span>
          </Link>

          <button
            onClick={copyLink}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/35 text-white rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-lg active:scale-95 cursor-pointer"
          >
            {copied ? <Check size={18} className="text-emerald-300" /> : <Share2 size={18} />}
            <span>{copied ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'مشاركة الصفحة' : 'Share Page')}</span>
          </button>
        </div>

        {/* اللوحة التذكارية المقوسة الزجاجية الشفافة للمتوفى */}
        <div className="relative bg-white/10 backdrop-blur-md rounded-t-[110px] sm:rounded-t-[160px] rounded-b-[40px] p-8 sm:p-16 text-center overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.35)] border border-white/25">
          <div className="relative z-10 flex flex-col items-center">
            <div className="h-16 w-16 rounded-full bg-white/15 border border-white/25 text-amber-300 flex items-center justify-center mb-5 shadow-md">
              <HeartHandshake size={32} />
            </div>
            <p className="text-amber-200 font-bold uppercase tracking-widest text-xs sm:text-sm mb-3">
              {isRtl ? 'صدقة جارية عن روح' : 'Sadaqah Jariyah for the soul of'}
            </p>
            <h1 className="text-4xl sm:text-6xl font-black text-white leading-tight mb-6 drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
              {initialData.n}
            </h1>

            {totalRecitations > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur-md border border-white/30 text-white rounded-full font-bold text-xs sm:text-sm mb-5">
                <HandHeart size={16} className="text-amber-300" />
                <span>
                  {isRtl
                    ? `دعوت ${isM ? 'له' : 'لها'} ${totalRecitations} مرة`
                    : `You prayed for them ${totalRecitations} times`}
                </span>
              </div>
            )}

            <p className="text-white/85 font-medium text-sm sm:text-lg max-w-xl leading-relaxed">
              {isRtl
                ? `نسألكم الدعاء وقراءة الفاتحة، لعلها تكون نوراً في قبر${isM ? 'ه' : 'ها'} وشفيعاً ل${isM ? 'ه' : 'ها'} يوم القيامة.`
                : 'Please keep them in your prayers. May Allah grant them the highest rank in Jannah.'}
            </p>
          </div>
        </div>

        {/* بطاقات الأدعية الزجاجية الشفافة */}
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-white drop-shadow">
              {isRtl ? 'أدعية للمتوفي' : 'Prayers'}
            </h2>
            <div className="h-1 w-14 bg-white/60 mx-auto mt-3 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {duaas.map((duaa, index) => {
              const count = counts[index] || 0;
              return (
                <div
                  key={index}
                  onClick={() => handleTap(index)}
                  className="relative flex flex-col h-full bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-8 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.25)] hover:bg-white/20 hover:border-white/45 transition-all duration-300 group cursor-pointer overflow-hidden active:scale-[0.98]"
                >
                  <div className="flex-grow flex items-center justify-center mb-6">
                    <p className="text-xl sm:text-2xl text-white/95 leading-[1.85] font-arabic font-bold text-center drop-shadow">
                      {duaa}
                    </p>
                  </div>

                  <div className="flex items-center justify-center pt-4 border-t border-white/15 relative z-10 w-full mt-auto">
                    <div
                      className={`h-10 px-6 rounded-xl flex items-center justify-center font-black text-lg transition-all border ${
                        count > 0
                          ? 'bg-white/25 border-white/50 text-white shadow-md'
                          : 'bg-black/25 border-white/15 text-white/70'
                      }`}
                    >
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

