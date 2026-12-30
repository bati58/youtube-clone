(() => {
  const { videos, shorts, icon, library, cards, ui } = window;
  const { byId, sections } = ui;
  const { catalog } = library;
  const grid = byId('video-grid');
  const heading = byId('feed-title');
  const empty = byId('empty-state');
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
      case 'videos':
        return library.added;
      case 'later':
        return catalog.filter((video) => library.read('saved:' + video.id) === '1');
      case 'liked':
        return catalog.filter((video) => library.read('liked:' + video.id) === '1');
      case 'library':
        return [
          ...new Set([
            ...library.history(),
            ...library.added,
            ...catalog.filter(
              (video) =>
                video.section === 'library' ||
                library.read('saved:' + video.id) === '1' ||
                library.read('liked:' + video.id) === '1'
            ),
          ]),
        ];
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
      block.remove();
      library.write('hideShorts', '1');
      ui.toast('Shorts hidden on Home. Open Shorts in the menu to show them again.');
    };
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

  function playlists() {
    for (const key of ['later', 'liked']) {
      const link = document.createElement('a');
      link.href = 'index.html#' + key;
      link.className = 'playlist';
      const count = catalog.filter(
        (v) => library.read((key === 'later' ? 'saved:' : 'liked:') + v.id) === '1'
      ).length;
      link.innerHTML = `${icon(key)}<h2>${sections[key]}</h2><span>${count} video${
        count === 1 ? '' : 's'
      }</span>`;
      grid.append(link);
    }
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const home = section === 'home' && !channel;
    const title = query
      ? 'Search results for “' + search.value.trim() + '”'
      : channel || sections[section];
    document.querySelectorAll('[data-section]').forEach((link) => {
      if (!channel && !query && link.dataset.section === section)
        link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    heading.textContent = title;
    heading.classList.toggle('visually-hidden', home && !query);
    document.querySelector('.topics').hidden = !home;
    for (const chip of topicList.children)
      chip.setAttribute('aria-pressed', String(chip.textContent === topic));
    grid.replaceChildren();
    empty.hidden = true;
    if (section === 'playlists') {
      playlists();
      return;
    }

    const match = (video) => {
      const text = [video.title, video.author, ...(video.topics || [])].join(' ').toLowerCase();
      return query.split(/\s+/).every((word) => text.includes(word));
    };
    const shortPage = section === 'shorts';
    const items = shortPage
      ? []
      : listForSection().filter(
          (video) => (topic === 'All' || video.topics?.includes(topic)) && match(video)
        );
    const showShelf = home && topic === 'All' && !query && library.read('hideShorts') !== '1';
    const clips =
      shortPage || showShelf || (home && query && topic === 'All') ? shorts.filter(match) : [];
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
        videos: 'Choose Create to add a video to your library.',
        subscriptions: 'Subscribe to a channel to see its videos here.',
      };
      empty.hidden = false;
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
    readSection();
    refresh();
  });
  window.addEventListener('librarychange', () => {
    if (['later', 'liked', 'library'].includes(section)) render();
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
