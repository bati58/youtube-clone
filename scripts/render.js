(() => {
  const { videos, shorts, icon, library, cards, ui } = window;
  const { byId, sections } = ui;
  const { catalog } = library;
  const { feedSections, collections } = window;
  const tools = byId('feed-tools');
  let resultType = 'All';
  let duration = 'any';
  const grid = byId('video-grid');
  const heading = byId('feed-title');
  const empty = byId('empty-state');
  const addFirst = byId('add-first-video');
  addFirst.onclick = () => byId('create-button').click();
  const search = byId('search-input');
  const topicList = byId('topic-list');
  const previous = byId('previous-topics');
  const next = byId('next-topics');
  const topics = [
    'All',
    'Music',
    'Programming',
    'Technology',
    'Comedy',
    'Challenges',
    'Science',
    'Afaan Oromo',
    'Web development',
    'Interviews',
    'Gospel',
    'Mathematics',
    'Courses',
    'Reactions',
    'Artificial intelligence',
    'Nature',
    'Sports',
    'Travel',
    'Cooking',
    'Space',
    'Python',
  ];
  const params = new URLSearchParams(location.search);
  let channel = params.get('channel');
  let topic = topics.includes(params.get('topic')) ? params.get('topic') : 'All';
  let section = 'home';
  search.value = params.get('q') || '';

  function readSection() {
    const name = location.hash.slice(1);
    section = Object.hasOwn(sections, name) ? name : 'home';
  }

  function listForSection() {
    if (channel) return catalog.filter((video) => video.author === channel);
    switch (section) {
      case 'subscriptions':
        return catalog.filter(library.subscribed);
      case 'history':
        return library.history();
      case 'channel':
      case 'videos':
        return library.added;
      case 'later':
        return catalog.filter((video) => library.read('saved:' + video.id) === '1');
      case 'liked':
        return catalog.filter((video) => library.read('liked:' + video.id) === '1');
      case 'music':
        return videos.filter((video) => video.section === 'music');
      case 'learning':
        return videos.filter((video) => video.topics?.includes('Courses'));
      case 'explore':
        return videos.filter((video) => video.section === 'explore');
      default:
        return videos;
    }
  }

  function syncUrl() {
    const url = new URL(location.href);
    url.search = '';
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    if (topic !== 'All') url.searchParams.set('topic', topic);
    if (channel) url.searchParams.set('channel', channel);
    if (section === 'playlists' && params.has('list'))
      url.searchParams.set('list', params.get('list'));
    url.hash = section === 'home' ? '' : section;
    if (url.href !== location.href) history.replaceState(null, '', url);
  }

  function updateArrows() {
    previous.hidden = topicList.scrollLeft <= 1;
    next.hidden = topicList.scrollWidth - topicList.clientWidth - topicList.scrollLeft <= 1;
  }

  function renderShorts(items, shelf) {
    const block = document.createElement('section');
    block.className = 'shorts' + (shelf ? ' shelf' : '');
    block.innerHTML = `<div class="shorts-header">
      <a href="index.html#shorts">${icon('shorts')}Shorts</a>
      <button class="icon-button" aria-label="Hide Shorts" title="Hide Shorts">${icon(
        'close'
      )}</button>
      </div><div class="shorts-list"></div>`;
    block.querySelector('.shorts-header').hidden = !shelf;
    block.querySelector('button').onclick = () => {
      if (library.write('showShorts', '0')) {
        block.remove();
        ui.toast('Shorts hidden on Home. Show them again in Settings.');
      }
    };
    if (search.value.trim()) block.querySelector('button').hidden = true;
    for (const short of items) {
      const link = document.createElement('a');
      link.className = 'short';
      link.href = 'watch.html?id=' + short.id;
      link.innerHTML = '<img alt=""><h2 class="video-title"></h2><p class="video-stats"></p>';
      link.querySelector('img').src = short.thumbnail;
      link.querySelector('h2').textContent = short.title;
      link.querySelector('p').textContent = short.stats;
      block.lastElementChild.append(link);
    }
    return block;
  }

  function filters() {
    tools.innerHTML = `<div class="page-actions search-filters">
      <label>${icon('filter')}<select aria-label="Filter by duration">
      <option value="any">Any duration</option><option value="short">Under 4 minutes</option>
      <option value="medium">4–20 minutes</option><option value="long">Over 20 minutes</option>
      </select></label></div>`;
    const dropdown = tools.querySelector('select');
    dropdown.value = duration;
    dropdown.disabled = resultType === 'Shorts';
    dropdown.onchange = () => {
      duration = dropdown.value;
      render();
      tools.querySelector('select').focus();
    };
    for (const label of ['Shorts', 'Videos', 'All']) {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.textContent = label;
      chip.setAttribute('aria-pressed', String(label === resultType));
      chip.onclick = () => {
        resultType = label;
        if (label === 'Shorts') duration = 'any';
        render();
        tools.querySelector('[aria-pressed="true"]').focus();
      };
      tools.firstElementChild.prepend(chip);
    }
  }

  function matchesDuration(video) {
    if (duration === 'any') return true;
    if (!video.duration) return false;
    const seconds = video.duration
      .split(':')
      .reduce((total, value) => total * 60 + Number(value), 0);
    if (duration === 'short') return seconds < 240;
    if (duration === 'long') return seconds > 1200;
    return seconds >= 240 && seconds <= 1200;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const home = section === 'home' && !channel;
    document.body.classList.toggle('has-query', Boolean(query));
    const title = query
      ? 'Search results for “' + search.value.trim() + '”'
      : channel || sections[section];
    const personal = ['channel', 'history', 'playlists', 'videos', 'later', 'liked'].includes(
      section
    );
    document.querySelectorAll('[data-section]').forEach((link) => {
      const current = personal && link.closest('.bottom-nav') ? 'library' : section;
      if (!channel && !query && link.dataset.section === current)
        link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    heading.textContent = title;
    heading.classList.toggle('visually-hidden', home && !query);
    document.querySelector('.topics').hidden = !home || Boolean(query);
    document.title = home && !query ? 'YouTube Clone' : title + ' – YouTube Clone';
    grid.classList.toggle(
      'result-list',
      Boolean(query) || ['history', 'later', 'liked'].includes(section)
    );
    tools.replaceChildren();
    byId('results-count').textContent = '';
    for (const chip of topicList.children)
      chip.setAttribute('aria-pressed', String(chip.textContent === topic));
    grid.replaceChildren();
    empty.hidden = true;
    if (section === 'library') return feedSections.libraryPage();
    const list =
      section === 'playlists' && collections.lists().find((item) => item.id === params.get('list'));
    if (section === 'playlists' && !list) return feedSections.playlists();
    if (list) feedSections.playlistPage(list);
    if (section === 'history') feedSections.historyPage();
    if (query) filters();

    const match = (video) => {
      const text = [video.title, video.author, ...(video.topics || [])].join(' ').toLowerCase();
      return query.split(/\s+/).every((word) => text.includes(word));
    };
    const shortPage = section === 'shorts';
    const source = list ? collections.items(list.ids) : listForSection();
    const items =
      shortPage || (query && resultType === 'Shorts')
        ? []
        : source.filter(
            (video) =>
              (topic === 'All' || video.topics?.includes(topic)) &&
              match(video) &&
              (!query || matchesDuration(video))
          );
    if (channel || section === 'channel') feedSections.channelPage(channel, items);
    const showShelf =
      home &&
      topic === 'All' &&
      !query &&
      library.read('showShorts', library.read('hideShorts') === '1' ? '0' : '1') === '1';
    const matchShorts =
      home && query && resultType !== 'Videos' && ['any', 'short'].includes(duration);
    const clips = shortPage || showShelf || matchShorts ? shorts.filter(match) : [];
    const count = items.length + clips.length;
    byId('results-count').textContent = count + (count === 1 ? ' video' : ' videos');
    if (shortPage) library.write('hideShorts', '0');
    if (clips.length) {
      const columns = Number(getComputedStyle(grid).getPropertyValue('--columns')) || 3;
      const split = showShelf ? columns * 2 : items.length;
      grid.append(
        ...items.slice(0, split).map(cards.card),
        renderShorts(clips, !shortPage),
        ...items.slice(split).map(cards.card)
      );
    } else {
      grid.append(...items.map(cards.card));
    }
    if (!count) {
      const hints = {
        history: 'Videos you watch will appear here.',
        later: 'Choose Save to Watch later from a video menu.',
        liked: 'Like a video to find it here.',
        videos: 'Add a YouTube link to your library.',
        channel: 'Add your first video with a YouTube link.',
        playlists: 'Open a video menu and choose Save to playlist.',
        subscriptions: 'Subscribe to a channel to see its videos here.',
      };
      empty.hidden = false;
      const canAdd = !query && !channel && ['channel', 'videos'].includes(section);
      empty.querySelector('a').hidden = canAdd;
      addFirst.hidden = !canAdd;
      empty.querySelector('h2').textContent = query ? 'No results found' : 'No videos yet';
      empty.querySelector('p').textContent = query
        ? 'Try another search or choose a different topic.'
        : hints[section] || 'Try another topic.';
    }
  }

  function refresh() {
    ui.closePopover();
    syncUrl();
    render();
    document.documentElement.scrollTop = 0;
  }

  search.addEventListener('input', () => {
    const leavingChannel = Boolean(channel);
    resultType = 'All';
    duration = 'any';
    channel = null;
    section = 'home';
    topic = 'All';
    refresh();
    if (leavingChannel) ui.updateChannels();
  });
  document.querySelector('.search-form').onsubmit = (event) => {
    event.preventDefault();
    search.dispatchEvent(new Event('input'));
  };

  for (const label of topics) {
    const button = document.createElement('button');
    button.textContent = label;
    button.className = 'chip';
    button.onclick = () => {
      topic = label;
      refresh();
      button.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    topicList.append(button);
  }
  previous.innerHTML = next.innerHTML = icon('next');
  const scroll = (direction) =>
    topicList.scrollBy({ left: direction * topicList.clientWidth * 0.7, behavior: 'smooth' });
  previous.onclick = () => scroll(-1);
  next.onclick = () => scroll(1);
  topicList.onscroll = updateArrows;
  if (window.ResizeObserver) {
    let columns;
    new ResizeObserver(() => {
      updateArrows();
      const current = getComputedStyle(grid).getPropertyValue('--columns');
      if (columns && current !== columns) render();
      columns = current;
    }).observe(grid);
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#main-content') return;
    if (location.hash === '#create' || location.hash === '#sync') return;
    readSection();
    refresh();
  });
  window.addEventListener('preferenceschange', render);
  window.addEventListener('librarychange', () => {
    if (['later', 'liked', 'library', 'playlists', 'history'].includes(section)) render();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      ui.updateChannels();
      render();
    }
  });
  window.addEventListener('videoadded', () => {
    search.value = '';
    section = 'home';
    channel = null;
    topic = 'All';
    refresh();
  });
  readSection();
  render();
  if (topic !== 'All')
    topicList
      .querySelector('[aria-pressed="true"]')
      ?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  updateArrows();
})();
