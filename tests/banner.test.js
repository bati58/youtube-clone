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

async function chooseImage(field, file) {
  const input = find('#' + field + '-input');
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  await input.onchange();
}

test('a failed upload cannot silently save the old image', async () => {
  const save = jest.spyOn(window.profiles, 'change').mockImplementation(() => {});
  window.account.editProfile();
  await chooseImage('banner', new File(['text'], 'test.txt', { type: 'text/plain' }));
  expect(find('#banner-error')).toHaveTextContent('PNG, JPG or WebP');
  expect(find('dialog .banner-image')).toHaveAttribute('src', profile.banner);
  expect(find('dialog [type=submit]')).toBeDisabled();
  find('.profile-form').dispatchEvent(new Event('submit', { cancelable: true }));
  expect(save).not.toHaveBeenCalled();
  find('#banner-error + button').click();
  expect(find('dialog [type=submit]')).toBeEnabled();
  find('dialog [type=submit]').click();
  expect(save).toHaveBeenCalledWith('default', [profile]);
});

test('resetting the banner leaves a failed picture upload visible and blocks Save', async () => {
  window.account.editProfile();
  await chooseImage('avatar', { type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 });
  await chooseImage('banner', { type: 'image/gif', size: 30 });
  find('#reset-banner').click();
  expect(find('#banner-error')).toBeEmptyDOMElement();
  expect(find('#avatar-error')).toBeVisible();
  expect(find('#avatar-error')).toHaveTextContent('10 MB');
  expect(find('.avatar-picker img')).toHaveAttribute('src', profile.avatar);
  expect(find('dialog [type=submit]')).toBeDisabled();
  find('#avatar-error + button').click();
  expect(find('dialog [type=submit]')).toBeEnabled();
});

test('You displays the saved banner position and profile picture', () => {
  window.history.pushState({}, '', '/index.html#library');
  window.dispatchEvent(new Event('hashchange'));
  expect(find('.library-shelf')).toBeInTheDocument();
  expect(find('.channel-banner img')).toHaveAttribute('src', profile.banner);
  expect(find('.channel-banner img').style.objectPosition).toContain('25%');
  expect(find('.profile-header img')).toHaveAttribute('src', profile.avatar);
  find('.channel-banner button').click();
  expect(find('dialog .banner-image')).toHaveAttribute('src', profile.banner);
});
