window.account = (() => {
  const { ui, profiles, icon, library } = window;
  const { byId, toast } = ui;
  const { current, signedIn } = profiles;
  const button = byId('account-button');
  const panel = byId('account-panel');
  const themes = { device: 'Device theme', dark: 'Dark', light: 'Light' };
  const languages = {
    'en-US': 'English',
    'am-ET': 'Amharic',
    'om-ET': 'Afaan Oromo',
    'fr-FR': 'French',
    'es-ES': 'Spanish',
  };
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const onWatch = document.body.classList.contains('watch-page');

  function row(name, label, action, next = false) {
    const content = icon(name) + '<span>' + label + '</span>' + (next ? icon('next') : '');
    if (action.startsWith('https://'))
      return `<a class="account-row" href="${action}" target="_blank" rel="noopener">${content}${icon(
        'open'
      )}</a>`;
    if (action.startsWith('#'))
      return `<a class="account-row" href="index.html${action}">${content}</a>`;
    return `<button class="account-row" data-action="${action}">${content}</button>`;
  }

  if (!signedIn) {
    button.className = 'pill sign-in';
    button.setAttribute('aria-label', 'Sign in to a local profile');
    button.innerHTML = icon('user') + 'Sign in';
  }
  button.title = signedIn ? current.name : 'Sign in';
  panel.innerHTML = `
    <div id="account-main">
      <div class="account-identity">
        <img class="avatar" alt="">
        <div><strong></strong><span></span><a href="index.html#channel">View your channel</a></div>
      </div>
      <div class="account-group">
        ${signedIn ? row('edit', 'Edit profile', 'edit') : ''}
        ${row('switch', signedIn ? 'Switch account' : 'Choose a profile', 'switch', true)}
        ${signedIn ? row('logout', 'Sign out', 'signout') : ''}
      </div>
      <div class="account-group">
        ${row('studio', 'YouTube Studio', 'https://studio.youtube.com/')}
        ${row('purchases', 'Purchases and memberships', 'https://www.youtube.com/paid_memberships')}
      </div>
      <div class="account-group">
        ${row('privacy', 'Your data in YouTube', 'data', true)}
        ${row('theme', 'Appearance', 'appearance', true)}
        ${row('globe', 'Voice search', 'language', true)}
        ${row('keyboard', 'Keyboard shortcuts', 'shortcuts')}
      </div>
      <div class="account-group">
        ${row('settings', 'Settings', 'settings', true)}
        ${row('help', 'Help', 'https://support.google.com/youtube/')}
        ${row('feedback', 'Send feedback', 'https://github.com/bati58/youtube-clone/issues/new')}
      </div>
    </div>
    <div id="account-detail" hidden></div>`;
  const main = byId('account-main');
  const detail = byId('account-detail');
  const identity = main.querySelector('.account-identity');
  identity.querySelector('img').src = current.avatar;
  identity.querySelector('strong').textContent = current.name;
  identity.querySelector('span').textContent = signedIn ? '@' + current.handle : 'Guest session';
  identity.querySelector('a').hidden = !signedIn;

  const sync = document.createElement('button');
  sync.id = 'sync-button';
  sync.className = 'account-row';
  sync.innerHTML = icon('sync') + 'Sync to GitHub';
  if (onWatch) sync.onclick = () => location.assign('index.html#sync');

  function appearance() {
    const theme = library.read('theme', 'device');
    const dark = theme === 'dark' || (theme === 'device' && systemTheme.matches);
    document.documentElement.classList.toggle('dark', dark);
    main.querySelector('[data-action="appearance"] span').textContent =
      'Appearance: ' + themes[theme];
    main.querySelector('[data-action="language"] span').textContent =
      'Voice search: ' + languages[library.read('voiceLanguage', 'en-US')];
  }
  systemTheme.addEventListener('change', appearance);
  appearance();

  let source;
  function goBack() {
    main.hidden = false;
    detail.hidden = true;
    panel.scrollTop = 0;
    if (!panel.hidden) source?.focus({ preventScroll: true });
  }
  panel.addEventListener('panelclose', goBack);
  function show(title, html) {
    main.hidden = true;
    detail.hidden = false;
    detail.innerHTML = `<div class="detail-title"><button aria-label="Back to account" class="icon-button" data-action="back">${icon(
      'back'
    )}</button>${title}</div>${html}`;
    panel.scrollTop = 0;
    detail.querySelector('button').focus({ preventScroll: true });
  }

  function switchAccount() {
    show(
      'Accounts',
      `<p class="account-note">Profiles on this browser</p>
      <div class="local-profiles"></div>
      <div class="account-group">${row('add', 'Add account', 'add')}</div>`
    );
    const list = detail.querySelector('.local-profiles');
    for (const profile of profiles.all) {
      const item = document.createElement('button');
      item.className = 'account-row profile-option';
      item.innerHTML = '<img class="avatar" alt=""><span><strong></strong><small></small></span>';
      item.querySelector('img').src = profile.avatar;
      item.querySelector('strong').textContent = profile.name;
      item.querySelector('small').textContent = '@' + profile.handle;
      if (profile.id === current.id) {
        item.insertAdjacentHTML('beforeend', icon('check'));
        item.setAttribute('aria-current', 'true');
      }
      item.onclick = () => (profile.id === current.id ? goBack() : profiles.change(profile.id));
      list.append(item);
    }
  }

  const imageLimitMB = 10;

  // Size local uploads for display before storing them with the profile.
  async function readPicture(file, banner) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      throw new Error('Choose a PNG, JPG or WebP image.');
    }
    if (file.size > imageLimitMB * 1024 * 1024) {
      throw new Error(`This file is too large. Choose an image up to ${imageLimitMB} MB.`);
    }
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(
        1,
        (banner ? 1920 : 360) / image.naturalWidth,
        (banner ? 1080 : 360) / image.naturalHeight
      );
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const picture = canvas.toDataURL('image/webp', 0.88);
      if (!picture.startsWith('data:image/')) throw new Error();
      return picture;
    } catch {
      throw new Error('Could not read this picture. Try a different image.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function uploadError(field, label) {
    return `<div class="upload-error" hidden>
      <p id="${field}-error" role="alert"></p>
      <button type="button" class="pill">Keep current ${label}</button>
    </div>`;
  }

  function editProfile(mode = 'edit') {
    const adding = mode === 'add';
    const bannerOnly = mode === 'banner';
    const draft = adding
      ? { id: 'user-' + Date.now(), name: '', handle: '', bio: '', avatar: 'icons/guest.svg' }
      : { ...current };
    const details = `
        <div class="avatar-picker"><img class="avatar" alt="Profile picture">
          <label class="pill">Change picture<input id="avatar-input" type="file" class="visually-hidden" accept="image/png,image/jpeg,image/webp" aria-describedby="avatar-error"></label>
        </div>
        ${uploadError('avatar', 'picture')}
        <label for="display-name">Name</label>
        <input id="display-name" maxlength="50" required autofocus>
        <label for="handle">Handle</label>
        <input id="handle" maxlength="31" placeholder="@channel" required>
        <label for="profile-bio">Description</label>
        <textarea id="profile-bio" rows="3" maxlength="240" placeholder="Tell viewers about your channel"></textarea>`;
    const modal = ui.dialog(
      bannerOnly ? 'Channel banner' : adding ? 'Add account' : 'Edit profile',
      `<p>Changes are saved in this browser for this site only.</p>
      <p>PNG, JPG or WebP up to ${imageLimitMB} MB per image.</p>
      <form class="profile-form">
        <img class="banner-image" alt="Channel banner preview">
        <div class="banner-actions">
          <label class="pill">${icon('camera')}<span></span>
            <input id="banner-input" type="file" class="visually-hidden" accept="image/png,image/jpeg,image/webp" aria-describedby="banner-error">
          </label>
          <button type="button" class="pill" id="reset-banner">Reset</button>
        </div>
        ${uploadError('banner', 'banner')}
        <label class="banner-position">Vertical position<input type="range" min="0" max="100"></label>
        ${bannerOnly ? '' : details}
        <p class="form-error" role="alert"></p>
        <div class="modal-actions"><button class="pill" type="button">Cancel</button>
        <button type="submit" class="pill primary">${
          adding ? 'Create profile' : 'Save'
        }</button></div>
      </form>`
    );
    if (bannerOnly) modal.classList.add('banner-dialog');
    const error = modal.querySelector('.form-error');
    const submit = modal.querySelector('[type=submit]');
    const preview = modal.querySelector('.banner-image');
    const reset = byId('reset-banner');
    const position = modal.querySelector('.banner-position input');
    const avatar = modal.querySelector('.avatar');
    if (!bannerOnly) {
      byId('display-name').value = draft.name;
      byId('handle').value = draft.handle ? '@' + draft.handle : '';
      byId('profile-bio').value = draft.bio;
      avatar.src = draft.avatar;
    }
    function renderBanner() {
      profiles.showBanner(preview, draft);
      modal.querySelector('.banner-actions span').textContent = draft.banner
        ? 'Change banner'
        : 'Add banner';
      reset.hidden = position.parentElement.hidden = !draft.banner;
      position.value = draft.bannerPosition ?? 50;
    }
    renderBanner();
    position.oninput = () => {
      draft.bannerPosition = position.valueAsNumber;
      preview.style.objectPosition = 'center ' + draft.bannerPosition + '%';
    };
    const uploads = modal.querySelectorAll('[type=file]');
    function updateSubmit() {
      submit.disabled = !!modal.querySelector('[type=file]:disabled, .upload-error:not([hidden])');
    }
    function clearUploadError(input) {
      const message = byId(input.getAttribute('aria-describedby'));
      message.textContent = '';
      message.parentElement.hidden = true;
      updateSubmit();
    }
    reset.onclick = () => {
      delete draft.banner;
      delete draft.bannerPosition;
      clearUploadError(byId('banner-input'));
      renderBanner();
      byId('banner-input').focus();
    };
    for (const input of uploads) {
      const message = byId(input.getAttribute('aria-describedby'));
      const keep = message.parentElement.querySelector('button');
      keep.onclick = () => {
        clearUploadError(input);
        input.focus();
      };
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        const banner = input.id === 'banner-input';
        input.value = '';
        const controls = [reset, ...uploads];
        controls.forEach((control) => (control.disabled = true));
        clearUploadError(input);
        try {
          const picture = await readPicture(file, banner);
          if (banner) {
            draft.banner = picture;
            draft.bannerPosition = 50;
            renderBanner();
          } else {
            draft.avatar = picture;
            avatar.src = picture;
          }
        } catch (err) {
          message.textContent = err.message;
          message.parentElement.hidden = false;
          keep.focus();
        } finally {
          controls.forEach((control) => (control.disabled = false));
          updateSubmit();
        }
      };
    }
    modal.querySelector('.modal-actions button').onclick = () => modal.close();
    modal.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      if (!bannerOnly) {
        draft.name = byId('display-name').value.trim();
        draft.handle = byId('handle').value.trim().replace(/^@/, '');
        draft.bio = byId('profile-bio').value.trim();
        if (!draft.name || !/^[\p{L}\p{N}_.-]{3,30}$/u.test(draft.handle)) {
          error.textContent =
            'Enter a name and a 3–30 character handle using letters, numbers, periods, underscores or hyphens.';
          return;
        }
        if (
          profiles.all.some(
            (p) => p.id !== draft.id && p.handle.toLowerCase() === draft.handle.toLowerCase()
          )
        ) {
          error.textContent = 'That handle is already in use on this device.';
          return;
        }
      }
      const list = adding
        ? [...profiles.all, draft]
        : profiles.all.map((p) => (p.id === draft.id ? draft : p));
      if (profiles.change(draft.id, list) === false) {
        error.textContent =
          'Could not save this profile. Try a smaller image or free up browser storage.';
      }
    };
  }

  function choose(title, choices, key, defaultValue) {
    const value = library.read(key, defaultValue);
    show(
      title,
      '<div class="account-group">' +
        Object.entries(choices)
          .map(
            ([id, label]) =>
              `<button class="account-row option" aria-pressed="${
                id === value
              }" data-value="${id}">${icon('check')}${label}</button>`
          )
          .join('') +
        '</div>'
    );
    for (const option of detail.querySelectorAll('[data-value]')) {
      option.onclick = () => {
        if (library.write(key, option.dataset.value)) {
          appearance();
          goBack();
        }
      };
    }
  }

  function clearHistory(key) {
    const type = key === 'history' ? 'watch' : 'search';
    ui.confirmAction(
      'Clear ' + type + ' history?',
      'This will remove all ' + type + ' history from this profile on this browser.',
      'Clear history',
      () => {
        const cleared = key === 'history' ? library.removeHistory() : library.write(key, '[]');
        if (!cleared) return;
        if (key === 'history') window.dispatchEvent(new Event('preferenceschange'));
        toast('History cleared');
      }
    );
  }

  function toggle(label, key, defaultValue) {
    const option = document.createElement('button');
    option.className = 'account-row preference';
    option.setAttribute('role', 'switch');
    option.textContent = label;
    const render = () =>
      option.setAttribute('aria-checked', String(library.read(key, defaultValue) === '1'));
    option.onclick = () => {
      const enabled = library.read(key, defaultValue) !== '1';
      if (!library.write(key, enabled ? '1' : '0')) return;
      render();
      if (key === 'showBadge') ui.updateChannels();
      window.dispatchEvent(new Event('preferenceschange'));
    };
    render();
    detail.append(option);
  }

  function settings() {
    show('Settings', '<p class="account-note">Playback and notifications</p>');
    toggle('Show watch progress', 'showProgress', '1');
    toggle('Show notification badge', 'showBadge', '1');
    toggle('Show Shorts on Home', 'showShorts', '1');
    detail.insertAdjacentHTML(
      'beforeend',
      '<div class="account-group">' +
        row('history', 'Watch history', '#history') +
        row('playlists', 'Playlists', '#playlists') +
        '</div>'
    );
    if (signedIn) detail.append(sync);
  }

  function data() {
    show(
      'Your data in YouTube',
      '<p class="account-note">Changes apply to this local profile.</p>'
    );
    toggle('Pause watch history', 'pauseHistory', '0');
    toggle('Pause search history', 'pauseSearch', '0');
    detail.insertAdjacentHTML(
      'beforeend',
      '<div class="account-group">' +
        row('history', 'Manage watch history', '#history') +
        row('trash', 'Clear watch history', 'clearHistory') +
        row('trash', 'Clear search history', 'clearSearch') +
        '</div>'
    );
  }

  function shortcuts() {
    const keys = [
      ['/', 'Search'],
      ['Esc', 'Close menu or dialog'],
      ['T', 'Toggle theater mode'],
      ['↑ / ↓', 'Previous or next Short'],
      ['?', 'Keyboard shortcuts'],
    ];
    ui.dialog(
      'Keyboard shortcuts',
      '<dl class="shortcut-list">' +
        keys
          .map(([key, label]) => `<div><dt>${label}</dt><dd><kbd>${key}</kbd></dd></div>`)
          .join('') +
        '</dl>'
    );
  }

  const actions = {
    back: goBack,
    add: () => editProfile('add'),
    edit: () => editProfile(),
    signout: () => profiles.change('guest'),
    switch: switchAccount,
    shortcuts,
    data,
    settings,
    clearHistory: () => clearHistory('history'),
    clearSearch: () => clearHistory('searches'),
    appearance: () => choose('Appearance', themes, 'theme', 'device'),
    language: () => choose('Voice search language', languages, 'voiceLanguage', 'en-US'),
  };
  button.onclick = () => {
    ui.showPopover(button);
    if (!signedIn && !panel.hidden) switchAccount();
  };
  byId('nav-settings').onclick = (event) => {
    event.stopPropagation();
    ui.showPopover(button);
    settings();
  };
  panel.addEventListener('click', (event) => {
    const item = event.target.closest('[data-action]');
    if (!item) return;
    if (main.contains(item)) source = item;
    actions[item.dataset.action]();
  });
  document.addEventListener('keydown', (event) => {
    if (
      event.target.matches?.('input,textarea') ||
      document.querySelector('dialog[open], .modal[aria-hidden="false"]')
    )
      return;
    if (event.key === '?') shortcuts();
    if (panel.hidden || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const items = [...panel.querySelectorAll('a[href],button')].filter(
      (el) => !el.closest('[hidden]')
    );
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
        ? items.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next].focus();
  });
  // Keep the sync action mounted so the home-page form can bind it once.
  detail.append(sync);
  function showProfiles() {
    if (panel.hidden) ui.showPopover(button);
    switchAccount();
  }
  return { editProfile, clearHistory, showProfiles };
})();
