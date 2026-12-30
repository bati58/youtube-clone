/* eslint-env node, jest */
/** @jest-environment jsdom */
const fs = require('fs');
const path = require('path');
require('./load-page')('index.html');

test('the Home catalog has unique videos and local artwork', () => {
  const videos = window.videos;
  const youtubeIds = videos.map((video) => window.library.youtubeId(video.href));
  expect(youtubeIds).not.toContain(null);
  expect(new Set(youtubeIds).size).toBe(videos.length);
  expect(new Set(videos.map((video) => video.id)).size).toBe(videos.length);
  for (const video of videos) {
    expect(video.duration).toMatch(/^(?:\d+:)?\d+:[0-5]\d$/);
    for (const asset of [video.thumbnail, video.channelImage]) {
      expect(fs.existsSync(path.resolve(__dirname, '..', asset))).toBe(true);
    }
  }
});

test.each([1, 2, 3, 4, 5])('Home fills every row at %i columns', (columns) => {
  const grid = document.getElementById('video-grid');
  grid.style.setProperty('--columns', String(columns));
  window.dispatchEvent(new Event('preferenceschange'));
  const shelf = grid.querySelector('.shorts.shelf');
  const before = Array.from(grid.children).indexOf(shelf);
  const cards = grid.querySelectorAll('.video-preview');
  expect(cards).toHaveLength(window.videos.length);
  expect(before).toBe(2 * columns);
  expect((cards.length - before) % columns).toBe(0);
});
