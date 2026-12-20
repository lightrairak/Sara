import { Gift, RotateCcw, Wind } from 'lucide-react';
import { BirthdayCake } from './BirthdayCake';

interface CakePageProps {
  candlesBlown: boolean;
  onBlowCandles: () => void;
  onRelightCandles: () => void;
  onNext: () => void;
}

export function CakePage({
  candlesBlown,
  onBlowCandles,
  onRelightCandles,
  onNext,
}: CakePageProps) {
  return (
    <section
      aria-labelledby="cake-heading"
      className="animate-page-enter grid items-center gap-8 md:grid-cols-[1.05fr_1fr] md:gap-12"
    >
      {/* Left column: Interactive SVG birthday cake */}
      <div className="flex flex-col items-center justify-center rounded-3xl bg-gradient-to-b from-[#edf8ff] to-[#fff5fa] p-6 sm:p-8">
        <BirthdayCake candlesBlown={candlesBlown} onBlow={onBlowCandles} />
        <p className="mt-2 text-center text-xs text-[#5a7b97]">
          {candlesBlown
            ? 'เทียนดับเรียบร้อยแล้ว คำอธิษฐานส่งขึ้นฟ้าแล้วน้า'
            : 'แตะที่เค้กหรือกดปุ่มเพื่อเป่าเทียนได้เลย'}
        </p>
      </div>

      {/* Right column: Greeting, wish message & primary action */}
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <p className="text-xs font-semibold tracking-wide text-[#d94885]">
          Happy 20th Birthday
          <span aria-hidden="true" className="mx-2 text-[#8ecde6]">
            ·
          </span>
          01 / 04
        </p>

        <h1
          id="cake-heading"
          className="mt-3 text-[1.75rem] leading-snug font-bold text-[#2f6fad] sm:text-[2.05rem] lg:text-[2.2rem]"
        >
          สุขสันต์วันเกิดนะซาร่า!
        </h1>

        <p className="mt-3 max-w-md text-base leading-relaxed text-[#476783]">
          อธิษฐานในใจแล้วกดเป่าเค้กได้เลยน้า ขอให้วัย 20 ปีนี้เต็มไปด้วยรอยยิ้มและเรื่องดีๆ ทุกวันเลย
        </p>

        {candlesBlown && (
          <div
            role="status"
            className="animate-page-enter mt-5 w-full rounded-2xl bg-[#fff3f8] px-5 py-4 text-base font-bold text-[#c93d79]"
          >
            สุขสันต์เกิดน้าซาร่าโตขึ้นแล้วน้า
          </div>
        )}

        <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          {!candlesBlown ? (
            <button
              type="button"
              onClick={onBlowCandles}
              className="sky-cta flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-3 text-base font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f6fad] whitespace-nowrap"
            >
              <Wind className="h-5 w-5 shrink-0" />
              <span>กดเป่าเค้ก &amp; ขอพร</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onNext}
                className="blush-cta flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-3 text-base font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d94885] whitespace-nowrap"
              >
                <Gift className="h-5 w-5 shrink-0" />
                <span>ไปรับของขวัญกันเลย!</span>
              </button>
              <button
                type="button"
                onClick={onRelightCandles}
                className="flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-[#476783] transition-colors hover:bg-[#eef7fc] hover:text-[#2f6fad] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>จุดเทียนใหม่</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
