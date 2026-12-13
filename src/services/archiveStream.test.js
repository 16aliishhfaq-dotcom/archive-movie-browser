import test from 'node:test';
import assert from 'node:assert/strict';
import { getArchiveStreamUrl, getArchiveDownloadUrl, isArchiveDownloadUrl, isFmp4FileName } from './archiveStream.js';

test('keeps Archive.org MP4 playback on the original URL for native byte-range requests', () => {
  for (const source of [
    'https://archive.org/download/example-film/feature.ia.mp4?download=0',
    'https://ia800504.us.archive.org/12/items/example/a%20movie.mp4',
  ]) {
    assert.equal(getArchiveStreamUrl(source), source);
  }
});

test('does not rewrite non-Archive sources or other Archive formats', () => {
  for (const source of [
    'https://example.com/video.mp4',
    'http://archive.org/download/id/video.mp4',
    'https://notarchive.org/download/id/video.mp4',
    'https://archive.org/details/id',
    'https://archive.org/download/id/video.webm',
    '',
  ]) {
    assert.equal(getArchiveStreamUrl(source), source);
  }
});

test('recognizes browser-playable MP4-family filenames', () => {
  assert.equal(isFmp4FileName('video.mp4'), true);
  assert.equal(isFmp4FileName('video.ia.mp4'), true);
  assert.equal(isFmp4FileName('folder/video.m4v'), true);
  assert.equal(isFmp4FileName('video.webm'), false);
  assert.equal(isFmp4FileName('video.ogv'), false);
  assert.equal(isFmp4FileName('video.m3u8'), false);
  assert.equal(isFmp4FileName(null), false);
});


test('downloads Archive.org files directly with the origin attachment flag', () => {
  const source = 'https://archive.org/download/example-film/feature.mp4?download=0';
  const result = new URL(getArchiveDownloadUrl(source));
  assert.equal(result.origin, 'https://archive.org');
  assert.equal(result.pathname, '/download/example-film/feature.mp4');
  assert.equal(result.searchParams.get('download'), '1');
  assert.equal(isArchiveDownloadUrl(result.toString()), true);
});

test('keeps non-Archive download URLs direct and rejects invalid download URLs', () => {
  assert.equal(getArchiveDownloadUrl('https://cdn.example.test/movie.mp4'), 'https://cdn.example.test/movie.mp4');
  assert.equal(getArchiveDownloadUrl('http://archive.org/download/id/movie.mp4'), 'http://archive.org/download/id/movie.mp4');
  assert.equal(getArchiveDownloadUrl('not a URL'), '');
  assert.equal(isArchiveDownloadUrl('https://archive.org/details/id'), false);
  assert.equal(isArchiveDownloadUrl('https://archive.org.evil.test/download/id/movie.mp4'), false);
});
