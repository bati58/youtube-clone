const loadPage = require('./load-page');
loadPage('index.html');

const find = (selector) => document.querySelector(selector);
const click = (selector) => find(selector).click();

afterEach(() => {
  window.ui.closePopover();
  find('dialog[open]')?.close();
});

test('the account menu shows the active profile and saves the selected appearance', () => {
  click('#account-button');
  expect(find('.account-identity')).toHaveTextContent('@pixelrootsstudio');
  click('[data-action="appearance"]');
  click('[data-value="dark"]');
  expect(document.documentElement).toHaveClass('dark');
  expect(localStorage.getItem('theme')).toBe('dark');
  expect(find('#account-main')).toBeVisible();
});

test('local profile handles must be unique even with different capitalization', () => {
  click('#account-button');
  click('[data-action="switch"]');
  click('[data-action="add"]');
  find('#display-name').value = 'New channel';
  find('#handle').value = '@PixelRootsStudio';
  click('.profile-form [type="submit"]');
  expect(find('.form-error')).toHaveTextContent('already in use');
  expect(window.profiles.all).toHaveLength(1);
});

test('pausing history stops both new visits and new search entries when selected', () => {
  click('#account-button');
  click('[data-action="data"]');
  const [watch, search] = document.querySelectorAll('#account-detail [role="switch"]');
  watch.click();
  search.click();
  window.library.recordVisit(window.videos[0]);
  find('#search-input').value = 'music';
  find('.search-form').dispatchEvent(new Event('submit', { cancelable: true }));
  expect(window.library.history()).toEqual([]);
  expect(window.library.readList('searches')).toEqual([]);
});

test('a new playlist can be created from a card and edited without losing the video', () => {
  const video = window.videos[0];
  window.collections.saveTo(video);
  click('.add-list');
  find('#playlist-name').value = 'Favorites';
  click('dialog .primary');
  const [playlist] = window.collections.lists();
  expect(playlist).toMatchObject({ name: 'Favorites', ids: [video.id] });
  window.collections.edit(playlist);
  find('#playlist-name').value = 'Favorites 2';
  click('dialog .primary');
  expect(window.collections.lists()).toEqual([{ ...playlist, name: 'Favorites 2' }]);
});
