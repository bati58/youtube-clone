window.library = (() => {
  // Keep the existing keys so likes, subscriptions and comments survive the upgrade.
  function read(key, fallback = '') {
    try {
      return localStorage.getItem(key) ?? fallback;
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
      localStorage.setItem(key, value);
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
  videos.unshift(...added);
  const catalog = [...videos, ...window.shorts];
  const defaultChannels = new Set(
    videos.filter((item) => item.subscribed).map((item) => item.author)
  );

  function add(video) {
    if (!write('addedVideos', JSON.stringify([video, ...added]))) return false;
    added.unshift(video);
    videos.unshift(video);
    catalog.unshift(video);
    return true;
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
    const ids = history()
      .map((item) => item.id)
      .filter((id) => id !== video.id);
    write('history', JSON.stringify([video.id, ...ids]));
  }

  return {
    read,
    readList,
    write,
    youtubeId,
    catalog,
    added,
    add,
    subscribed,
    subscriptions,
    history,
    recordVisit,
  };
})();
