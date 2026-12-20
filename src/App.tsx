import { useEffect, useRef, useState } from 'react';
import { Settings2, Volume2, VolumeX } from 'lucide-react';
import { CakePage } from './components/CakePage';
import { GiftPage } from './components/GiftPage';
import { LetterPage } from './components/LetterPage';
import { MemoriesPage } from './components/MemoriesPage';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SkyBackdrop } from './components/SkyBackdrop';
import {
  type BirthdayPage,
  type BirthdaySettings,
  CHAPTERS,
  DEFAULT_MEMORIES,
  DEFAULT_SETTINGS,
  type MemoryItem,
  STORAGE_KEY,
  parseAutostartPage,
  parseSettingsFromStorage,
} from './utils/birthday';
import {
  type AudioEventTarget,
  type AudioRepeatMode,
  type AudioTarget,
  type AudioTrackConfig,
  clampRepeatCount,
  getActiveTrackForPage,
  getEventTrackForMoment,
  isEventAudioTarget,
  shouldReplayOnEnded,
} from './utils/audio';
import { launchConfettiBurst, playSparkleChime } from './utils/celebration';

export default function App() {
  const [settings, setSettings] = useState<BirthdaySettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      return parseSettingsFromStorage(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [page, setPage] = useState<BirthdayPage>(() => {
    if (typeof window === 'undefined') return 1;
    return parseAutostartPage(window.location.search) ?? 1;
  });

  const [candlesBlown, setCandlesBlown] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const startPage = parseAutostartPage(window.location.search);
    return startPage !== null && startPage >= 2;
  });

  const [giftUnlocked, setGiftUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const startPage = parseAutostartPage(window.location.search);
    return startPage !== null && startPage >= 3;
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [uploadedMemories, setUploadedMemories] = useState<MemoryItem[]>([]);

  const [tracks, setTracks] = useState<AudioTrackConfig[]>([]);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [playsCompleted, setPlaysCompleted] = useState(0);

  const [activeEventTrackId, setActiveEventTrackId] = useState<string | null>(
    null,
  );
  const [isEventPlaying, setIsEventPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const eventAudioRef = useRef<HTMLAudioElement | null>(null);
  const playsCompletedRef = useRef(0);
  const eventPlaysCompletedRef = useRef(0);
  const tracksRef = useRef<AudioTrackConfig[]>([]);
  tracksRef.current = tracks;
  const activeTrackIdRef = useRef<string | null>(null);
  activeTrackIdRef.current = activeTrackId;
  const activeEventTrackIdRef = useRef<string | null>(null);
  activeEventTrackIdRef.current = activeEventTrackId;
  const pageRef = useRef<BirthdayPage>(page);
  pageRef.current = page;

  const memories =
    uploadedMemories.length > 0 ? uploadedMemories : DEFAULT_MEMORIES;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [settings]);

  // Clean up object URLs on unmount to prevent memory leaks.
  useEffect(() => {
    return () => {
      for (const track of tracksRef.current) {
        URL.revokeObjectURL(track.url);
      }
    };
  }, []);

  const currentPageTrack = getActiveTrackForPage(tracks, page);
  const activeTrack =
    tracks.find((track) => track.id === activeTrackId) ?? null;

  const startTrackPlayback = (track: AudioTrackConfig) => {
    const el = audioRef.current;
    if (!el) return;
    playsCompletedRef.current = 0;
    setPlaysCompleted(0);
    setActiveTrackId(track.id);
    if (el.src !== track.url) {
      el.src = track.url;
    } else {
      el.currentTime = 0;
    }
    el.play()
      .then(() => setIsAudioPlaying(true))
      .catch(() => setIsAudioPlaying(false));
  };

  const startEventTrackPlayback = (track: AudioTrackConfig) => {
    const el = eventAudioRef.current;
    if (!el) return;
    eventPlaysCompletedRef.current = 0;
    setActiveEventTrackId(track.id);
    if (el.src !== track.url) {
      el.src = track.url;
    } else {
      el.currentTime = 0;
    }
    el.play()
      .then(() => setIsEventPlaying(true))
      .catch(() => setIsEventPlaying(false));
  };

  const stopEventAudio = () => {
    const el = eventAudioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    eventPlaysCompletedRef.current = 0;
    setIsEventPlaying(false);
  };

  const triggerEventMomentAudio = (moment: AudioEventTarget): boolean => {
    const eventTrack = getEventTrackForMoment(tracksRef.current, moment);
    if (!eventTrack) {
      return false;
    }
    startEventTrackPlayback(eventTrack);
    return true;
  };

  // Switch audio smoothly when navigating between pages or editing track assignments.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (!currentPageTrack) {
      if (activeTrackIdRef.current !== null && !el.paused) {
        el.pause();
        setIsAudioPlaying(false);
      }
      setActiveTrackId(null);
      return;
    }

    if (currentPageTrack.id === activeTrackIdRef.current) {
      return;
    }

    startTrackPlayback(currentPageTrack);
    // Only re-evaluate when the resolved track for the active page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPageTrack?.id, page]);

  const handleAddTrack = (
    file: File,
    target: AudioTarget,
    repeatMode: AudioRepeatMode,
    repeatCount: number,
  ) => {
    const nextTrack: AudioTrackConfig = {
      id: `track-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      target,
      repeatMode,
      repeatCount: clampRepeatCount(repeatCount),
    };
    setTracks((prev) => [...prev, nextTrack]);

    if (!isEventAudioTarget(target) && (target === 'all' || target === pageRef.current)) {
      startTrackPlayback(nextTrack);
    }
  };

  const handleUpdateTrack = (
    id: string,
    patch: Partial<Pick<AudioTrackConfig, 'target' | 'repeatMode' | 'repeatCount'>>,
  ) => {
    setTracks((prev) =>
      prev.map((track) => {
        if (track.id !== id) return track;
        return {
          ...track,
          ...patch,
          repeatCount:
            patch.repeatCount !== undefined
              ? clampRepeatCount(patch.repeatCount)
              : track.repeatCount,
        };
      }),
    );
    if (id === activeTrackIdRef.current) {
      playsCompletedRef.current = 0;
      setPlaysCompleted(0);
    }
    if (id === activeEventTrackIdRef.current) {
      eventPlaysCompletedRef.current = 0;
    }
  };

  const handleRemoveTrack = (id: string) => {
    const target = tracksRef.current.find((t) => t.id === id);
    if (target) {
      URL.revokeObjectURL(target.url);
    }
    if (id === activeTrackIdRef.current) {
      const el = audioRef.current;
      if (el) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
      setActiveTrackId(null);
      setIsAudioPlaying(false);
      playsCompletedRef.current = 0;
      setPlaysCompleted(0);
    }
    if (id === activeEventTrackIdRef.current) {
      const el = eventAudioRef.current;
      if (el) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
      setActiveEventTrackId(null);
      setIsEventPlaying(false);
      eventPlaysCompletedRef.current = 0;
    }
    setTracks((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePreviewTrack = (id: string) => {
    const track = tracksRef.current.find((t) => t.id === id);
    if (!track) return;

    if (isEventAudioTarget(track.target)) {
      const el = eventAudioRef.current;
      if (!el) return;
      if (activeEventTrackIdRef.current === id && !el.paused) {
        el.pause();
        setIsEventPlaying(false);
        return;
      }
      startEventTrackPlayback(track);
      return;
    }

    const el = audioRef.current;
    if (!el) return;

    if (activeTrackIdRef.current === id && !el.paused) {
      el.pause();
      setIsAudioPlaying(false);
      return;
    }

    if (
      activeTrackIdRef.current === id &&
      el.paused &&
      track.repeatMode === 'count' &&
      playsCompletedRef.current >= track.repeatCount
    ) {
      startTrackPlayback(track);
      return;
    }

    if (activeTrackIdRef.current !== id) {
      startTrackPlayback(track);
      return;
    }

    el.play()
      .then(() => setIsAudioPlaying(true))
      .catch(() => setIsAudioPlaying(false));
  };

  const handleToggleHeaderAudio = () => {
    if (isEventPlaying) {
      stopEventAudio();
      if (isAudioPlaying) {
        audioRef.current?.pause();
        setIsAudioPlaying(false);
      }
      return;
    }
    const target = currentPageTrack ?? activeTrack;
    if (target) {
      handlePreviewTrack(target.id);
    } else if (activeEventTrackId) {
      handlePreviewTrack(activeEventTrackId);
    }
  };

  const handleAudioEnded = () => {
    const el = audioRef.current;
    const current = tracksRef.current.find(
      (t) => t.id === activeTrackIdRef.current,
    );
    if (!el || !current) {
      setIsAudioPlaying(false);
      return;
    }

    const nextCompleted = playsCompletedRef.current + 1;
    playsCompletedRef.current = nextCompleted;
    setPlaysCompleted(nextCompleted);

    if (
      shouldReplayOnEnded(
        current.repeatMode,
        current.repeatCount,
        nextCompleted,
      )
    ) {
      el.currentTime = 0;
      el.play()
        .then(() => setIsAudioPlaying(true))
        .catch(() => setIsAudioPlaying(false));
    } else {
      setIsAudioPlaying(false);
    }
  };

  const handleEventAudioEnded = () => {
    const el = eventAudioRef.current;
    const current = tracksRef.current.find(
      (t) => t.id === activeEventTrackIdRef.current,
    );
    if (!el || !current) {
      setIsEventPlaying(false);
      return;
    }

    const nextCompleted = eventPlaysCompletedRef.current + 1;
    eventPlaysCompletedRef.current = nextCompleted;

    if (
      shouldReplayOnEnded(
        current.repeatMode,
        current.repeatCount,
        nextCompleted,
      )
    ) {
      el.currentTime = 0;
      el.play()
        .then(() => setIsEventPlaying(true))
        .catch(() => setIsEventPlaying(false));
    } else {
      setIsEventPlaying(false);
    }
  };

  const handleAddMemories = (items: MemoryItem[]) => {
    setUploadedMemories((prev) => [...items, ...prev]);
  };

  const handleRemoveMemory = (id: string) => {
    setUploadedMemories((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && !target.isDefault) {
        URL.revokeObjectURL(target.src);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleBlowCandles = () => {
    setCandlesBlown(true);
    launchConfettiBurst(0.48);
    if (!triggerEventMomentAudio('after_blow')) {
      playSparkleChime('blow');
    }
  };

  const handleRelightCandles = () => {
    setCandlesBlown(false);
  };

  const handleGiftUnlock = () => {
    setGiftUnlocked(true);
    launchConfettiBurst(0.5);
    if (!triggerEventMomentAudio('after_gift')) {
      playSparkleChime('unlock');
    }
  };

  const handleFinishLetter = () => {
    setPage(4);
    triggerEventMomentAudio('after_letter');
  };

  const handleRestart = () => {
    stopEventAudio();
    setCandlesBlown(false);
    setGiftUnlocked(false);
    setPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToPage = (target: BirthdayPage) => {
    if (target === 2) setCandlesBlown(true);
    setPage(target);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <SkyBackdrop />

      {/* Shared audio player controlled by per-page rules and repeat counts */}
      <audio
        ref={audioRef}
        onPlay={() => setIsAudioPlaying(true)}
        onPause={() => setIsAudioPlaying(false)}
        onEnded={handleAudioEnded}
      />
      {/* Dedicated event audio player for after_blow, after_gift, and after_letter */}
      <audio
        ref={eventAudioRef}
        onPlay={() => setIsEventPlaying(true)}
        onPause={() => setIsEventPlaying(false)}
        onEnded={handleEventAudioEnded}
      />

      {/* Clean 3-zone top bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => setPage(1)}
          className="cursor-pointer text-lg font-bold tracking-tight text-[#2f6fad] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f6fad]"
        >
          Sara 20th
        </button>

        <nav
          aria-label="ขั้นตอนการ์ดวันเกิด"
          className="hidden items-center gap-6 md:flex"
        >
          {CHAPTERS.map((chapter) => {
            const isActive = page === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleGoToPage(chapter.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`cursor-pointer border-b-2 pb-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f6fad] ${
                  isActive
                    ? 'border-[#d94885] text-[#c93d79]'
                    : 'border-transparent text-[#4d6f8b] hover:text-[#2f6fad]'
                }`}
              >
                {chapter.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {(currentPageTrack || activeTrack || isEventPlaying || activeEventTrackId) && (
            <button
              type="button"
              onClick={handleToggleHeaderAudio}
              aria-label={
                isAudioPlaying || isEventPlaying ? 'ปิดเสียงเพลง' : 'เปิดเสียงเพลง'
              }
              title={
                activeTrack
                  ? activeTrack.repeatMode === 'count'
                    ? `${activeTrack.name} (${Math.min(playsCompleted + (isAudioPlaying ? 1 : 0), activeTrack.repeatCount)}/${activeTrack.repeatCount})`
                    : activeTrack.name
                  : undefined
              }
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#8ecde6] bg-white/90 text-[#2f6fad] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-[#2f6fad]"
            >
              {isAudioPlaying || isEventPlaying ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#8ecde6] bg-white/92 px-4 py-2 text-sm font-semibold text-[#2f6fad] shadow-sm transition-colors hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2f6fad]"
          >
            <Settings2 className="h-4 w-4 shrink-0" />
            <span>ใส่เพลง/รูป/MP4</span>
          </button>
        </div>
      </header>

      {/* Main keepsake card stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pt-2 pb-10 sm:px-6 sm:pb-14">
        <div className="paper-card w-full max-w-4xl rounded-[2rem] border border-[#b9e1f2] p-6 sm:p-10 md:p-12">
          {/* Compact mobile chapter switcher */}
          <nav
            aria-label="เลือกหน้าการ์ดบนมือถือ"
            className="mb-6 grid grid-cols-4 gap-1 rounded-2xl bg-[#eef7fc] p-1 md:hidden"
          >
            {CHAPTERS.map((chapter) => {
              const isActive = page === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleGoToPage(chapter.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`min-h-[40px] cursor-pointer rounded-xl px-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-[#c93d79] shadow-sm'
                      : 'text-[#4d6f8b] hover:text-[#2f6fad]'
                  }`}
                >
                  {chapter.shortLabel}
                </button>
              );
            })}
          </nav>

          {page === 1 && (
            <CakePage
              candlesBlown={candlesBlown}
              onBlowCandles={handleBlowCandles}
              onRelightCandles={handleRelightCandles}
              onNext={() => setPage(2)}
            />
          )}

          {page === 2 && (
            <GiftPage
              expectedPasscode={settings.passcode}
              passcodeHint={settings.passcodeHint}
              isUnlocked={giftUnlocked}
              onUnlock={handleGiftUnlock}
              onProceedToLetter={() => setPage(3)}
            />
          )}

          {page === 3 && (
            <LetterPage
              letter={settings.letter}
              onNext={handleFinishLetter}
            />
          )}

          {page === 4 && (
            <MemoriesPage
              memories={memories}
              onRestart={handleRestart}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Settings / Media drawer */}
      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(next) => {
          if (next.passcode !== settings.passcode) {
            setGiftUnlocked(false);
          }
          setSettings(next);
        }}
        memories={memories}
        onAddMemories={handleAddMemories}
        onRemoveMemory={handleRemoveMemory}
        onGoToMemories={() => setPage(4)}
        tracks={tracks}
        activeTrackId={activeTrackId}
        activeEventTrackId={activeEventTrackId}
        isAudioPlaying={isAudioPlaying}
        isEventPlaying={isEventPlaying}
        onAddTrack={handleAddTrack}
        onUpdateTrack={handleUpdateTrack}
        onRemoveTrack={handleRemoveTrack}
        onPreviewTrack={handlePreviewTrack}
      />
    </div>
  );
}
