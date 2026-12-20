export type BirthdayPage = 1 | 2 | 3 | 4;

export interface MemoryItem {
  id: string;
  kind: 'image' | 'video';
  src: string;
  caption: string;
  isDefault?: boolean;
  fileName?: string;
}

export interface LetterContent {
  title: string;
  paragraphs: string[];
  signature: string;
}

export interface BirthdaySettings {
  passcode: string;
  passcodeHint: string;
  letter: LetterContent;
}

export const DEFAULT_PASSCODE = '21122006';
export const DEFAULT_PASSCODE_HINT = 'วันเดือนปีเกิด ค.ศ.';

export const DEFAULT_LETTER: LetterContent = {
  title: 'สุขสันต์วันเกิด20ปี ซาร่า',
  paragraphs: [
    'ขอให้สุขภาพแข็งแบบนี้ทุกวัน ไม่เจ็บไม่ป่วย ทำอะไรก็ให้ประสบความสำเร็จ ไม่ว่าจะเป็นการงาน การเงิน เรื่องกิน',
    'ซาร่าอายุ20 ปีแล้ววเนี่ยยย แสดงว่าแก่แล้วจะมีแรงมาบ่นไนซ์ไหม55555',
    'ขอให้ผ่านปีนี้โดยไม่มีเรื่องอะไรต้องปวดหัวนะค้าบ',
  ],
  signature: '— จากไนซ์',
};

export const DEFAULT_SETTINGS: BirthdaySettings = {
  passcode: DEFAULT_PASSCODE,
  passcodeHint: DEFAULT_PASSCODE_HINT,
  letter: DEFAULT_LETTER,
};

export const CHAPTERS: Array<{
  id: BirthdayPage;
  label: string;
  shortLabel: string;
}> = [
  { id: 1, label: 'เป่าเค้ก', shortLabel: 'เค้ก' },
  { id: 2, label: 'กล่องของขวัญ', shortLabel: 'ของขวัญ' },
  { id: 3, label: 'จดหมาย', shortLabel: 'จดหมาย' },
  { id: 4, label: 'ความทรงจำ', shortLabel: 'รูปภาพ' },
];

export const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'default-clouds',
    kind: 'image',
    src: '/src/assets/images/sara_memory_clouds_1797738414763.jpg',
    caption: 'ท้องฟ้าใสๆ สำหรับวัย 20 ปีของซาร่า',
    isDefault: true,
  },
  {
    id: 'default-celebration',
    kind: 'image',
    src: '/src/assets/images/sara_memory_celebration_1797738412997.jpg',
    caption: 'โต๊ะเค้กเล็กๆ แทนคำอวยพรจากไนซ์',
    isDefault: true,
  },
];

export const STORAGE_KEY = 'sara_birthday_card_settings_v2';

/** Keep only numeric characters and cap at 8 digits for DDMMYYYY passcodes. */
export function normalizePasscode(input: string): string {
  return input.replace(/\D/g, '').slice(0, 8);
}

export function isValidPasscodeFormat(code: string): boolean {
  return /^\d{8}$/.test(code.trim());
}

export function checkPasscodeMatch(input: string, expected: string): {
  ok: boolean;
  reason?: 'empty' | 'incomplete' | 'mismatch';
} {
  const cleanedInput = normalizePasscode(input);
  const cleanedExpected = isValidPasscodeFormat(expected)
    ? expected.trim()
    : DEFAULT_PASSCODE;

  if (cleanedInput.length === 0) {
    return { ok: false, reason: 'empty' };
  }
  if (cleanedInput.length < 8) {
    return { ok: false, reason: 'incomplete' };
  }
  if (cleanedInput !== cleanedExpected) {
    return { ok: false, reason: 'mismatch' };
  }
  return { ok: true };
}

export function getPasscodeErrorMessage(
  reason?: 'empty' | 'incomplete' | 'mismatch',
): string {
  if (reason === 'empty') {
    return 'กรอกรหัสผ่าน 8 หลักก่อนน้า';
  }
  if (reason === 'incomplete') {
    return 'ใส่รหัสให้ครบ 8 หลักน้า (วันเดือนปีเกิด ค.ศ.)';
  }
  return 'รหัสไม่ถูกต้องน้า ลองใหม่อีกที';
}

export function classifyMediaFile(mimeType: string, fileName = ''): 'image' | 'video' | null {
  const lowerMime = mimeType.toLowerCase();
  const lowerName = fileName.toLowerCase();

  if (
    lowerMime.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v)$/.test(lowerName)
  ) {
    return 'video';
  }
  if (
    lowerMime.startsWith('image/') ||
    /\.(jpe?g|png|gif|webp|avif|heic)$/.test(lowerName)
  ) {
    return 'image';
  }
  return null;
}

export function parseLetterTextToParagraphs(rawText: string): string[] {
  const lines = rawText
    .split(/\n{2,}|\r\n\r\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return lines.length > 0 ? lines : [...DEFAULT_LETTER.paragraphs];
}

export function formatParagraphsToText(paragraphs: string[]): string {
  return paragraphs.join('\n\n');
}

export function parseSettingsFromStorage(raw: string | null): BirthdaySettings {
  if (!raw) {
    return DEFAULT_SETTINGS;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<BirthdaySettings>;
    const passcode =
      typeof parsed.passcode === 'string' && isValidPasscodeFormat(parsed.passcode)
        ? parsed.passcode
        : DEFAULT_PASSCODE;
    const passcodeHint =
      typeof parsed.passcodeHint === 'string' && parsed.passcodeHint.trim().length > 0
        ? parsed.passcodeHint.trim()
        : DEFAULT_PASSCODE_HINT;

    const rawLetter = parsed.letter;
    const title =
      rawLetter && typeof rawLetter.title === 'string' && rawLetter.title.trim().length > 0
        ? rawLetter.title.trim()
        : DEFAULT_LETTER.title;
    const signature =
      rawLetter &&
      typeof rawLetter.signature === 'string' &&
      rawLetter.signature.trim().length > 0
        ? rawLetter.signature.trim()
        : DEFAULT_LETTER.signature;
    const paragraphs =
      rawLetter &&
      Array.isArray(rawLetter.paragraphs) &&
      rawLetter.paragraphs.every((p) => typeof p === 'string') &&
      rawLetter.paragraphs.some((p) => p.trim().length > 0)
        ? rawLetter.paragraphs.map((p) => p.trim()).filter(Boolean)
        : [...DEFAULT_LETTER.paragraphs];

    return {
      passcode,
      passcodeHint,
      letter: { title, paragraphs, signature },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function canJumpToPage(
  target: BirthdayPage,
  candlesBlown: boolean,
  giftUnlocked: boolean,
): boolean {
  if (target === 1) return true;
  if (target === 2) return candlesBlown;
  return giftUnlocked;
}

export function parseAutostartPage(search: string): BirthdayPage | null {
  const params = new URLSearchParams(search);
  const pageParam = params.get('page');
  if (pageParam === '2') return 2;
  if (pageParam === '3') return 3;
  if (pageParam === '4') return 4;
  if (params.get('autostart') === '1') return 3;
  return null;
}

export function getNextGalleryIndex(
  current: number,
  total: number,
  delta: number,
): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}
