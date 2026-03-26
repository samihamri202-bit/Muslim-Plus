"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getVideoTypes, VideoCategory } from '@/lib/api';
import { Play, Search } from 'lucide-react';
import { Link } from '@/i18n/routing';

// Expanded UI Interface
interface UIQuranVideo {
  id: string;
  reciter_name: string;
  video_url: string;
  video_thumb_url: string;
  video_type: number;
}

export default function VideosPage() {
  const { locale } = useParams();

  // Data States
  const [videos, setVideos] = useState<UIQuranVideo[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);

  // UI States
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const isRtl = locale === 'ar';

  useEffect(() => {
    const loadData = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';

        const [videosRes, typesData] = await Promise.all([
          fetch(`https://www.mp3quran.net/api/v3/videos?language=${lang}`),
          getVideoTypes(locale as string)
        ]);

        const videosData = await videosRes.json();
        setCategories(typesData);

        const flattenedList: UIQuranVideo[] = [];
        if (videosData.videos && Array.isArray(videosData.videos)) {
          videosData.videos.forEach((reciterObj: any) => {
            if (reciterObj.videos && Array.isArray(reciterObj.videos)) {
              reciterObj.videos.forEach((vid: any) => {
                flattenedList.push({
                  id: `${reciterObj.id}-${vid.id}`, // Unique ID for routing
                  reciter_name: reciterObj.reciter_name,
                  video_url: vid.video_url,
                  video_thumb_url: vid.video_thumb_url?.replace('http://', 'https://'),
                  video_type: vid.video_type
                });
              });
            }
          });
        }
        setVideos(flattenedList);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [locale]);

  const filteredVideos = videos.filter(v => {
    const matchesSearch = v.reciter_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || v.video_type === activeTab;
    return matchesSearch && matchesTab;
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950">
      {/* 1. Header & Search */}
      <div className="relative z-10 border-b border-slate-200/50 bg-white pt-16 pb-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className={`flex flex-col md:flex-row md:items-end justify-between gap-8 mb-8 ${isRtl ? 'md:flex-row-reverse text-right' : 'text-left'}`}>
            <div className="space-y-2">
              <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-1 w-8 bg-emerald-600 rounded-full"></span>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                  {isRtl ? 'تلاوات مرئية' : 'Visual Recitations'}
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {isRtl ? 'مكتبة الفيديو' : 'Video Gallery'}
              </h1>
            </div>

            <div className="relative w-full md:w-[400px] group">
              <input
                type="text"
                placeholder={isRtl ? "ابحث عن قارئ..." : "Search reciter..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all shadow-inner text-slate-900 dark:text-slate-100 font-medium outline-none ${isRtl ? 'pr-14 pl-6 text-right' : 'pl-14 pr-6'}`}
              />
              <div className={`absolute top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-emerald-500 transition-colors ${isRtl ? 'right-5' : 'left-5'}`}>
                <Search className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* 2. Category Tabs */}
          <div className={`flex items-center gap-3 overflow-x-auto pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
            <button
              onClick={() => setActiveTab('all')}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'all'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-300'
              }`}
            >
              {isRtl ? 'الكل' : 'All Videos'}
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveTab(category.id)}
                className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === category.id
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-300'
                }`}
              >
                {category.video_type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Video Grid */}
      <div className="mx-auto max-w-7xl px-6 mt-12">
        {filteredVideos.length > 0 ? (
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${isRtl ? 'direction-rtl' : ''}`}>
            {filteredVideos.map((video) => {
              const categoryName = categories.find(c => c.id === video.video_type)?.video_type || 'Video';

              return (
                <Link
                  key={video.id}
                  href={`/videos/${video.id}` as any}
                  className="group relative bg-white dark:bg-slate-900 rounded-[24px] overflow-hidden border border-slate-200/60 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600/70 hover:shadow-[0_20px_50px_rgba(16,185,129,0.1)] transition-all duration-500 text-left flex flex-col"
                >
                  <div className="relative aspect-video bg-slate-900 w-full overflow-hidden">
                    <img
                      src={video.video_thumb_url || 'https://images.unsplash.com/photo-1609599006353-e629aaab315a?q=80&w=1000&auto=format&fit=crop'}
                      alt={video.reciter_name}
                      className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500"></div>

                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:scale-100 scale-75">
                      <div className="h-14 w-14 bg-emerald-600/90 backdrop-blur-sm text-white rounded-full flex items-center justify-center shadow-2xl">
                        <span className={`text-2xl ${isRtl ? 'mr-1' : 'ml-1'}`}>
                          <Play />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={`p-5 flex flex-col flex-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors mb-2">
                      {video.reciter_name}
                    </h3>
                    <div className={`mt-auto flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                      <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-widest rounded-md border border-emerald-100/50 dark:border-emerald-700/40">
                        {categoryName}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[40px] border border-dashed border-slate-200 dark:border-slate-700">
            <span className="text-4xl block mb-4">🎬</span>
            <p className="text-slate-500 dark:text-slate-300 font-medium text-lg">
              {isRtl ? 'لم يتم العثور على مقاطع فيديو في هذا القسم.' : 'No videos found in this category.'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}