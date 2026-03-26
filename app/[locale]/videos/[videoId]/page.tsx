"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { useAudio } from '@/context/AudioContext';
import { getVideoTypes, VideoCategory } from '@/lib/api';
import { Link } from '@/i18n/routing';
import { ChevronLeft, ChevronRight, Loader2, Video as VideoIcon } from 'lucide-react';

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

interface SingleVideo {
  id: string;
  reciter_name: string;
  video_url: string;
  video_type: number;
}

export default function SingleVideoPage() {
  const { locale, videoId } = useParams();
  const { pauseTrack, isPlaying } = useAudio();

  const [video, setVideo] = useState<SingleVideo | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [hasWindow, setHasWindow] = useState(false);

  const isRtl = locale === 'ar';

  useEffect(() => {
    setHasWindow(true);

    // Automatically pause global audio when entering a video page
    if (isPlaying) {
      pauseTrack();
    }

    const fetchSpecificVideo = async () => {
      try {
        const lang = locale === 'en' ? 'eng' : 'ar';
        const [videosRes, typesData] = await Promise.all([
          fetch(`https://www.mp3quran.net/api/v3/videos?language=${lang}`),
          getVideoTypes(locale as string)
        ]);

        const videosData = await videosRes.json();
        let foundVideo: SingleVideo | null = null;

        // Traverse the API structure to find the exact video by our custom ID
        if (videosData.videos) {
          for (const reciterObj of videosData.videos) {
            if (reciterObj.videos) {
              for (const vid of reciterObj.videos) {
                const constructedId = `${reciterObj.id}-${vid.id}`;
                if (constructedId === videoId) {
                  foundVideo = {
                    id: constructedId,
                    reciter_name: reciterObj.reciter_name,
                    video_url: vid.video_url,
                    video_type: vid.video_type
                  };
                  break;
                }
              }
            }
            if (foundVideo) break;
          }
        }

        setVideo(foundVideo);

        // Find the category name
        if (foundVideo) {
          const typeMatch = typesData.find((t: VideoCategory) => t.id === foundVideo?.video_type);
          if (typeMatch) setCategoryName(typeMatch.video_type);
        }

      } catch (err) {
        console.error("Error fetching single video:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpecificVideo();
  }, [locale, videoId, isPlaying, pauseTrack]);

  if (loading || !hasWindow) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 space-y-6">
        <p className="text-xl font-bold text-slate-500 dark:text-slate-400">
          {isRtl ? 'لم يتم العثور على الفيديو' : 'Video not found'}
        </p>
        <Link href="/videos" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold">
          {isRtl ? 'العودة للمكتبة' : 'Back to Gallery'}
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-5xl mx-auto space-y-8">

        {/* 1. Back Navigation */}
        <div className="flex items-center">
          <Link
            href="/videos"
            className="group flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/60 font-bold text-sm transition-all shadow-sm hover:shadow-md active:scale-95"
          >
            {isRtl ? <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" /> : <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" />}
            <span>{isRtl ? 'العودة لمكتبة الفيديو' : 'Back to Video Gallery'}</span>
          </Link>
        </div>

        {/* 2. Video Player Container */}
        <div className="bg-black rounded-[32px] sm:rounded-[40px] overflow-hidden shadow-2xl ring-1 ring-slate-200 dark:ring-slate-800">
          <div className="aspect-video w-full">
            <ReactPlayer
              src={video.video_url}
              playing={true}
              controls={true}
              width="100%"
              height="100%"
              onPlay={() => pauseTrack()} // Ensure audio stops if they hit play
              config={{
                file: { attributes: { controlsList: 'nodownload' } }
              } as any}
            />
          </div>
        </div>

        {/* 3. Video Metadata */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                <VideoIcon size={20} />
              </span>
              <span className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-black uppercase tracking-widest rounded-lg border border-slate-200 dark:border-slate-700">
                {categoryName || 'Video'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
              {video.reciter_name}
            </h1>
          </div>
        </div>

      </div>
    </main>
  );
}