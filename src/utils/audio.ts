import type { BirthdayPage } from './birthday';

export type AudioEventTarget = 'after_blow' | 'after_gift' | 'after_letter';
export type AudioPageTarget = 'all' | BirthdayPage;
export type AudioTarget = AudioPageTarget | AudioEventTarget;
export type AudioRepeatMode = 'loop' | 'count';

export interface AudioTrackConfig {
  id: string;
  name: string;
  url: string;
  target: AudioTarget;
  repeatMode: AudioRepeatMode;
  repeatCount: number;
}

export const AUDIO_PAGE_TARGET_OPTIONS: Array<{
  value: AudioPageTarget;
  label: string;
  shortLabel: string;
}> = [
  { value: 'all', label: 'ทุกหน้า (เล่นต่อเนื่อง)', shortLabel: 'ทุกหน้า' },
  { value: 1, label: 'หน้า 1 · เป่าเค้ก', shortLabel: 'หน้า 1' },
  { value: 2, label: 'หน้า 2 · กล่องของขวัญ', shortLabel: 'หน้า 2' },
  { value: 3, label: 'หน้า 3 · จดหมาย', shortLabel: 'หน้า 3' },
  { value: 4, label: 'หน้า 4 · ความทรงจำ', shortLabel: 'หน้า 4' },
];

export const AUDIO_EVENT_TARGET_OPTIONS: Array<{
  value: AudioEventTarget;
  label: string;
  shortLabel: string;
}> = [
  { value: 'after_blow', label: 'หลังเป่าเค้ก', shortLabel: 'หลังเป่าเค้ก' },
  { value: 'after_gift', label: 'หลังเปิดของขวัญ', shortLabel: 'หลังเปิดของขวัญ' },
  { value: 'after_letter', label: 'หลังอ่านจดหมาย', shortLabel: 'หลังอ่านจดหมาย' },
];

export const AUDIO_TARGET_OPTIONS: Array<{
  value: AudioTarget;
  label: string;
  shortLabel: string;
}> = [...AUDIO_PAGE_TARGET_OPTIONS, ...AUDIO_EVENT_TARGET_OPTIONS];

export const MIN_REPEAT_COUNT = 1;
export const MAX_REPEAT_COUNT = 99;

export function isEventAudioTarget(target: AudioTarget): target is AudioEventTarget {
  return (
    target === 'after_blow' ||
    target === 'after_gift' ||
    target === 'after_letter'
  );
}

export function clampRepeatCount(raw: number | string): number {
  const num = typeof raw === 'number' ? raw : Number.parseInt(raw, 10);
  if (!Number.isFinite(num) || Number.isNaN(num)) {
    return MIN_REPEAT_COUNT;
  }
  return Math.min(MAX_REPEAT_COUNT, Math.max(MIN_REPEAT_COUNT, Math.floor(num)));
}

/**
 * Determine which page/background audio track should play on the current page.
 * Event-triggered tracks (`after_blow`, `after_gift`, `after_letter`) are ignored.
 * A track assigned specifically to `page` takes precedence over `'all'`.
 * When multiple tracks share the same target, the most recently added wins.
 */
export function getActiveTrackForPage(
  tracks: AudioTrackConfig[],
  page: BirthdayPage,
): AudioTrackConfig | null {
  for (let i = tracks.length - 1; i >= 0; i -= 1) {
    if (tracks[i].target === page) {
      return tracks[i];
    }
  }
  for (let i = tracks.length - 1; i >= 0; i -= 1) {
    if (tracks[i].target === 'all') {
      return tracks[i];
    }
  }
  return null;
}

/**
 * Return the most recently added track assigned to a specific birthday moment.
 */
export function getEventTrackForMoment(
  tracks: AudioTrackConfig[],
  moment: AudioEventTarget,
): AudioTrackConfig | null {
  for (let i = tracks.length - 1; i >= 0; i -= 1) {
    if (tracks[i].target === moment) {
      return tracks[i];
    }
  }
  return null;
}

/**
 * Called right after a track finishes playing once (`playsCompleted` is the
 * updated total count including the playback that just ended).
 */
export function shouldReplayOnEnded(
  repeatMode: AudioRepeatMode,
  repeatCount: number,
  playsCompleted: number,
): boolean {
  if (repeatMode === 'loop') {
    return true;
  }
  return playsCompleted < clampRepeatCount(repeatCount);
}

export function formatAudioTargetLabel(target: AudioTarget): string {
  const match = AUDIO_TARGET_OPTIONS.find((opt) => opt.value === target);
  return match ? match.shortLabel : 'ทุกหน้า';
}

export function formatRepeatLabel(
  repeatMode: AudioRepeatMode,
  repeatCount: number,
): string {
  if (repeatMode === 'loop') {
    return 'วนซ้ำตลอด';
  }
  return `เล่น ${clampRepeatCount(repeatCount)} ครั้ง`;
}

export function parseAudioTargetValue(raw: string): AudioTarget {
  if (raw === '1') return 1;
  if (raw === '2') return 2;
  if (raw === '3') return 3;
  if (raw === '4') return 4;
  if (raw === 'after_blow') return 'after_blow';
  if (raw === 'after_gift') return 'after_gift';
  if (raw === 'after_letter') return 'after_letter';
  return 'all';
}
