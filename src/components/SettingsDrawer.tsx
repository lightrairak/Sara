import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  ImagePlus,
  KeyRound,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  AUDIO_EVENT_TARGET_OPTIONS,
  AUDIO_PAGE_TARGET_OPTIONS,
  type AudioRepeatMode,
  type AudioTarget,
  type AudioTrackConfig,
  MAX_REPEAT_COUNT,
  MIN_REPEAT_COUNT,
  clampRepeatCount,
  formatAudioTargetLabel,
  formatRepeatLabel,
  parseAudioTargetValue,
} from '../utils/audio';
import {
  DEFAULT_LETTER,
  type BirthdaySettings,
  type MemoryItem,
  classifyMediaFile,
  formatParagraphsToText,
  isValidPasscodeFormat,
  normalizePasscode,
  parseLetterTextToParagraphs,
} from '../utils/birthday';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: BirthdaySettings;
  onUpdateSettings: (next: BirthdaySettings) => void;
  memories: MemoryItem[];
  onAddMemories: (items: MemoryItem[]) => void;
  onRemoveMemory: (id: string) => void;
  onGoToMemories: () => void;
  tracks: AudioTrackConfig[];
  activeTrackId: string | null;
  activeEventTrackId: string | null;
  isAudioPlaying: boolean;
  isEventPlaying: boolean;
  onAddTrack: (
    file: File,
    target: AudioTarget,
    repeatMode: AudioRepeatMode,
    repeatCount: number,
  ) => void;
  onUpdateTrack: (
    id: string,
    patch: Partial<Pick<AudioTrackConfig, 'target' | 'repeatMode' | 'repeatCount'>>,
  ) => void;
  onRemoveTrack: (id: string) => void;
  onPreviewTrack: (id: string) => void;
}

