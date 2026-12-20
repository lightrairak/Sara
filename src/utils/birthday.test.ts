import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LETTER,
  DEFAULT_PASSCODE,
  DEFAULT_SETTINGS,
  canJumpToPage,
  checkPasscodeMatch,
  classifyMediaFile,
  formatParagraphsToText,
  getNextGalleryIndex,
  getPasscodeErrorMessage,
  isValidPasscodeFormat,
  normalizePasscode,
  parseAutostartPage,
  parseLetterTextToParagraphs,
  parseSettingsFromStorage,
} from './birthday';

test('normalizePasscode strips non-digits and caps at 8 characters', () => {
  assert.equal(normalizePasscode('21/12/2006'), '21122006');
  assert.equal(normalizePasscode('abc 1234567890'), '12345678');
  assert.equal(normalizePasscode('  '), '');
});

test('isValidPasscodeFormat requires exactly 8 digits', () => {
  assert.equal(isValidPasscodeFormat('21122006'), true);
  assert.equal(isValidPasscodeFormat('211206'), false);
  assert.equal(isValidPasscodeFormat('2112abcd'), false);
});

test('checkPasscodeMatch handles empty, incomplete, mismatch, and valid codes', () => {
  assert.deepEqual(checkPasscodeMatch('', '21122006'), {
    ok: false,
    reason: 'empty',
  });
  assert.deepEqual(checkPasscodeMatch('2112', '21122006'), {
    ok: false,
    reason: 'incomplete',
  });
  assert.deepEqual(checkPasscodeMatch('19122006', '21122006'), {
    ok: false,
    reason: 'mismatch',
  });
  assert.deepEqual(checkPasscodeMatch('21-12-2006', '21122006'), {
    ok: true,
  });
  assert.deepEqual(checkPasscodeMatch(DEFAULT_PASSCODE, 'bad'), {
    ok: true,
  });
});

test('getPasscodeErrorMessage returns friendly Thai messages', () => {
  assert.equal(
    getPasscodeErrorMessage('mismatch'),
    'รหัสไม่ถูกต้องน้า ลองใหม่อีกที',
  );
  assert.ok(getPasscodeErrorMessage('empty').includes('8 หลัก'));
  assert.ok(getPasscodeErrorMessage('incomplete').includes('8 หลัก'));
});

test('classifyMediaFile distinguishes images, videos, and unsupported files', () => {
  assert.equal(classifyMediaFile('image/png', 'sara.png'), 'image');
  assert.equal(classifyMediaFile('video/mp4', 'clip.mp4'), 'video');
  assert.equal(classifyMediaFile('', 'memory.MOV'), 'video');
  assert.equal(classifyMediaFile('', 'photo.webp'), 'image');
  assert.equal(classifyMediaFile('audio/mpeg', 'song.mp3'), null);
});

test('parseSettingsFromStorage falls back cleanly on invalid JSON or fields', () => {
  assert.deepEqual(parseSettingsFromStorage(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettingsFromStorage('{invalid'), DEFAULT_SETTINGS);

  const custom = parseSettingsFromStorage(
    JSON.stringify({
      passcode: '25122006',
      passcodeHint: 'วันคริสต์มาส',
      letter: {
        title: 'สุขสันต์วันเกิด',
        paragraphs: ['ข้อที่ 1', 'ข้อที่ 2'],
        signature: '— ไนซ์',
      },
    }),
  );

  assert.equal(custom.passcode, '25122006');
  assert.equal(custom.passcodeHint, 'วันคริสต์มาส');
  assert.equal(custom.letter.paragraphs.length, 2);

  const badCode = parseSettingsFromStorage(JSON.stringify({ passcode: '123' }));
  assert.equal(badCode.passcode, DEFAULT_PASSCODE);
  assert.deepEqual(badCode.letter, DEFAULT_LETTER);
});

test('letter paragraph helpers round-trip cleanly', () => {
  const text = formatParagraphsToText(DEFAULT_LETTER.paragraphs);
  assert.deepEqual(parseLetterTextToParagraphs(text), DEFAULT_LETTER.paragraphs);
  assert.deepEqual(parseLetterTextToParagraphs('   '), DEFAULT_LETTER.paragraphs);
});

test('chapter gating and gallery wraparound math behave deterministically', () => {
  assert.equal(canJumpToPage(1, false, false), true);
  assert.equal(canJumpToPage(2, false, false), false);
  assert.equal(canJumpToPage(2, true, false), true);
  assert.equal(canJumpToPage(3, true, false), false);
  assert.equal(canJumpToPage(3, true, true), true);
  assert.equal(canJumpToPage(4, true, true), true);

  assert.equal(getNextGalleryIndex(0, 3, -1), 2);
  assert.equal(getNextGalleryIndex(2, 3, 1), 0);
  assert.equal(getNextGalleryIndex(1, 0, 1), 0);
});

test('parseAutostartPage handles page and autostart params', () => {
  assert.equal(parseAutostartPage('?page=2'), 2);
  assert.equal(parseAutostartPage('?page=4'), 4);
  assert.equal(parseAutostartPage('?autostart=1'), 3);
  assert.equal(parseAutostartPage(''), null);
});
