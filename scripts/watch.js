(() => {
  const { videos, shorts, icon, library, ui, cards, profiles, collections } = window;
  const { byId, toast } = ui;
  const id = new URLSearchParams(location.search).get('id');
  const short = shorts.find((item) => item.id === id);
  const video = library.catalog.find((item) => item.id === id);
  const player = byId('video-player');
  const title = byId('video-title');

  if (!video || !library.youtubeId(video.href)) {
    title.textContent = 'Video not found';
    player.innerHTML = '<a class="pill" href="index.html">Browse videos</a>';
    document.querySelector('.watch-main').replaceChildren(player, title);
    document.querySelector('.suggested').hidden = true;
    return;
  }

  const embed = 'https://www.youtube.com/embed/' + library.youtubeId(video.href);
  const playback = new URLSearchParams(location.search);
  const progressKey = 'progress:' + id;
  const startKey = 'resume:' + id;
  let timer;
  function trackPlayer(frame) {
    function connect() {
      const api = new window.YT.Player(frame, {
        events: {
          onStateChange: (event) => {
            clearInterval(timer);
            if (event.data === 1) timer = setInterval(saveProgress, 5000);
            if (event.data === 2 || event.data === 0) saveProgress();
            if (event.data === 0 && playback.has('queue')) {
              const next = collections.nextVideo();
              if (next)
                location.assign('watch.html?id=' + encodeURIComponent(next.id) + '&queue=1');
            }
          },
        },
      });
      function saveProgress() {
        if (library.read('pauseHistory') === '1' || !api.getDuration?.()) return;
        if (!library.readList('history').includes(id)) return;
        const seconds = Math.floor(api.getCurrentTime());
        const percent = Math.round((seconds / api.getDuration()) * 100);
        library.write(progressKey, String(percent));
        library.write(startKey, String(percent >= 98 ? 0 : seconds));
      }
      window.addEventListener('pagehide', () => {
        saveProgress();
        clearInterval(timer);
      });
    }
    if (window.YT?.Player) connect();
    else {
      window.onYouTubeIframeAPIReady = connect;
      const source = document.createElement('script');
      source.src = 'https://www.youtube.com/iframe_api';
      document.head.append(source);
    }
  }
  function play() {
    if (short) document.body.classList.remove('short-poster');
    const frame = document.createElement('iframe');
    frame.title = video.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.id = 'youtube-player';
    const params = new URLSearchParams({
      autoplay: 1,
      playsinline: 1,
      enablejsapi: 1,
      origin: location.origin,
    });
    const start = Number(library.read(startKey));
    if (start > 0 && !short) params.set('start', String(start));
    frame.src = embed + '?' + params;
    player.replaceChildren(frame);
    trackPlayer(frame);
  }
  const poster = document.createElement('button');
  poster.className = 'play-button';
  poster.setAttribute('aria-label', 'Play ' + video.title);
  const image = new Image();
  image.src = video.thumbnail;
  image.alt = '';
  image.onerror = () => image.remove();
  poster.append(image);
  poster.onclick = play;
  player.append(poster);

  title.textContent = video.title;
  document.title = video.title + ' – YouTube Clone';
  byId('channel-name').textContent = video.author;
  if (video.verified) byId('channel-name').insertAdjacentHTML('beforeend', icon('verified'));
  byId('video-stats').textContent = video.stats;
  const details = document.querySelector('.details-toggle');
  details.querySelector('span').textContent = [video.author, video.stats]
    .filter(Boolean)
    .join(' • ');
  details.onclick = () => {
    const open = details.getAttribute('aria-expanded') !== 'true';
    details.setAttribute('aria-expanded', String(open));
    details.querySelector('strong').textContent = open ? 'Show less' : '…more';
  };
  details.hidden = false;
  byId('description').textContent = video.description || (video.topics || []).join(' • ');
  byId('external-link').href = video.href;
  byId('external-link').insertAdjacentHTML('beforeend', icon('open'));
  byId('ld-json').textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: video.thumbnail,
    contentUrl: video.href,
    embedUrl: embed,
  });

  const subscribe = byId('subscribe-button');
  const like = byId('like-button');
  const save = byId('save-button');
  const share = byId('share-button');
  share.innerHTML = icon('share') + 'Share';
  share.onclick = () => cards.share(video);

  function toggle(button, key, initial, off, on, update) {
    let active = initial;
    function paint() {
      button.setAttribute('aria-pressed', String(active));
      button.innerHTML = active ? on : off;
    }
    button.onclick = () => {
      if (!library.write(key, active ? '0' : '1')) return;
      active = !active;
      paint();
      update(active);
    };
    paint();
  }

  if (short) {
    document.body.classList.add('watch-short', 'short-poster');
    document
      .querySelector('.bottom-nav [data-section="shorts"]')
      .setAttribute('aria-current', 'page');
    const index = shorts.indexOf(short);
    const next = shorts[(index + 1) % shorts.length];
    const prev = shorts[(index + shorts.length - 1) % shorts.length];
    player.insertAdjacentHTML(
      'afterend',
      `<div class="short-navigation">
      <a class="pill" href="watch.html?id=${prev.id}">${icon('back')}Previous Short</a>
      <a class="pill" href="watch.html?id=${next.id}">Next Short${icon('next')}</a>
    </div>`
    );
    let start;
    poster.addEventListener(
      'touchstart',
      (event) => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true }
    );
    poster.addEventListener('touchend', (event) => {
      if (!start || !ui.mobile.matches) return;
      const end = event.changedTouches[0];
      const dy = end.clientY - start.clientY;
      if (Math.abs(dy) > 65 && Math.abs(dy) > Math.abs(end.clientX - start.clientX)) {
        event.preventDefault();
        document
          .querySelector(
            dy < 0 ? '.short-navigation a:last-child' : '.short-navigation a:first-child'
          )
          .click();
      }
      start = null;
    });
  }
  if (playback.get('queue') === '1') play();
  library.recordVisit(video);
  byId('channel-image').src = video.channelImage;
  byId('watch-channel').href = video.owned ? 'index.html#channel' : ui.channelUrl(video.author);
  byId('watch-channel').setAttribute('aria-label', video.author);
  subscribe.hidden = Boolean(video.owned);
  toggle(
    subscribe,
    'subscribed:' + video.author,
    library.subscribed(video),
    'Subscribe',
    icon('bell') + 'Subscribed',
    (active) => {
      ui.updateChannels();
      toast(active ? 'Subscribed' : 'Unsubscribed');
    }
  );
  const dislike = byId('dislike-button');
  dislike.innerHTML = icon('liked');
  function renderActions() {
    const liked = library.read('liked:' + id) === '1';
    const saved = library.read('saved:' + id) === '1';
    like.innerHTML = icon('liked') + (liked ? 'Liked' : 'Like');
    like.setAttribute('aria-pressed', String(liked));
    dislike.setAttribute('aria-pressed', String(library.read('disliked:' + id) === '1'));
    save.innerHTML = icon(saved ? 'check' : 'save') + (saved ? 'Saved' : 'Save');
    save.setAttribute('aria-pressed', String(saved));
  }
  renderActions();
  window.addEventListener('librarychange', renderActions);
  like.onclick = () => library.setReaction(id, 'liked');
  dislike.onclick = () => library.setReaction(id, 'disliked');
  save.onclick = () => collections.saveLater(video);
  const more = byId('watch-more');
  more.innerHTML = icon('more');
  more.onclick = () => ui.showPopover(more);
  byId('save-list-button').innerHTML = icon('save') + 'Save to playlist';
  byId('save-list-button').onclick = () => collections.saveTo(video);
  byId('queue-button').innerHTML = icon('queue') + 'Add to queue';
  byId('queue-button').onclick = () => {
    ui.closePopover(true);
    collections.enqueue(video);
  };
  const theater = byId('theater-button');
  theater.innerHTML = icon('theater');
  theater.hidden = Boolean(short);
  function setTheater(active) {
    document.body.classList.toggle('theater', active);
    theater.setAttribute('aria-pressed', String(active));
    theater.title = active ? 'Default view (T)' : 'Theater mode (T)';
    theater.setAttribute('aria-label', active ? 'Default view' : 'Theater mode');
  }
  theater.onclick = () => {
    const active = !document.body.classList.contains('theater');
    setTheater(active);
    library.write('theater', active ? '1' : '0');
    document.documentElement.scrollTop = 0;
  };
  if (!short) setTheater(library.read('theater') === '1');
  document.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.target.matches?.('input,textarea,select') ||
      document.querySelector('dialog[open],.popover:not([hidden])')
    )
      return;
    if (!short && event.key.toLowerCase() === 't' && theater.offsetWidth) theater.click();
    if (short && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      document
        .querySelector(
          '.short-navigation a:' + (event.key === 'ArrowDown' ? 'last-child' : 'first-child')
        )
        .click();
    }
  });

  const related = (item) => item.topics?.some((topic) => video.topics?.includes(topic)) || false;
  const suggestions = videos
    .filter((item) => item.id !== id)
    .sort((a, b) => Number(related(b)) - Number(related(a)));
  const filters = document.querySelector('.recommendation-filters');
  const categories = {
    All: () => true,
    Related: related,
    Music: (item) => item.section === 'music',
    Courses: (item) => item.topics?.includes('Courses'),
  };
  for (const [label, match] of Object.entries(categories)) {
    const results = suggestions.filter(match).slice(0, 10);
    if (!results.length) continue;
    const button = document.createElement('button');
    button.className = 'chip';
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      for (const option of filters.children)
        option.setAttribute('aria-pressed', String(option === button));
      byId('suggested-list').replaceChildren(...results.map(cards.card));
    };
    filters.append(button);
  }
  filters.firstElementChild.click();
  window.addEventListener('preferenceschange', () => {
    filters.querySelector('[aria-pressed="true"]').click();
  });

  const commentsKey = 'comments:' + id;
  const preview = document.querySelector('.comments-preview');
  if (short) preview.insertAdjacentHTML('afterbegin', icon('comment'));
  preview.setAttribute('aria-label', 'Open comments');
  const commentsSection = document.querySelector('.comments');
  preview.querySelector('img').src = profiles.current.avatar;
  preview.onclick = () => {
    const modal = ui.dialog('Comments', '');
    modal.classList.add('comments-dialog');
    modal.append(commentsSection);
    modal.addEventListener('close', () => preview.after(commentsSection));
  };
  const list = byId('comments-list');
  const form = byId('comment-form');
  const input = byId('comment-input');
  form.querySelector('img').src = profiles.current.avatar;
  const actions = document.querySelector('.comment-actions');
  const submit = form.querySelector('[type="submit"]');
  function renderComments() {
    const comments = library.readList(commentsKey);
    preview.querySelector('strong span').textContent = comments.length;
    preview.querySelector('.preview-body span').textContent = comments[0]?.text || 'Add a comment…';
    byId('comment-count').textContent =
      comments.length + (comments.length === 1 ? ' Comment' : ' Comments');
    list.replaceChildren();
    for (const [index, comment] of comments.entries()) {
      const row = document.createElement('li');
      row.innerHTML =
        '<img class="avatar" src="channel-pictures/mychannel.png" alt=""><div><strong></strong><p></p></div>';
      row.querySelector('img').src = profiles.current.avatar;
      row.querySelector('strong').textContent = profiles.signedIn
        ? '@' + profiles.current.handle
        : 'Guest';
      const remove = document.createElement('button');
      remove.className = 'icon-button';
      remove.setAttribute('aria-label', 'Delete comment');
      remove.innerHTML = icon('trash');
      remove.onclick = () =>
        ui.confirmAction(
          'Delete comment?',
          'This comment will be removed from this browser.',
          'Delete',
          () => {
            comments.splice(index, 1);
            if (library.write(commentsKey, JSON.stringify(comments))) renderComments();
          }
        );
      row.append(remove);
      row.querySelector('p').textContent = comment.text;
      list.append(row);
    }
  }
  input.onfocus = () => (actions.hidden = false);
  input.oninput = () => (submit.disabled = !input.value.trim());
  form.onreset = () => {
    actions.hidden = true;
    submit.disabled = true;
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const comments = library.readList(commentsKey);
    comments.unshift({ author: 'You', text, date: Date.now() });
    if (!library.write(commentsKey, JSON.stringify(comments))) return;
    form.reset();
    renderComments();
    toast('Comment posted');
  };
  renderComments();
  preview.hidden = false;
})();
