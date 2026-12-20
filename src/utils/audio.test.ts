import test from 'node:test';
import assert from 'node:assert/strict';
import {
  type AudioTrackConfig,
  clampRepeatCount,
  formatAudioTargetLabel,
  formatRepeatLabel,
  getActiveTrackForPage,
  getEventTrackForMoment,
  isEventAudioTarget,
  parseAudioTargetValue,
  shouldReplayOnEnded,
} from './audio';

const makeTrack = (
  id: string,
  target: AudioTrackConfig['target'],
  repeatMode: AudioTrackConfig['repeatMode'] = 'count',
  repeatCount = 1,
): AudioTrackConfig => ({
  id,
  name: `${id}.mp3`,
  url: `blob:${id}`,
  target,
  repeatMode,
  repeatCount,
});

test('clampRepeatCount constrains values between 1 and 99', () => {
  assert.equal(clampRepeatCount(0), 1);
  assert.equal(clampRepeatCount(-5), 1);
  assert.equal(clampRepeatCount('3'), 3);
  assert.equal(clampRepeatCount(120), 99);
  assert.equal(clampRepeatCount('abc'), 1);
  assert.equal(clampRepeatCount(2.9), 2);
});

test('getActiveTrackForPage prioritizes page-specific tracks and ignores event triggers', () => {
  const global = makeTrack('global', 'all', 'loop', 1);
  const page1Old = makeTrack('p1-old', 1, 'count', 1);
  const page1New = makeTrack('p1-new', 1, 'count', 3);
  const afterBlow = makeTrack('after-blow', 'after_blow', 'count', 1);
  const page3 = makeTrack('p3', 3, 'count', 2);
  const afterLetter = makeTrack('after-letter', 'after_letter', 'count', 2);
  const tracks = [global, page1Old, page1New, afterBlow, page3, afterLetter];

  assert.equal(getActiveTrackForPage(tracks, 1)?.id, 'p1-new');
  assert.equal(getActiveTrackForPage(tracks, 2)?.id, 'global');
  assert.equal(getActiveTrackForPage(tracks, 3)?.id, 'p3');
  assert.equal(getActiveTrackForPage(tracks, 4)?.id, 'global');
  assert.equal(getActiveTrackForPage([afterBlow], 1), null);
  assert.equal(getActiveTrackForPage([], 1), null);
});

test('getEventTrackForMoment resolves newest track per event trigger', () => {
  const blow1 = makeTrack('blow-1', 'after_blow', 'count', 1);
  const blow2 = makeTrack('blow-2', 'after_blow', 'count', 2);
  const gift = makeTrack('gift', 'after_gift', 'loop', 1);
  const letter = makeTrack('letter', 'after_letter', 'count', 1);
  const page1 = makeTrack('page-1', 1, 'loop', 1);
  const tracks = [blow1, blow2, gift, page1, letter];

  assert.equal(getEventTrackForMoment(tracks, 'after_blow')?.id, 'blow-2');
  assert.equal(getEventTrackForMoment(tracks, 'after_gift')?.id, 'gift');
  assert.equal(getEventTrackForMoment(tracks, 'after_letter')?.id, 'letter');
  assert.equal(getEventTrackForMoment([page1], 'after_blow'), null);
});

test('isEventAudioTarget accurately classifies page vs event targets', () => {
  assert.equal(isEventAudioTarget('after_blow'), true);
  assert.equal(isEventAudioTarget('after_gift'), true);
  assert.equal(isEventAudioTarget('after_letter'), true);
  assert.equal(isEventAudioTarget('all'), false);
  assert.equal(isEventAudioTarget(1), false);
  assert.equal(isEventAudioTarget(4), false);
});

test('shouldReplayOnEnded honors loop mode and exact repeat count', () => {
  assert.equal(shouldReplayOnEnded('loop', 1, 1), true);
  assert.equal(shouldReplayOnEnded('loop', 1, 50), true);

  assert.equal(shouldReplayOnEnded('count', 1, 1), false);
  assert.equal(shouldReplayOnEnded('count', 3, 1), true);
  assert.equal(shouldReplayOnEnded('count', 3, 2), true);
  assert.equal(shouldReplayOnEnded('count', 3, 3), false);
  assert.equal(shouldReplayOnEnded('count', 0, 1), false);
});

test('formatters and target parser produce expected labels and values', () => {
  assert.equal(formatAudioTargetLabel('all'), 'ทุกหน้า');
  assert.equal(formatAudioTargetLabel(2), 'หน้า 2');
  assert.equal(formatAudioTargetLabel('after_blow'), 'หลังเป่าเค้ก');
  assert.equal(formatAudioTargetLabel('after_gift'), 'หลังเปิดของขวัญ');
  assert.equal(formatAudioTargetLabel('after_letter'), 'หลังอ่านจดหมาย');
  assert.equal(formatRepeatLabel('loop', 3), 'วนซ้ำตลอด');
  assert.equal(formatRepeatLabel('count', 4), 'เล่น 4 ครั้ง');
  assert.equal(parseAudioTargetValue('3'), 3);
  assert.equal(parseAudioTargetValue('after_blow'), 'after_blow');
  assert.equal(parseAudioTargetValue('after_gift'), 'after_gift');
  assert.equal(parseAudioTargetValue('after_letter'), 'after_letter');
  assert.equal(parseAudioTargetValue('all'), 'all');
  assert.equal(parseAudioTargetValue('9'), 'all');
});
