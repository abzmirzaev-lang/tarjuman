'use client'
import { useState } from 'react'
import { Play, Youtube, Clapperboard } from 'lucide-react'

type Lang = 'ru' | 'uz' | 'en'

export type VideoItem = {
  id: string
  title: Record<Lang, string>
  subtitle?: Record<Lang, string>
}

const L = {
  title: { ru: 'Видеообзор университета', uz: 'Universitet videosharhi', en: 'University video tour' },
  desc: {
    ru: 'Посмотрите, как выглядит кампус, аудитории и жизнь студентов изнутри.',
    uz: 'Kampus, auditoriyalar va talabalar hayoti ichkaridan qanday ko‘rinishini tomosha qiling.',
    en: 'See the campus, classrooms and student life from the inside.',
  },
  watch: { ru: 'Смотреть видео', uz: 'Videoni ko‘rish', en: 'Watch video' },
  onYoutube: { ru: 'Открыть на YouTube', uz: 'YouTube’da ochish', en: 'Open on YouTube' },
}

function VideoCard({ v, lang }: { v: VideoItem; lang: Lang }) {
  const [playing, setPlaying] = useState(false)
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
      <div className="relative aspect-video bg-black">
        {playing ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={v.title[lang]}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`${L.watch[lang]}: ${v.title[lang]}`}
            className="group absolute inset-0 w-full h-full"
          >
            <img
              src={thumb}
              alt={v.title[lang]}
              loading="lazy"
              onLoad={(e) => {
                // maxresdefault returns a 120px grey placeholder when missing
                if ((e.currentTarget as HTMLImageElement).naturalWidth < 200) {
                  setThumb(`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`)
                }
              }}
              onError={() => setThumb(`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`)}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex items-center justify-center">
                <span className="absolute w-20 h-20 rounded-full bg-[#C9922A]/40 animate-ping" />
                <span className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C9922A] shadow-xl flex items-center justify-center transition-transform group-hover:scale-110">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white ml-1" />
                </span>
              </span>
            </span>
            <span className="absolute left-4 bottom-3 text-white text-sm font-medium flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 fill-white" /> {L.watch[lang]}
            </span>
          </button>
        )}
      </div>
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <h3 className="font-semibold text-ink leading-snug">{v.title[lang]}</h3>
        {v.subtitle && <p className="text-sm text-gray-500 mt-1">{v.subtitle[lang]}</p>}
        <a
          href={`https://youtu.be/${v.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700"
        >
          <Youtube className="w-4 h-4" /> {L.onYoutube[lang]}
        </a>
      </div>
    </div>
  )
}

export function VideoReviews({ videos, lang }: { videos: VideoItem[]; lang: Lang }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
          <Clapperboard className="w-5 h-5 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-ink">{L.title[lang]}</h2>
      </div>
      <p className="text-gray-500 mb-6">{L.desc[lang]}</p>
      <div className="grid sm:grid-cols-2 gap-5">
        {videos.map((v) => <VideoCard key={v.id} v={v} lang={lang} />)}
      </div>
    </div>
  )
}
