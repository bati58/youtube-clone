window.ui = (() => {
  const { icon, library, videos, profiles } = window;
  const byId = (id) => document.getElementById(id);
  const watching = document.body.classList.contains('watch-page');
  const mobile = matchMedia('(max-width: 790px), (max-width: 1000px) and (max-height: 500px)');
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
    ['channel', 'Your channel'],
  ]);
  const avatar = '<img class="avatar own-avatar" alt="" />';
  const channelUrl = (name) => 'index.html?channel=' + encodeURIComponent(name);

  function navLink([section, label]) {
    return `<a class="sidebar-link" data-section="${section}" href="index.html#${section}">
      ${icon(section === 'channel' ? 'user' : section)}<span>${label}</span></a>`;
  }

  function groupHeader(title, id, section) {
    const link = section
      ? `<a data-section="${section}" href="index.html#${section}">${title}</a>`
      : '';
    return `<h2 class="group-title">${link}
      <button class="group-toggle" aria-label="${title} submenu" aria-controls="${id}">
        ${section ? '' : title}${icon('next')}
      </button>
    </h2>`;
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
          <input id="search-input" maxlength="160" type="search" name="q" autocomplete="off" enterkeyhint="search" aria-label="Search" placeholder="Search" />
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
        ${groupHeader('You', 'personal-links', 'library')}
        <div id="personal-links">
          ${profiles.signedIn ? navLink(['channel', 'Your channel']) : ''}
          ${personalLinks.map(navLink).join('')}
        </div>
      </div>
      <div class="nav-group">
        ${groupHeader('Subscriptions', 'channel-list', 'subscriptions')}
        <div id="channel-list"></div>
      </div>
      <div class="nav-group">
        ${groupHeader('Explore', 'explore-links')}
        <div id="explore-links">${exploreLinks.map(navLink).join('')}</div>
      </div>
      <div class="nav-group more-services">
        ${groupHeader('More from YouTube', 'service-links')}
        <div id="service-links">
          <a class="sidebar-link" href="https://www.youtube.com/premium" target="_blank" rel="noopener"><img src="icons/favicon.svg" alt="">YouTube Premium</a>
          <a class="sidebar-link" href="https://studio.youtube.com/" target="_blank" rel="noopener">${icon(
            'studio'
          )}YouTube Studio</a>
          <a class="sidebar-link" href="https://music.youtube.com/" target="_blank" rel="noopener"><img src="icons/youtube-music.svg" alt="">YouTube Music</a>
        </div>
      </div>
      <div class="nav-group">
        <button class="sidebar-link" id="nav-settings">${icon('settings')}Settings</button>
        <a class="sidebar-link" href="https://support.google.com/youtube/" target="_blank" rel="noopener">${icon(
          'help'
        )}Help</a>
        <a class="sidebar-link" href="https://github.com/bati58/youtube-clone/issues/new" target="_blank" rel="noopener">${icon(
          'feedback'
        )}Send feedback</a>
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
    <div id="popover-backdrop" hidden></div>
    <section class="popover" id="account-panel" aria-label="Account" hidden></section>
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

  for (const image of document.querySelectorAll('.own-avatar')) image.src = profiles.current.avatar;

  function dialog(title, markup) {
    closeDrawer();
    closePopover(true);
    const modal = document.createElement('dialog');
    modal.className = 'dialog sheet';
    modal.setAttribute('aria-label', title);
    modal.innerHTML = `<button class="icon-button modal-close" aria-label="Close">${icon(
      'close'
    )}</button>
      <h2></h2>${markup}`;
    modal.querySelector('h2').textContent = title;
    document.body.append(modal);
    modal.addEventListener('close', () => modal.remove());
    modal.querySelector('.modal-close').onclick = () => modal.close();
    modal.addEventListener('click', (event) => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        modal.close();
    });
    modal.showModal();
    return modal;
  }

  function confirmAction(title, description, action, callback) {
    const modal = dialog(
      title,
      '<p></p><div class="modal-actions"><button class="pill">Cancel</button><button class="pill primary"></button></div>'
    );
    modal.querySelector('p').textContent = description;
    modal.querySelector('.pill').onclick = () => modal.close();
    const button = modal.querySelector('.primary');
    button.textContent = action;
    button.onclick = () => {
      modal.close();
      callback();
    };
  }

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

  const badge = document.querySelector('.notifications-count');
  function updateNotifications() {
    const notifications = videos.filter(library.subscribed).slice(0, 3);
    const list = byId('notifications-list');
    list.replaceChildren();
    badge.textContent = String(notifications.length);
    badge.hidden =
      !notifications.length ||
      library.read('notificationsSeen') === '1' ||
      library.read('showBadge') === '0';
    if (!notifications.length)
      list.innerHTML = '<p class="no-notifications">Subscribe to channels to see updates here.</p>';
    for (const video of notifications) {
      const link = channelLink(video);
      link.className = 'notification';
      link.href = 'watch.html?id=' + video.id;
      link.querySelector('span').textContent = video.author + ' uploaded ' + video.title;
      const image = new Image();
      image.src = video.thumbnail;
      image.alt = '';
      link.append(image);
      list.append(link);
    }
    return notifications;
  }

  for (const toggle of document.querySelectorAll('.group-toggle')) {
    const submenu = byId(toggle.getAttribute('aria-controls'));
    const key = 'sidebar:' + submenu.id;
    const setExpanded = (expanded) => {
      submenu.hidden = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.title = (expanded ? 'Collapse ' : 'Expand ') + toggle.getAttribute('aria-label');
    };
    setExpanded(library.read(key, '1') === '1');
    toggle.onclick = () => {
      setExpanded(submenu.hidden);
      library.write(key, submenu.hidden ? '0' : '1');
    };
  }

  let expandedChannels = false;
  function updateChannels() {
    const notifications = updateNotifications();
    const list = byId('channel-list');
    const channels = library.subscriptions();
    list.parentElement.hidden = !channels.length;
    list.replaceChildren();
    for (const video of expandedChannels ? channels : channels.slice(0, 5)) {
      const link = channelLink(video);
      if (notifications.includes(video) && !badge.hidden) link.classList.add('unread');
      if (!watching && new URLSearchParams(location.search).get('channel') === video.author) {
        link.setAttribute('aria-current', 'page');
      }
      list.append(link);
    }
    if (channels.length > 5) {
      const toggle = document.createElement('button');
      toggle.className = 'sidebar-link';
      toggle.setAttribute('aria-expanded', String(expandedChannels));
      toggle.innerHTML = icon('down') + (expandedChannels ? 'Show less' : 'Show more');
      toggle.onclick = () => {
        expandedChannels = !expandedChannels;
        updateChannels();
        list.lastElementChild.focus({ preventScroll: true });
      };
      list.append(toggle);
    }
  }
  updateChannels();

  const menuButton = byId('menu-button');
  const exploreButton = byId('explore-button');
  if (exploreButton) {
    exploreButton.innerHTML = icon('compass');
    exploreButton.onclick = () => menuButton.click();
  }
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
    exploreButton?.setAttribute('aria-expanded', String(drawer));
    scrim.hidden = !drawer;
    byId('main-content').inert = drawer || document.body.classList.contains('modal-open');
  }
  function closeDrawer() {
    const wasOpen = document.body.classList.contains('sidebar-open');
    document.body.classList.remove('sidebar-open');
    syncSidebar();
    if (wasOpen) {
      const trigger = exploreButton?.offsetWidth ? exploreButton : menuButton;
      trigger.focus({ preventScroll: true });
    }
  }
  menuButton.onclick = () => {
    if (document.body.classList.contains('sidebar-open')) return closeDrawer();
    document.body.classList.toggle(
      compact.matches || watching ? 'sidebar-open' : 'sidebar-collapsed'
    );
    syncSidebar();
    if (document.body.classList.contains('sidebar-open')) {
      byId('sidebar').querySelector('a').focus({ preventScroll: true });
    }
  };
  scrim.onclick = closeDrawer;
  byId('sidebar').addEventListener('click', (event) => {
    if (event.target.closest('a')) closeDrawer();
  });
  compact.addEventListener('change', closeDrawer);
  mobile.addEventListener('change', () => {
    closePopover();
    closeDrawer();
    closeSearch();
  });
  syncSidebar();

  let activeButton;
  function closePopover(restoreFocus = false) {
    if (!activeButton) return;
    const panel = byId(activeButton.getAttribute('aria-controls'));
    panel.hidden = true;
    byId('popover-backdrop').hidden = true;
    panel.dispatchEvent(new Event('panelclose'));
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
    byId('popover-backdrop').hidden = false;
    button.setAttribute('aria-expanded', 'true');
    panel.querySelector('a[href]:not([hidden]), button')?.focus({ preventScroll: true });
  }

  byId('notifications-button').onclick = () => {
    showPopover(byId('notifications-button'));
    library.write('notificationsSeen', '1');
    updateChannels();
  };
  byId('notifications-close').onclick = () => closePopover(true);
  document.addEventListener('click', (event) => {
    if (!activeButton || activeButton.contains(event.target)) return;
    if (
      event.target.closest('a') ||
      !event.composedPath().includes(byId(activeButton.getAttribute('aria-controls')))
    )
      closePopover();
  });

  const search = byId('search-input');
  const form = document.querySelector('.search-form');
  function openSearch() {
    closeDrawer();
    closePopover();
    document.body.classList.add('searching');
    search.focus();
  }
  function closeSearch() {
    document.body.classList.remove('searching');
    search.blur();
  }
  byId('search-open').onclick = openSearch;
  search.addEventListener('focus', () => {
    if (mobile.matches) document.body.classList.add('searching');
  });
  byId('search-back').onclick = () => {
    if (!watching && search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
    closeSearch();
  };
  form.addEventListener('submit', closeSearch);
  document.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      document.querySelector('.modal[aria-hidden="false"], dialog[open]')
    )
      return;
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
    recognition.lang = library.read('voiceLanguage', 'en-US');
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
  }
  return {
    byId,
    mobile,
    dialog,
    confirmAction,
    sections,
    channelUrl,
    updateChannels,
    closeDrawer,
    closePopover,
    showPopover,
    toast,
  };
})();
