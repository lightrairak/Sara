import { type FormEvent, useEffect, useRef, useState } from 'react';
import { LockOpen, Sparkles } from 'lucide-react';
import {
  checkPasscodeMatch,
  getPasscodeErrorMessage,
  normalizePasscode,
} from '../utils/birthday';
import { GiftBox } from './GiftBox';

interface GiftPageProps {
  expectedPasscode: string;
  passcodeHint: string;
  isUnlocked: boolean;
  onUnlock: () => void;
  onProceedToLetter: () => void;
}

export function GiftPage({
  expectedPasscode,
  passcodeHint,
  isUnlocked,
  onUnlock,
  onProceedToLetter,
}: GiftPageProps) {
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [openingNow, setOpeningNow] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isUnlocked || openingNow) {
      onProceedToLetter();
      return;
    }

    const result = checkPasscodeMatch(inputValue, expectedPasscode);
    if (!result.ok) {
      setErrorMsg(getPasscodeErrorMessage(result.reason));
      setShakeTick((tick) => tick + 1);
      inputRef.current?.focus();
      return;
    }

    setErrorMsg(null);
    setOpeningNow(true);
    onUnlock();

    transitionTimerRef.current = window.setTimeout(() => {
      setOpeningNow(false);
      onProceedToLetter();
    }, 900);
  };

  const showOpenState = isUnlocked || openingNow;

  return (
    <section
      aria-labelledby="gift-heading"
      className="animate-page-enter grid items-center gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-12"
    >
      {/* Left column: Animated gift box */}
      <div className="flex flex-col items-center justify-center rounded-3xl bg-gradient-to-b from-[#edf8ff] to-[#fff5fa] px-6 py-10">
        <GiftBox
          key={shakeTick}
          isOpen={showOpenState}
          isShaking={Boolean(errorMsg) && !showOpenState}
        />
        <p className="mt-3 text-center text-xs text-[#5a7b97]">
          {openingNow
            ? 'เปิดกล่องสำเร็จแล้ว! กำลังพาไปอ่านจดหมาย...'
            : isUnlocked
              ? 'เปิดกล่องของขวัญเรียบร้อยแล้ว'
              : 'กล่องของขวัญลับสำหรับซาร่าคนเดียว'}
        </p>
      </div>

      {/* Right column: Passcode unlock form */}
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <p className="text-xs font-semibold tracking-wide text-[#d94885]">
          Secret Gift
          <span aria-hidden="true" className="mx-2 text-[#8ecde6]">
            ·
          </span>
          02 / 04
        </p>

        <h1
          id="gift-heading"
          className="mt-3 text-3xl leading-snug font-bold text-[#2f6fad] sm:text-4xl"
        >
          มีของขวัญมาฝากซาร่าด้วย!
        </h1>

        <p className="mt-3 text-base leading-relaxed text-[#476783]">
          ใส่รหัสผ่านเพื่อเปิดกล่องของขวัญน้า
        </p>
        <p className="mt-1 text-sm text-[#5a7b97]">
          (คำใบ้: {passcodeHint})
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex w-full max-w-sm flex-col gap-3"
          noValidate
        >
          <label htmlFor="gift-passcode-input" className="sr-only">
            รหัสผ่าน 8 หลักเพื่อเปิดกล่องของขวัญ
          </label>
          <input
            ref={inputRef}
            id="gift-passcode-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            disabled={openingNow}
            value={inputValue}
            onChange={(e) => {
              setInputValue(normalizePasscode(e.target.value));
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="กรอกรหัส 8 หลัก"
            aria-invalid={Boolean(errorMsg)}
            aria-describedby={errorMsg ? 'gift-passcode-error' : undefined}
            className={`min-h-[52px] w-full rounded-2xl border-2 bg-white px-5 text-center text-xl font-bold tracking-[0.22em] text-[#2f6fad] tabular-nums transition-colors placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-[#8fa8be] focus:outline-none ${
              errorMsg
                ? 'border-[#d94885] bg-[#fff7fa]'
                : 'border-[#8ecde6] focus:border-[#3d84cf]'
            }`}
          />

          {errorMsg && (
            <p
              id="gift-passcode-error"
              role="alert"
              className="text-center text-sm font-semibold text-[#c93d79] md:text-left"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="sky-cta mt-2 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-3 text-base font-bold text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f6fad] whitespace-nowrap"
          >
            {showOpenState ? (
              <>
                <Sparkles className="h-5 w-5 shrink-0" />
                <span>เปิดอ่านจดหมาย</span>
              </>
            ) : (
              <>
                <LockOpen className="h-5 w-5 shrink-0" />
                <span>เปิดกล่องของขวัญ</span>
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
