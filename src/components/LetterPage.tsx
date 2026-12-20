import { ArrowRight } from 'lucide-react';
import type { LetterContent } from '../utils/birthday';

interface LetterPageProps {
  letter: LetterContent;
  onNext: () => void;
}

export function LetterPage({ letter, onNext }: LetterPageProps) {
  return (
    <section
      aria-labelledby="letter-heading"
      className="animate-page-enter mx-auto max-w-2xl"
    >
      <div className="mb-5 text-center">
        <p className="text-xs font-semibold tracking-wide text-[#d94885]">
          Letter for Sara
          <span aria-hidden="true" className="mx-2 text-[#8ecde6]">
            ·
          </span>
          03 / 04
        </p>
      </div>

      {/* Stationery letter card */}
      <article className="letter-paper rounded-3xl border-2 border-dashed border-[#8ecde6] px-6 py-8 sm:px-10 sm:py-10">
        <h1
          id="letter-heading"
          className="border-b-2 border-dotted border-[#f6b1cf] pb-4 text-center text-2xl font-bold text-[#c93d79] sm:text-3xl"
        >
          {letter.title}
        </h1>

        <div className="mt-6 space-y-5 text-base leading-8 text-[#2c4c68] sm:text-[1.08rem]">
          {letter.paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        <p className="mt-8 text-right text-lg font-bold text-[#2f6fad]">
          {letter.signature}
        </p>
      </article>

      <div className="mt-7 flex justify-center">
        <button
          type="button"
          onClick={onNext}
          className="sky-cta flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full px-10 py-3 text-base font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f6fad] whitespace-nowrap"
        >
          <span>ต่อไป</span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>
    </section>
  );
}
