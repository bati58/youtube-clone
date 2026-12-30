window.ui = (() => {
  const { icon, library, videos } = window;
  const byId = (id) => document.getElementById(id);
  const watching = document.body.classList.contains('watch-page');
  const mainLinks = [
    ['home', 'Home'],
    ['shorts', 'Shorts'],
    ['subscriptions', 'Subscriptions'],
  ];
  const personalLinks = [
    ['history', 'History'],
    ['playlists', 'Playlists'],
    ['videos', 'Your videos'],
    ['later', 'Watch later'],
    ['liked', 'Liked videos'],
  ];
  const exploreLinks = [
    ['explore', 'Trending'],
    ['music', 'Music'],
    ['learning', 'Courses'],
  ];
  const sections = Object.fromEntries([
    ...mainLinks,
    ...personalLinks,
    ...exploreLinks,
    ['library', 'You'],
  ]);
  const avatar = '<img class="avatar" src="channel-pictures/mychannel.png" alt="" />';
  const channelUrl = (name) => 'index.html?channel=' + encodeURIComponent(name);

  function navLink([section, label]) {
    return `<a class="sidebar-link" data-section="${section}" href="index.html#${section}">
      ${icon(section)}<span>${label}</span></a>`;
  }

  byId('site-navigation').innerHTML = `
    <header class="header">
      <div class="left-section">
        <button class="icon-button" id="menu-button" aria-label="Toggle menu" aria-controls="sidebar">${icon(
          'menu'
        )}</button>
        <a class="brand" href="index.html" aria-label="YouTube Home"><img src="icons/youtube-logo.svg" alt="YouTube" /></a>
      </div>
      <div class="middle-section">
        <button class="icon-button" id="search-back" aria-label="Close search">${icon(
          'back'
        )}</button>
        <form class="search-form" role="search" action="index.html">
          <input id="search-input" type="search" name="q" autocomplete="off" aria-label="Search" placeholder="Search" />
          <button class="search-button" aria-label="Search" title="Search">${icon(
            'search'
          )}</button>
        </form>
        <button class="icon-button voice-search-button" aria-label="Search with your voice" title="Search with your voice">${icon(
          'mic'
        )}</button>
      </div>
      <div class="right-section">
        <button class="icon-button" id="search-open" aria-label="Open search">${icon(
          'search'
        )}</button>
        <button id="create-button" class="pill" aria-label="Create">${icon(
          'add'
        )}<span>Create</span></button>
        <button class="icon-button" id="notifications-button" aria-label="Notifications" aria-controls="notifications-panel" aria-expanded="false">
          ${icon('bell')}<span class="notifications-count">3</span>
        </button>
        <button class="icon-button" id="account-button" aria-label="Account" aria-controls="account-panel" aria-expanded="false">${avatar}</button>
      </div>
    </header>
    <div class="scrim" hidden></div>
    <nav class="sidebar" id="sidebar" aria-label="Primary">
      <div class="nav-group">
        ${mainLinks.map(navLink).join('')}
        <a class="sidebar-link mini-you" data-section="library" href="index.html#library">${icon(
          'user'
        )}<span>You</span></a>
      </div>
      <div class="nav-group">
        <a class="group-title" data-section="library" href="index.html#library">You ${icon(
          'next'
        )}</a>
        ${personalLinks.map(navLink).join('')}
      </div>
      <div class="nav-group" id="channel-list"></div>
      <div class="nav-group">
        <h2 class="group-title">Explore</h2>
        ${exploreLinks.map(navLink).join('')}
      </div>
    </nav>
    <nav class="bottom-nav" aria-label="Mobile">
      ${mainLinks.slice(0, 2).map(navLink).join('')}
      <button id="mobile-create" class="icon-button" aria-label="Create">${icon('add')}</button>
      ${navLink(mainLinks[2])}
      <a class="sidebar-link" data-section="library" href="index.html#library">${avatar}<span>You</span></a>
    </nav>
    <section class="popover" id="notifications-panel" aria-label="Notifications" hidden>
      <div class="popover-heading">Notifications<button class="icon-button" id="notifications-close" aria-label="Close notifications">${icon(
        'close'
      )}</button></div>
      <div id="notifications-list"></div>
    </section>
    <section class="popover" id="account-panel" aria-label="Account" hidden>
      <div class="popover-heading">${avatar}Your account</div>
      <a href="index.html#videos">${icon('videos')}Your videos</a>
      <a href="index.html#history">${icon('history')}History</a>
      <button id="theme-button">${icon('theme')}Dark theme<span role="presentation"></span></button>
      <button id="sync-button">${icon('sync')}Sync to GitHub</button>
    </section>
    `;
  byId('site-navigation').insertAdjacentHTML(
    'afterend',
    '<div class="toast" id="toast" role="status"></div>'
  );

  let toastTimer;
  function toast(message) {
    const el = byId('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  function theme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    byId('theme-button').setAttribute('aria-pressed', String(dark));
  }
  theme(library.read('theme') === 'dark');
  byId('theme-button').onclick = () => {
    const dark = !document.documentElement.classList.contains('dark');
    theme(dark);
    library.write('theme', dark ? 'dark' : 'light');
  };

  function channelLink(video) {
    const link = document.createElement('a');
    link.href = channelUrl(video.author);
    link.className = 'sidebar-link';
    const img = new Image();
    img.src = video.channelImage;
    img.alt = '';
    img.className = 'avatar';
    const name = document.createElement('span');
    name.textContent = video.author;
    link.append(img, name);
    return link;
  }

  const notifications = ['v002', 'v010', 'v001'].map((id) =>
    videos.find((video) => video.id === id)
  );
  const badge = document.querySelector('.notifications-count');
  badge.hidden = library.read('notificationsSeen') === '1';
  for (const video of notifications) {
    const link = channelLink(video);
    link.className = 'notification';
    link.href = 'watch.html?id=' + video.id;
    link.querySelector('span').textContent = video.author + ' uploaded ' + video.title;
    const image = new Image();
    image.src = video.thumbnail;
    image.alt = '';
    link.append(image);
    byId('notifications-list').append(link);
  }

  function updateChannels() {
    const list = byId('channel-list');
    const channels = library.subscriptions();
    list.hidden = !channels.length;
    list.innerHTML =
      '<a class="group-title" href="index.html#subscriptions">Subscriptions ' +
      icon('next') +
      '</a>';
    for (const video of channels) {
      const link = channelLink(video);
      if (notifications.includes(video) && !badge.hidden) link.classList.add('unread');
      if (!watching && new URLSearchParams(location.search).get('channel') === video.author) {
        link.setAttribute('aria-current', 'page');
      }
      list.append(link);
    }
  }
  updateChannels();

  const menuButton = byId('menu-button');
  const scrim = document.querySelector('.scrim');
  const compact = window.matchMedia('(max-width: 1179px)');
  function syncSidebar() {
    const drawer = document.body.classList.contains('sidebar-open');
    const small = compact.matches || watching;
    document.body.classList.toggle(
      'mini',
      !drawer && (small || document.body.classList.contains('sidebar-collapsed'))
    );
    menuButton.setAttribute('aria-expanded', String(!document.body.classList.contains('mini')));
    scrim.hidden = !drawer;
    byId('main-content').inert = drawer;
  }
  function closeDrawer() {
    if (document.body.classList.contains('sidebar-open')) {
      document.body.classList.remove('sidebar-open');
      menuButton.focus();
    }
    syncSidebar();
  }
  menuButton.onclick = () => {
    document.body.classList.toggle(
      compact.matches || watching ? 'sidebar-open' : 'sidebar-collapsed'
    );
    syncSidebar();
  };
  scrim.onclick = closeDrawer;
  byId('sidebar').addEventListener('click', (event) => {
    if (event.target.closest('a')) closeDrawer();
  });
  compact.addEventListener('change', closeDrawer);
  syncSidebar();

  let activeButton;
  function closePopover(restoreFocus = false) {
    if (!activeButton) return;
    byId(activeButton.getAttribute('aria-controls')).hidden = true;
    activeButton.setAttribute('aria-expanded', 'false');
    if (restoreFocus) activeButton.focus();
    activeButton = null;
  }
  function showPopover(button) {
    const same = activeButton === button;
    closePopover();
    if (same) return;
    closeDrawer();
    const panel = byId(button.getAttribute('aria-controls'));
    activeButton = button;
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    panel.querySelector('button, a')?.focus({ preventScroll: true });
  }

  byId('account-button').onclick = () => showPopover(byId('account-button'));
  byId('notifications-button').onclick = () => {
    showPopover(byId('notifications-button'));
    badge.hidden = true;
    library.write('notificationsSeen', '1');
    updateChannels();
  };
  byId('notifications-close').onclick = () => closePopover(true);
  document.addEventListener('click', (event) => {
    if (!activeButton || activeButton.contains(event.target)) return;
    if (
      event.target.closest('a') ||
      !byId(activeButton.getAttribute('aria-controls')).contains(event.target)
    )
      closePopover();
  });

  const search = byId('search-input');
  const form = document.querySelector('.search-form');
  function openSearch() {
    closeDrawer();
    document.body.classList.add('searching');
    search.focus();
  }
  function closeSearch() {
    document.body.classList.remove('searching');
    search.blur();
  }
  byId('search-open').onclick = openSearch;
  byId('search-back').onclick = closeSearch;
  form.addEventListener('submit', closeSearch);
  document.addEventListener('keydown', (event) => {
    if (document.querySelector('.modal[aria-hidden="false"]')) return;
    if (event.key === 'Escape') {
      if (activeButton) return closePopover(true);
      closeSearch();
      closeDrawer();
    }
    if (
      event.key === '/' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.target.matches?.('input, textarea')
    ) {
      event.preventDefault();
      openSearch();
    }
  });

  document.querySelector('.voice-search-button').onclick = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return toast('Voice search is unavailable in this browser.');
    const recognition = new Speech();
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      search.value = event.results[0][0].transcript;
      form.requestSubmit();
    };
    recognition.onerror = () => toast('Voice search failed. Try again.');
    recognition.start();
    toast('Listening…');
  };

  byId('mobile-create').onclick = () => byId('create-button').click();
  if (watching) {
    byId('create-button').onclick = () => location.assign('index.html#create');
    byId('sync-button').onclick = () => location.assign('index.html#sync');
  }
  return {
    byId,
    sections,
    channelUrl,
    updateChannels,
    closeDrawer,
    closePopover,
    showPopover,
    toast,
  };
})();
