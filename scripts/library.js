window.library = (() => {
  const { current, signedIn, prefix } = window.profiles;
  const storage = () => (signedIn ? localStorage : sessionStorage);

  function read(key, fallback = '') {
    try {
      return storage().getItem(prefix + key) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function readList(key) {
    try {
      const list = JSON.parse(read(key, '[]'));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function write(key, value) {
    try {
      storage().setItem(prefix + key, value);
      return true;
    } catch {
      window.ui?.toast('Could not save changes. Check browser storage or try a smaller thumbnail.');
      return false;
    }
  }

  function youtubeId(href) {
    try {
      const url = new URL(href);
      if (!['http:', 'https:'].includes(url.protocol)) return null;
      const [, type, pathId] = url.pathname.split('/');
      let id;
      if (url.hostname === 'youtu.be') id = type;
      if (
        ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(
          url.hostname
        )
      ) {
        if (type === 'watch') id = url.searchParams.get('v');
        if (['shorts', 'embed', 'live'].includes(type)) id = pathId;
      }
      return /^[\w-]{11}$/.test(id || '') ? id : null;
    } catch {
      return null;
    }
  }

  const { videos } = window;
  const added = readList('addedVideos').filter(
    (video) =>
      video?.id &&
      youtubeId(video.href) &&
      typeof video.title === 'string' &&
      typeof video.author === 'string'
  );
  for (const video of added) {
    if (video.owned || video.author === 'Your channel') {
      video.owned = true;
      video.author = current.name;
      video.channelImage = current.avatar;
    }
  }
  videos.unshift(...added);
  const catalog = [...videos, ...window.shorts];
  const defaultChannels = new Set(
    videos.filter((item) => item.subscribed && current.id === 'default').map((item) => item.author)
  );

  // Profile pictures stay in the profile, even when exporting the catalog.
  function catalogData(items) {
    return items.map((video) =>
      video.owned ? { ...video, channelImage: 'channel-pictures/mychannel.png' } : video
    );
  }

  function saveAdded(items) {
    return write('addedVideos', JSON.stringify(catalogData(items)));
  }

  function add(video) {
    if (!saveAdded([video, ...added])) return false;
    added.unshift(video);
    videos.unshift(video);
    catalog.unshift(video);
    return true;
  }

  function removeAdded(video) {
    if (!added.includes(video) || !saveAdded(added.filter((entry) => entry !== video))) return;
    removeHistory(video.id);
    for (const key of ['liked', 'disliked', 'saved', 'comments']) {
      storage().removeItem(prefix + key + ':' + video.id);
    }
    const lists = readList('playlists');
    for (const list of lists) list.ids = list.ids.filter((id) => id !== video.id);
    write('playlists', JSON.stringify(lists));
    location.reload();
  }

  function subscribed(video) {
    return (
      read('subscribed:' + video.author, defaultChannels.has(video.author) ? '1' : '0') === '1'
    );
  }

  function subscriptions() {
    const channels = new Map();
    for (const video of catalog) {
      if (!channels.has(video.author) && subscribed(video)) channels.set(video.author, video);
    }
    return Array.from(channels.values());
  }

  function history() {
    const byId = new Map(catalog.map((video) => [video.id, video]));
    return readList('history')
      .map((id) => byId.get(id))
      .filter(Boolean);
  }

  function recordVisit(video) {
    if (read('pauseHistory') === '1') return;
    const ids = history()
      .map((item) => item.id)
      .filter((id) => id !== video.id);
    write('history', JSON.stringify([video.id, ...ids]));
  }

  function removeHistory(id) {
    const ids = readList('history');
    const keep = id ? ids.filter((entry) => entry !== id) : [];
    if (!write('history', JSON.stringify(keep))) return false;
    for (const entry of id ? [id] : ids) {
      storage().removeItem(prefix + 'progress:' + entry);
      storage().removeItem(prefix + 'resume:' + entry);
    }
    return true;
  }

  function setReaction(id, reaction) {
    const other = reaction === 'liked' ? 'disliked' : 'liked';
    const active = read(reaction + ':' + id) === '1';
    if (!active && !write(other + ':' + id, '0')) return;
    if (!write(reaction + ':' + id, active ? '0' : '1')) return;
    window.dispatchEvent(new Event('librarychange'));
    const message = reaction === 'liked' ? 'Added to Liked videos' : 'Disliked video';
    window.ui.toast(active ? 'Reaction removed' : message);
  }

  return {
    read,
    readList,
    write,
    youtubeId,
    catalog,
    added,
    add,
    removeAdded,
    catalogData,
    subscribed,
    subscriptions,
    history,
    recordVisit,
    removeHistory,
    setReaction,
  };
})();
