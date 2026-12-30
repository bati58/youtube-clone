const loadPage = require('./load-page');

localStorage.setItem('activeProfile', 'guest');
localStorage.setItem('history', '["v001"]');
localStorage.setItem('saved:v001', '1');
loadPage('index.html');

test('guest activity stays in the tab and leaves the original profile untouched', () => {
  const { library, collections, videos } = window;
  expect(library.history()).toEqual([]);
  expect(library.read('saved:v001')).toBe('');
  expect(document.getElementById('account-button')).toHaveTextContent('Sign in');
  library.recordVisit(videos[0]);
  collections.saveLater(videos[0]);
  expect(sessionStorage.getItem('profile:guest:history')).toEqual(JSON.stringify([videos[0].id]));
  expect(sessionStorage.getItem('profile:guest:saved:' + videos[0].id)).toBe('1');
  expect(localStorage.getItem('history')).toBe('["v001"]');
  expect(localStorage.getItem('saved:v001')).toBe('1');
  expect(localStorage.getItem('profile:guest:history')).toBeNull();
});

test('notifications reflect subscriptions made during this visit', () => {
  expect(document.querySelector('.no-notifications')).toBeInTheDocument();
  const video = window.videos[0];
  window.library.write('subscribed:' + video.author, '1');
  window.ui.updateChannels();
  expect(document.querySelector('.notification')).toHaveTextContent(video.author);
  expect(document.querySelector('.notifications-count')).toBeVisible();
  document.querySelector('#notifications-button').click();
  expect(document.querySelector('.notifications-count')).not.toBeVisible();
});
