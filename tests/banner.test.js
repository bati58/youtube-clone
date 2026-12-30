const loadPage = require('./load-page');
const profile = {
  id: 'default',
  name: 'Test channel',
  handle: 'test',
  bio: '',
  avatar: 'icons/guest.svg',
  banner: 'thumbnails/thumbnail-1.webp',
  bannerPosition: 25,
};
localStorage.setItem('profiles', JSON.stringify([profile]));
loadPage('index.html', '#channel');

const find = (selector) => document.querySelector(selector);

afterEach(() => {
  find('dialog[open]')?.close();
  jest.restoreAllMocks();
});

test('previewing or resetting the cover leaves the saved channel intact until Save', () => {
  const cover = find('.channel-banner img');
  expect(cover).toHaveAttribute('src', profile.banner);
  expect(cover.style.objectPosition).toContain('25%');
  find('.channel-banner button').click();
  const position = find('.banner-position input');
  position.value = '80';
  position.dispatchEvent(new Event('input'));
  expect(find('dialog .banner-image').style.objectPosition).toContain('80%');
  find('#reset-banner').click();
  expect(find('dialog .banner-image')).toHaveAttribute('src', 'icons/channel-banner.svg');
  find('dialog .modal-actions [type=button]').click();
  expect(window.profiles.current).toEqual(profile);
  expect(cover).toHaveAttribute('src', profile.banner);
});

test('changing the name keeps the banner and position, and resetting clears both', () => {
  const save = jest.spyOn(window.profiles, 'change').mockImplementation(() => {});
  window.account.editProfile();
  find('#display-name').value = 'Updated name';
  find('dialog [type=submit]').click();
  expect(save).toHaveBeenCalledWith('default', [{ ...profile, name: 'Updated name' }]);
  find('dialog').close();
  find('.channel-banner button').click();
  find('#reset-banner').click();
  find('dialog [type=submit]').click();
  const stored = save.mock.calls[1][1][0];
  expect(stored).not.toHaveProperty('banner');
  expect(stored).not.toHaveProperty('bannerPosition');
  expect(stored.avatar).toBe(profile.avatar);
});

test('an invalid upload reports a problem and preserves the previous banner', async () => {
  window.account.editProfile();
  const upload = find('#banner-input');
  Object.defineProperty(upload, 'files', {
    value: [new File(['text'], 'test.txt', { type: 'text/plain' })],
  });
  await upload.onchange();
  expect(find('.form-error')).toHaveTextContent('PNG, JPG or WebP');
  expect(find('dialog .banner-image')).toHaveAttribute('src', profile.banner);
  expect(find('dialog [type=submit]')).toBeEnabled();
});
