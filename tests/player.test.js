const loadPage = require('./load-page');

test('playback resumes, tracks progress and respects cleared history on another profile', () => {
  const profile = {
    id: 'second',
    name: 'Second profile',
    handle: 'second',
    avatar: 'icons/guest.svg',
    bio: '',
  };
  localStorage.setItem('profiles', JSON.stringify([{ id: 'default' }, profile]));
  localStorage.setItem('activeProfile', profile.id);
  localStorage.setItem('resume:v001', '8');
  localStorage.setItem('profile:second:resume:v001', '24');
  sessionStorage.setItem('profile:second:queue', '["v001","v002"]');
  let stateChange;
  window.YT = {
    Player: function (frame, options) {
      stateChange = options.events.onStateChange;
      this.getDuration = () => 120;
      this.getCurrentTime = () => 36;
    },
  };
  loadPage('watch.html', '?id=v001&queue=1');
  const source = new URL(document.querySelector('#youtube-player').src);
  expect(source.searchParams.get('start')).toBe('24');
  expect(window.collections.nextVideo().id).toBe('v002');
  stateChange({ data: 2 });
  expect(window.library.read('progress:v001')).toBe('30');
  expect(window.library.read('resume:v001')).toBe('36');
  window.account.clearHistory('history');
  document.querySelector('dialog .primary').click();
  stateChange({ data: 2 });
  expect(window.library.history()).toEqual([]);
  expect(window.library.read('progress:v001')).toBe('');
  expect(window.library.read('resume:v001')).toBe('');
  expect(localStorage.getItem('resume:v001')).toBe('8');
});
