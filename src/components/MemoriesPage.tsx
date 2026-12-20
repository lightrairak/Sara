import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { type MemoryItem, getNextGalleryIndex } from '../utils/birthday';

interface MemoriesPageProps {
  memories: MemoryItem[];
  onRestart: () => void;
  onOpenSettings: () => void;
}

export function MemoriesPage({
  memories,
  onRestart,
  onOpenSettings,
}: MemoriesPageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activeIndex >= memories.length) {
      setActiveIndex(Math.max(0, memories.length - 1));
    }
  }, [memories.length, activeIndex]);

  const currentItem = memories[activeIndex] ?? memories[0];
  const hasMultiple = memories.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => getNextGalleryIndex(prev, memories.length, -1));
  };

  const goNext = () => {
    setActiveIndex((prev) => getNextGalleryIndex(prev, memories.length, 1));
  };

  return (
    <section
      aria-labelledby="memories-heading"
      className="animate-page-enter grid items-center gap-8 md:grid-cols-[1.2fr_0.9fr] md:gap-10"
    >
      {/* Left column: Photo / Video gallery frame */}
      <div className="space-y-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#dff2fb] via-[#f4fbff] to-[#ffeaf3]">
          {currentItem && (
            currentItem.kind === 'video' ? (
              <video
                key={currentItem.id}
                src={currentItem.src}
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            ) : failedImageIds[currentItem.id] ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <p className="text-lg font-bold text-[#2f6fad]">
                  {currentItem.caption}
                </p>
                <p className="mt-2 text-sm text-[#5a7b97]">
                  กดปุ่ม &ldquo;ใส่เพลง/รูป/MP4&rdquo; เพื่อเลือกไฟล์รูปหรือวิดีโอใหม่
                </p>
              </div>
            ) : (
              <img
                key={currentItem.id}
                src={currentItem.src}
                alt={currentItem.caption}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImageIds((prev) => ({
                    ...prev,
                    [currentItem.id]: true,
                  }))
                }
                className="h-full w-full object-cover"
              />
            )
          )}

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="ดูรูปก่อนหน้า"
                className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#2f6fad] shadow-md transition-transform hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#2f6fad]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="ดูรูปถัดไป"
                className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#2f6fad] shadow-md transition-transform hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#2f6fad]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Clean caption & thumbnails */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-sm font-semibold text-[#2c4c68]">
            {currentItem?.caption}
          </p>
          {hasMultiple && (
            <p className="text-xs font-semibold text-[#5a7b97] tabular-nums">
              {activeIndex + 1} / {memories.length}
            </p>
          )}
        </div>

        {hasMultiple && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {memories.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`เลือกดูความทรงจำที่ ${idx + 1}: ${item.caption}`}
                aria-pressed={idx === activeIndex}
                className={`h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-2 focus-visible:outline-[#2f6fad] ${
                  idx === activeIndex
                    ? 'border-[#ec649f] opacity-100'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                {item.kind === 'video' ? (
                  <video
                    src={item.src}
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right column: Closing birthday message & actions */}
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <p className="text-xs font-semibold tracking-wide text-[#d94885]">
          Memories
          <span aria-hidden="true" className="mx-2 text-[#8ecde6]">
            ·
          </span>
          04 / 04
        </p>

        <h1
          id="memories-heading"
          className="mt-3 text-3xl leading-snug font-bold text-[#2f6fad] sm:text-4xl"
        >
          ความสุขในวัย 20 ปี
        </h1>

        <p className="mt-4 text-base leading-relaxed font-semibold text-[#c93d79]">
          ขอบคุณที่อยู่ด้วยกันน้า ขอให้มีความสุขมากๆ เลย
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#5a7b97]">
          อยากใส่รูปคู่ วิดีโอ MP4 หรือเพลงโปรดของซาร่าเพิ่ม กดปุ่มเพิ่มไฟล์ได้เลย
        </p>

        <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8ecde6] bg-[#f4fbff] px-6 py-2.5 text-sm font-bold text-[#2f6fad] transition-colors hover:bg-[#e5f5fd] whitespace-nowrap"
          >
            <ImagePlus className="h-4 w-4 shrink-0" />
            <span>เพิ่มรูป / วิดีโอ</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="sky-cta flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-2.5 text-sm font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f6fad] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>ดูใหม่อีกรอบ</span>
          </button>
        </div>
      </div>
    </section>
  );
}