export function SettingsDrawer({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  memories,
  onAddMemories,
  onRemoveMemory,
  onGoToMemories,
  tracks,
  activeTrackId,
  activeEventTrackId,
  isAudioPlaying,
  isEventPlaying,
  onAddTrack,
  onUpdateTrack,
  onRemoveTrack,
  onPreviewTrack,
}: SettingsDrawerProps) {
  const [passcodeDraft, setPasscodeDraft] = useState(settings.passcode);
  const [hintDraft, setHintDraft] = useState(settings.passcodeHint);
  const [letterTitleDraft, setLetterTitleDraft] = useState(settings.letter.title);
  const [letterBodyDraft, setLetterBodyDraft] = useState(
    formatParagraphsToText(settings.letter.paragraphs),
  );
  const [letterSignatureDraft, setLetterSignatureDraft] = useState(
    settings.letter.signature,
  );
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [passcodeSavedMsg, setPasscodeSavedMsg] = useState<string | null>(null);
  const [letterSavedMsg, setLetterSavedMsg] = useState<string | null>(null);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  const [newTrackTarget, setNewTrackTarget] = useState<AudioTarget>('all');
  const [newTrackRepeatMode, setNewTrackRepeatMode] =
    useState<AudioRepeatMode>('count');
  const [newTrackRepeatCount, setNewTrackRepeatCount] = useState<number>(1);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPasscodeDraft(settings.passcode);
      setHintDraft(settings.passcodeHint);
      setLetterTitleDraft(settings.letter.title);
      setLetterBodyDraft(formatParagraphsToText(settings.letter.paragraphs));
      setLetterSignatureDraft(settings.letter.signature);
      setPasscodeError(null);
      setPasscodeSavedMsg(null);
      setLetterSavedMsg(null);
      setMediaNotice(null);
    }
    // Sync drafts strictly when opening the drawer so saving settings doesn't wipe feedback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAudioChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onAddTrack(
      file,
      newTrackTarget,
      newTrackRepeatMode,
      clampRepeatCount(newTrackRepeatCount),
    );
    setMediaNotice(
      `เพิ่มเพลง/เสียง "${file.name}" ที่${formatAudioTargetLabel(newTrackTarget)} (${formatRepeatLabel(newTrackRepeatMode, newTrackRepeatCount)})`,
    );
    e.target.value = '';
  };

  const handleMediaChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const added: MemoryItem[] = [];
    for (const file of files) {
      const kind = classifyMediaFile(file.type, file.name);
      if (!kind) continue;
      added.push({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind,
        src: URL.createObjectURL(file),
        caption: file.name.replace(/\.[^.]+$/, ''),
        fileName: file.name,
      });
    }

    if (added.length > 0) {
      onAddMemories(added);
      setMediaNotice(`เพิ่ม ${added.length} ไฟล์ลงหน้าความทรงจำแล้ว`);
    } else {
      setMediaNotice('รองรับเฉพาะไฟล์รูปภาพ (JPG/PNG/WebP) หรือวิดีโอ (MP4/WebM)');
    }
    e.target.value = '';
  };

  const handleSavePasscode = () => {
    const normalized = normalizePasscode(passcodeDraft);
    if (!isValidPasscodeFormat(normalized)) {
      setPasscodeError('กรุณากรอกรหัสเป็นตัวเลขให้ครบ 8 หลัก (เช่น 21122006)');
      return;
    }
    setPasscodeError(null);
    onUpdateSettings({
      ...settings,
      passcode: normalized,
      passcodeHint: hintDraft.trim() || 'วันเดือนปีเกิด ค.ศ.',
    });
    setPasscodeSavedMsg('บันทึกรหัสผ่านใหม่แล้ว');
    window.setTimeout(() => setPasscodeSavedMsg(null), 3200);
  };

  const handleSaveLetter = () => {
    onUpdateSettings({
      ...settings,
      letter: {
        title: letterTitleDraft.trim() || DEFAULT_LETTER.title,
        paragraphs: parseLetterTextToParagraphs(letterBodyDraft),
        signature: letterSignatureDraft.trim() || DEFAULT_LETTER.signature,
      },
    });
    setLetterSavedMsg('บันทึกข้อความจดหมายแล้ว');
    window.setTimeout(() => setLetterSavedMsg(null), 3200);
  };

  const handleResetLetter = () => {
    setLetterTitleDraft(DEFAULT_LETTER.title);
    setLetterBodyDraft(formatParagraphsToText(DEFAULT_LETTER.paragraphs));
    setLetterSignatureDraft(DEFAULT_LETTER.signature);
    onUpdateSettings({
      ...settings,
      letter: DEFAULT_LETTER,
    });
    setLetterSavedMsg('คืนค่าข้อความจดหมายต้นฉบับแล้ว');
    window.setTimeout(() => setLetterSavedMsg(null), 3200);
  };

  const uploadedMemories = memories.filter((item) => !item.isDefault);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-drawer-title"
    >
      {/* Dimmed backdrop */}
      <button
        type="button"
        aria-label="ปิดหน้าต่างตั้งค่า"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#1f3b54]/30"
      />

      {/* Drawer panel */}
      <aside className="animate-drawer-slide relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e1f1fa] px-6 py-4">
          <div>
            <h2
              id="settings-drawer-title"
              className="text-lg font-bold text-[#2c4c68]"
            >
              ปรับแต่งการ์ด &amp; ไฟล์มีเดีย
            </h2>
            <p className="text-xs text-[#5a7b97]">
              ใส่เพลง รูปภาพ วิดีโอ และตั้งค่ารหัสกล่องของขวัญ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างปรับแต่ง"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4d6f8b] transition-colors hover:bg-[#eef7fc] hover:text-[#2c4c68] focus-visible:outline-2 focus-visible:outline-[#3d84cf]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {mediaNotice && (
            <div
              role="status"
              className="rounded-xl bg-[#eef7fc] px-4 py-2.5 text-sm text-[#2f6fad]"
            >
              {mediaNotice}
            </div>
          )}

          {/* Per-page music / sound section */}
          <section className="space-y-4 border-b border-[#edf5fa] pb-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#2c4c68]">
                <Music className="h-4 w-4 text-[#4a90e2]" />
                <h3>เพลง / เสียงประกอบ</h3>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5a7b97]">
                ใส่เสียงเล่นประจำหน้า หรือเล่นหลังเป่าเค้ก หลังเปิดของขวัญ และหลังอ่านจดหมาย พร้อมกำหนดจำนวนครั้งได้
              </p>
            </div>

            <div className="space-y-3 rounded-2xl bg-[#f6fbff] p-3.5">
              <div>
                <label
                  htmlFor="new-audio-target"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  เล่นตอนไหน / หน้าไหน
                </label>
                <select
                  id="new-audio-target"
                  value={String(newTrackTarget)}
                  onChange={(e) =>
                    setNewTrackTarget(parseAudioTargetValue(e.target.value))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#b9dff0] bg-white px-3 text-sm font-semibold text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                >
                  <optgroup label="เล่นประจำหน้า">
                    {AUDIO_PAGE_TARGET_OPTIONS.map((opt) => (
                      <option key={String(opt.value)} value={String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="เล่นหลังเหตุการณ์">
                    {AUDIO_EVENT_TARGET_OPTIONS.map((opt) => (
                      <option key={String(opt.value)} value={String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#476783]">
                  จำนวนครั้งที่เล่น
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#e7f4fb] p-1">
                  <button
                    type="button"
                    onClick={() => setNewTrackRepeatMode('count')}
                    aria-pressed={newTrackRepeatMode === 'count'}
                    className={`min-h-[38px] cursor-pointer rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      newTrackRepeatMode === 'count'
                        ? 'bg-white text-[#2f6fad] shadow-sm'
                        : 'text-[#4d6f8b] hover:text-[#2f6fad]'
                    }`}
                  >
                    กำหนดจำนวนครั้ง
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewTrackRepeatMode('loop')}
                    aria-pressed={newTrackRepeatMode === 'loop'}
                    className={`min-h-[38px] cursor-pointer rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      newTrackRepeatMode === 'loop'
                        ? 'bg-white text-[#2f6fad] shadow-sm'
                        : 'text-[#4d6f8b] hover:text-[#2f6fad]'
                    }`}
                  >
                    วนซ้ำตลอด
                  </button>
                </div>

                {newTrackRepeatMode === 'count' && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setNewTrackRepeatCount((prev) =>
                          clampRepeatCount(prev - 1),
                        )
                      }
                      aria-label="ลดจำนวนครั้ง"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#b9dff0] bg-white text-[#2f6fad] hover:bg-[#edf8ff]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <label htmlFor="new-audio-count" className="sr-only">
                      จำนวนครั้งที่เล่น
                    </label>
                    <input
                      id="new-audio-count"
                      type="number"
                      min={MIN_REPEAT_COUNT}
                      max={MAX_REPEAT_COUNT}
                      value={newTrackRepeatCount}
                      onChange={(e) =>
                        setNewTrackRepeatCount(clampRepeatCount(e.target.value))
                      }
                      className="min-h-[40px] w-20 rounded-xl border border-[#b9dff0] bg-white px-2 text-center text-sm font-bold text-[#2c4c68] tabular-nums focus:border-[#3d84cf] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewTrackRepeatCount((prev) =>
                          clampRepeatCount(prev + 1),
                        )
                      }
                      aria-label="เพิ่มจำนวนครั้ง"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#b9dff0] bg-white text-[#2f6fad] hover:bg-[#edf8ff]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <span className="text-xs font-semibold text-[#5a7b97]">
                      ครั้ง
                    </span>
                  </div>
                )}
              </div>

              <input
                ref={audioInputRef}
                id="audio-upload-input"
                type="file"
                accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/*"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleAudioChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#2f6fad] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#255d95]"
              >
                + เลือกไฟล์เพลง / เสียง
              </button>
            </div>

            {tracks.length > 0 && (
              <ul className="space-y-2.5">
                {tracks.map((track) => {
                  const isThisPlaying =
                    (activeTrackId === track.id && isAudioPlaying) ||
                    (activeEventTrackId === track.id && isEventPlaying);
                  return (
                    <li
                      key={track.id}
                      className="space-y-2.5 rounded-2xl border border-[#dceef8] bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-[#2c4c68]">
                            {track.name}
                          </p>
                          <p className="text-[11px] text-[#5a7b97]">
                            {formatAudioTargetLabel(track.target)}
                            <span aria-hidden="true" className="mx-1.5">
                              ·
                            </span>
                            {formatRepeatLabel(
                              track.repeatMode,
                              track.repeatCount,
                            )}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPreviewTrack(track.id)}
                            aria-label={
                              isThisPlaying
                                ? `หยุดฟัง ${track.name}`
                                : `ฟังตัวอย่าง ${track.name}`
                            }
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#eef7fc] text-[#2f6fad] transition-colors hover:bg-[#dff1fb]"
                          >
                            {isThisPlaying ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveTrack(track.id)}
                            aria-label={`ลบเสียง ${track.name}`}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#b34271] transition-colors hover:bg-[#ffe8f1]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                        <select
                          aria-label={`เปลี่ยนหน้าหรือเหตุการณ์ของเสียง ${track.name}`}
                          value={String(track.target)}
                          onChange={(e) =>
                            onUpdateTrack(track.id, {
                              target: parseAudioTargetValue(e.target.value),
                            })
                          }
                          className="min-h-[38px] w-full rounded-lg border border-[#cce4f2] bg-[#f8fcff] px-2 text-xs font-semibold text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                        >
                          <optgroup label="เล่นประจำหน้า">
                            {AUDIO_PAGE_TARGET_OPTIONS.map((opt) => (
                              <option
                                key={String(opt.value)}
                                value={String(opt.value)}
                              >
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="เล่นหลังเหตุการณ์">
                            {AUDIO_EVENT_TARGET_OPTIONS.map((opt) => (
                              <option
                                key={String(opt.value)}
                                value={String(opt.value)}
                              >
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTrack(track.id, {
                              repeatMode:
                                track.repeatMode === 'loop' ? 'count' : 'loop',
                            })
                          }
                          className="min-h-[38px] cursor-pointer rounded-lg border border-[#cce4f2] bg-[#f8fcff] px-2.5 text-xs font-semibold text-[#2f6fad] transition-colors hover:bg-[#ebf6fd] whitespace-nowrap"
                        >
                          {track.repeatMode === 'loop' ? 'วนซ้ำ' : 'ระบุรอบ'}
                        </button>
                      </div>

                      {track.repeatMode === 'count' && (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#5a7b97]">
                            จำนวนครั้ง:
                          </span>
                          <input
                            type="number"
                            aria-label={`จำนวนครั้งของเสียง ${track.name}`}
                            min={MIN_REPEAT_COUNT}
                            max={MAX_REPEAT_COUNT}
                            value={track.repeatCount}
                            onChange={(e) =>
                              onUpdateTrack(track.id, {
                                repeatCount: clampRepeatCount(e.target.value),
                              })
                            }
                            className="min-h-[34px] w-16 rounded-lg border border-[#cce4f2] bg-[#f8fcff] px-2 text-center text-xs font-bold text-[#2c4c68] tabular-nums focus:border-[#3d84cf] focus:outline-none"
                          />
                          <span className="text-[11px] text-[#5a7b97]">ครั้ง</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Photos & Video section */}
          <section className="space-y-3 border-b border-[#edf5fa] pb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2c4c68]">
                <ImagePlus className="h-4 w-4 text-[#d94885]" />
                <h3>รูปภาพ หรือ วิดีโอ (JPG/PNG/MP4)</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onGoToMemories();
                  onClose();
                }}
                className="cursor-pointer text-xs font-semibold text-[#2f6fad] underline-offset-2 hover:underline whitespace-nowrap"
              >
                ดูหน้าความทรงจำ
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#5a7b97]">
              เพิ่มได้หลายไฟล์ ไฟล์ที่อัปโหลดจะแสดงในหน้าความทรงจำทันที (เก็บชั่วคราวในเบราว์เซอร์)
            </p>
            <input
              ref={mediaInputRef}
              id="photo-upload-input"
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm,video/*"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleMediaChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              className="min-h-[44px] w-full cursor-pointer rounded-xl border border-dashed border-[#8ecde6] bg-[#f6fbff] px-4 py-3 text-sm font-semibold text-[#2f6fad] transition-colors hover:bg-[#e9f6fd]"
            >
              + อัปโหลดรูปภาพหรือวิดีโอเพิ่ม
            </button>

            {uploadedMemories.length > 0 && (
              <ul className="space-y-2 pt-1">
                {uploadedMemories.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl bg-[#f6fbff] p-2"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#dff2fb]">
                      {item.kind === 'video' ? (
                        <video
                          src={item.src}
                          muted
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.src}
                          alt={item.caption}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#2c4c68]">
                        {item.caption}
                      </p>
                      <p className="text-[11px] text-[#5a7b97]">
                        {item.kind === 'video' ? 'วิดีโอ' : 'รูปภาพ'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveMemory(item.id)}
                      aria-label={`ลบไฟล์ ${item.caption}`}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#b34271] transition-colors hover:bg-[#ffe8f1]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Gift passcode section */}
          <section className="space-y-3 border-b border-[#edf5fa] pb-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2c4c68]">
              <KeyRound className="h-4 w-4 text-[#4a90e2]" />
              <h3>รหัสเปิดกล่องของขวัญ (8 หลัก)</h3>
            </div>
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="setting-passcode"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  รหัสผ่านปัจจุบัน (ค่าเริ่มต้น 21122006)
                </label>
                <input
                  id="setting-passcode"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={passcodeDraft}
                  onChange={(e) => {
                    setPasscodeDraft(normalizePasscode(e.target.value));
                    if (passcodeError) setPasscodeError(null);
                  }}
                  placeholder="DDMMYYYY เช่น 21122006"
                  className="min-h-[44px] w-full rounded-xl border border-[#b9dff0] bg-[#f8fcff] px-3.5 text-sm font-semibold tracking-widest text-[#2c4c68] tabular-nums focus:border-[#3d84cf] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="setting-hint"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  คำใบ้ที่แสดงให้ซาร่าเห็น
                </label>
                <input
                  id="setting-hint"
                  type="text"
                  value={hintDraft}
                  onChange={(e) => setHintDraft(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#b9dff0] bg-[#f8fcff] px-3.5 text-sm text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                />
              </div>
              {passcodeError && (
                <p role="alert" className="text-xs font-semibold text-[#c6356f]">
                  {passcodeError}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSavePasscode}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#2f6fad] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#255d95]"
                >
                  บันทึกรหัสผ่าน
                </button>
                {passcodeSavedMsg && (
                  <span
                    role="status"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1f6d49]"
                  >
                    <Check className="h-4 w-4 shrink-0" />
                    {passcodeSavedMsg}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Letter text customization */}
          <section className="space-y-3 pb-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#2c4c68]">แก้ไขข้อความจดหมาย</h3>
              <button
                type="button"
                onClick={handleResetLetter}
                className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#5a7b97] transition-colors hover:text-[#2f6fad]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                คืนค่าเดิม
              </button>
            </div>
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="setting-letter-title"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  หัวข้อจดหมาย
                </label>
                <input
                  id="setting-letter-title"
                  type="text"
                  value={letterTitleDraft}
                  onChange={(e) => setLetterTitleDraft(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#b9dff0] bg-[#f8fcff] px-3.5 text-sm text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="setting-letter-body"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  เนื้อหา (เว้นบรรทัดเพื่อแบ่งย่อหน้า)
                </label>
                <textarea
                  id="setting-letter-body"
                  rows={5}
                  value={letterBodyDraft}
                  onChange={(e) => setLetterBodyDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#b9dff0] bg-[#f8fcff] px-3.5 py-2.5 text-sm leading-relaxed text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="setting-letter-signature"
                  className="mb-1 block text-xs font-semibold text-[#476783]"
                >
                  ลงชื่อผู้ส่ง
                </label>
                <input
                  id="setting-letter-signature"
                  type="text"
                  value={letterSignatureDraft}
                  onChange={(e) => setLetterSignatureDraft(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#b9dff0] bg-[#f8fcff] px-3.5 text-sm text-[#2c4c68] focus:border-[#3d84cf] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveLetter}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#ec8db6] bg-[#fff5f9] px-4 py-2 text-sm font-semibold text-[#c23c74] transition-colors hover:bg-[#ffe9f2]"
                >
                  บันทึกจดหมาย
                </button>
                {letterSavedMsg && (
                  <span
                    role="status"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1f6d49]"
                  >
                    <Check className="h-4 w-4 shrink-0" />
                    {letterSavedMsg}
                  </span>
                )}
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
