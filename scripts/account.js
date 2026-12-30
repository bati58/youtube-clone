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
        <button class="icon-button" id="theme-button"></button>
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
  const quickTheme = byId('theme-button');
  function appearance() {
    const theme = library.read('theme', 'device');
    const dark = theme === 'dark' || (theme === 'device' && systemTheme.matches);
    document.documentElement.classList.toggle('dark', dark);
    quickTheme.innerHTML = icon(dark ? 'sun' : 'theme');
    quickTheme.title = dark ? 'Use light theme' : 'Use dark theme';
    quickTheme.setAttribute('aria-label', quickTheme.title);
    main.querySelector('[data-action="appearance"] span').textContent =
      'Appearance: ' + themes[theme];
    main.querySelector('[data-action="language"] span').textContent =
      'Voice search: ' + languages[library.read('voiceLanguage', 'en-US')];
  }
  quickTheme.onclick = () => {
    if (
      library.write('theme', document.documentElement.classList.contains('dark') ? 'light' : 'dark')
    )
      appearance();
  };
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

  function editProfile(adding = false) {
    const profile = adding
      ? { id: 'user-' + Date.now(), name: '', handle: '', bio: '', avatar: 'icons/guest.svg' }
      : current;
    const modal = ui.dialog(
      adding ? 'Add account' : 'Edit profile',
      `
      <p>This profile is stored in this browser.</p>
      <form class="profile-form">
        <div class="avatar-picker"><img class="avatar" alt="Profile picture">
          <label class="pill">Change picture<input type="file" class="visually-hidden" accept="image/png,image/jpeg,image/webp"></label>
        </div>
        <label for="display-name">Name</label>
        <input id="display-name" maxlength="50" required autofocus>
        <label for="handle">Handle</label>
        <input id="handle" maxlength="31" placeholder="@channel" required>
        <label for="profile-bio">Description</label>
        <textarea id="profile-bio" rows="3" maxlength="240" placeholder="Tell viewers about your channel"></textarea>
        <p class="form-error" role="alert"></p>
        <div class="modal-actions"><button class="pill" type="button">Cancel</button>
        <button type="submit" class="pill primary">${
          adding ? 'Create profile' : 'Save'
        }</button></div>
      </form>`
    );
    const name = byId('display-name');
    const handle = byId('handle');
    const bio = byId('profile-bio');
    const image = modal.querySelector('img');
    const error = modal.querySelector('.form-error');
    const submit = modal.querySelector('[type=submit]');
    let avatar = profile.avatar;
    name.value = profile.name;
    handle.value = profile.handle ? '@' + profile.handle : '';
    bio.value = profile.bio;
    image.src = avatar;
    modal.querySelector('[type=file]').onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      if (
        !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
        file.size > 1024 * 1024
      ) {
        error.textContent = 'Choose a PNG, JPG or WebP image under 1 MB.';
        return;
      }
      const reader = new FileReader();
      submit.disabled = true;
      reader.onload = () => {
        avatar = reader.result;
        image.src = avatar;
        error.textContent = '';
        submit.disabled = false;
      };
      reader.onerror = () => {
        error.textContent = 'Could not load this picture.';
        submit.disabled = false;
      };
      reader.readAsDataURL(file);
    };
    modal.querySelector('.modal-actions button').onclick = () => modal.close();
    modal.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      const username = handle.value.trim().replace(/^@/, '');
      if (!name.value.trim() || !/^[\p{L}\p{N}_.-]{3,30}$/u.test(username)) {
        error.textContent =
          'Enter a name and a 3–30 character handle using letters, numbers, periods, underscores or hyphens.';
        return;
      }
      const others = profiles.all.filter((p) => p.id !== profile.id);
      if (others.some((p) => p.handle.toLowerCase() === username.toLowerCase())) {
        error.textContent = 'That handle is already in use on this device.';
        return;
      }
      const updated = {
        id: profile.id,
        name: name.value.trim(),
        handle: username,
        bio: bio.value.trim(),
        avatar,
      };
      profiles.change(updated.id, [...others, updated]);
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
    add: () => editProfile(true),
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
