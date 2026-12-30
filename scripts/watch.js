(() => {
  const { videos, shorts, icon, library, ui, cards } = window;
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
  function play() {
    const frame = document.createElement('iframe');
    frame.title = video.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = embed + '?autoplay=1&playsinline=1';
    player.replaceChildren(frame);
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
    document.body.classList.add('watch-short');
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
  }
  library.recordVisit(video);
  byId('channel-image').src = video.channelImage;
  byId('watch-channel').href = ui.channelUrl(video.author);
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
  toggle(
    like,
    'liked:' + id,
    library.read('liked:' + id) === '1',
    icon('liked') + 'Like',
    icon('liked') + 'Liked',
    (active) => toast(active ? 'Added to Liked videos' : 'Like removed')
  );
  toggle(
    save,
    'saved:' + id,
    library.read('saved:' + id) === '1',
    icon('save') + 'Save',
    icon('check') + 'Saved',
    (active) => toast(active ? 'Saved to Watch later' : 'Removed from Watch later')
  );

  const related = (item) => item.topics?.some((topic) => video.topics?.includes(topic)) || false;
  const suggestions = videos
    .filter((item) => item.id !== id)
    .sort((a, b) => Number(related(b)) - Number(related(a)))
    .slice(0, 10);
  byId('suggested-list').append(...suggestions.map(cards.card));

  const commentsKey = 'comments:' + id;
  const list = byId('comments-list');
  const form = byId('comment-form');
  const input = byId('comment-input');
  const actions = document.querySelector('.comment-actions');
  const submit = form.querySelector('[type="submit"]');
  function renderComments() {
    const comments = library.readList(commentsKey);
    byId('comment-count').textContent =
      comments.length + (comments.length === 1 ? ' Comment' : ' Comments');
    list.replaceChildren();
    for (const comment of comments) {
      const row = document.createElement('li');
      row.innerHTML =
        '<img class="avatar" src="channel-pictures/mychannel.png" alt=""><div><strong></strong><p></p></div>';
      row.querySelector('strong').textContent = comment.author;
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
})();
