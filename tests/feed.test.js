require('./load-page')('index.html');

const byId = (id) => document.getElementById(id);
const search = (query) => {
  byId('search-input').value = query;
  byId('search-input').dispatchEvent(new Event('input'));
};

test('filters the catalog by topic and handles empty results', () => {
  const topic = [...document.querySelectorAll('.chip')].find(
    (button) => button.textContent === 'Music'
  );
  topic.click();
  expect(topic).toHaveAttribute('aria-pressed', 'true');
  expect(document.querySelectorAll('.video-preview')).toHaveLength(8);
  expect(location.search).toBe('?topic=Music');
  search('no matching video');
  expect(byId('empty-state')).not.toHaveAttribute('hidden');
  search('Veritasium');
  expect(document.querySelectorAll('.video-preview')).toHaveLength(1);
  expect(byId('video-grid')).toHaveTextContent('Collatz');
  search('');
});

test('saving a video through the menu adds it to Watch later', () => {
  const first = window.videos[0];
  document.querySelector('.more-button').click();
  byId('video-menu').querySelector('[data-key="saved"]').click();
  expect(window.localStorage.getItem('saved:' + first.id)).toBe('1');
  window.history.pushState({}, '', '/index.html#later');
  window.dispatchEvent(new Event('hashchange'));
  expect(document.querySelectorAll('.video-preview')).toHaveLength(1);
  expect(byId('video-grid')).toHaveTextContent(first.title);
  document.querySelector('.more-button').click();
  byId('video-menu').querySelector('[data-key="saved"]').click();
  expect(document.querySelectorAll('.video-preview')).toHaveLength(0);
  search('');
});

test('theme is stored and the account menu closes with Escape', () => {
  byId('account-button').click();
  byId('theme-button').click();
  expect(document.documentElement).toHaveClass('dark');
  expect(window.localStorage.getItem('theme')).toBe('dark');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(byId('account-panel')).toHaveAttribute('hidden');
});

test('supports YouTube link formats and rejects unrelated sites', () => {
  const { youtubeId } = window.library;
  expect(youtubeId('https://youtu.be/WWXLD8vT2_4?si=x')).toBe('WWXLD8vT2_4');
  expect(youtubeId('https://www.youtube.com/shorts/VDprOBSMZzk')).toBe('VDprOBSMZzk');
  expect(youtubeId('https://notyoutube.com/watch?v=WWXLD8vT2_4')).toBeNull();
  expect(youtubeId('https://youtu.be/invalid')).toBeNull();
});
