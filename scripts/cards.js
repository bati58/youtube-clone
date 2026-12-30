window.cards = (() => {
  const { icon, library, ui, collections } = window;
  const menu = document.createElement('div');
  menu.className = 'popover video-menu';
  menu.id = 'video-menu';
  menu.hidden = true;
  document.body.append(menu);

  function share(video) {
    const url = 'https://youtu.be/' + library.youtubeId(video.href);
    const modal = ui.dialog(
      'Share',
      `
      <div class="share-link"><input aria-label="Video link" readonly><button class="pill primary">Copy</button></div>
      <a class="pill" target="_blank" rel="noopener">${icon('open')}Open on YouTube</a>`
    );
    const input = modal.querySelector('input');
    input.value = url;
    modal.querySelector('a').href = url;
    const copy = modal.querySelector('.primary');
    copy.onclick = async () => {
      input.select();
      try {
        await navigator.clipboard.writeText(url);
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Select link';
      }
    };
  }

  function openMenu(button, video) {
    const saved = library.read('saved:' + video.id) === '1';
    const liked = library.read('liked:' + video.id) === '1';
    menu.innerHTML = `
      <button data-key="queue">${icon('queue')}Add to queue</button>
      <button data-key="saved">${icon('later')}${
      saved ? 'Remove from Watch later' : 'Save to Watch later'
    }</button>
      <button data-key="playlist">${icon('save')}Save to playlist</button>
      <button data-key="liked">${icon('liked')}${liked ? 'Remove like' : 'Like'}</button>
      <button data-key="share">${icon('share')}Share</button>
      <a>${icon('user')}View channel</a>`;
    menu.querySelector('a').href = video.owned ? 'index.html#channel' : ui.channelUrl(video.author);
    menu.onclick = (event) => {
      const key = event.target.closest('button')?.dataset.key;
      if (!key) return;
      ui.closePopover(true);
      if (key === 'share') return share(video);
      if (key === 'queue') return collections.enqueue(video);
      if (key === 'playlist') return collections.saveTo(video);
      if (key === 'liked') return library.setReaction(video.id, 'liked');
      if (key === 'saved') return collections.saveLater(video);
      if (key === 'delete') {
        return ui.confirmAction(
          'Remove video?',
          'This removes the link, its comments and saved activity from this profile. The original video stays on YouTube.',
          'Remove',
          () => library.removeAdded(video)
        );
      }
      if (key === 'remove' && library.removeHistory(video.id)) {
        ui.toast('Removed from watch history');
        window.dispatchEvent(new Event('librarychange'));
      }
    };
    if (location.hash === '#videos' && library.added.includes(video)) {
      menu.insertAdjacentHTML(
        'beforeend',
        `<button data-key="delete">${icon('trash')}Remove video</button>`
      );
    }
    if (location.hash === '#history') {
      menu.insertAdjacentHTML(
        'beforeend',
        `<button data-key="remove">${icon('trash')}Remove from history</button>`
      );
    }
    ui.showPopover(button);
    if (ui.mobile.matches) {
      menu.style.removeProperty('top');
      menu.style.removeProperty('left');
      return;
    }
    const rect = button.getBoundingClientRect();
    const top =
      rect.bottom + menu.offsetHeight + 8 <= innerHeight
        ? rect.bottom
        : rect.top - menu.offsetHeight;
    menu.style.top = Math.max(8, top) + 'px';
    menu.style.left = Math.max(8, rect.right - menu.offsetWidth) + 'px';
  }

  function closeMenu() {
    if (!menu.hidden && !ui.mobile.matches) ui.closePopover();
  }
  window.addEventListener('resize', closeMenu);
  window.addEventListener('scroll', closeMenu);

  function updateSaved(later) {
    const active = library.read('saved:' + later.dataset.later) === '1';
    later.innerHTML = icon(active ? 'check' : 'later');
    later.setAttribute('aria-pressed', String(active));
    later.title = active ? 'Remove from Watch later' : 'Watch later';
    later.setAttribute('aria-label', later.title);
  }

  function card(video, index) {
    const item = document.createElement('article');
    item.className = 'video-preview';
    item.innerHTML = `
      <a class="video-link">
        <div class="thumbnail-row">
          <img class="thumbnail" alt="" loading="lazy" />
          <span class="video-time"></span>
        </div>
        <h2 class="video-title"></h2>
      </a>
      <div class="quick-actions">
        <button aria-label="Watch later" title="Watch later">${icon('later')}</button>
        <button aria-label="Add to queue" title="Add to queue">${icon('queue')}</button>
      </div>
      <a class="channel-picture"><img class="avatar" alt="" loading="lazy" /></a>
      <div class="video-info">
        <a class="video-author"></a>
        <p class="video-stats"></p>
      </div>
      <button class="icon-button more-button" aria-expanded="false" aria-controls="video-menu">${icon(
        'more'
      )}</button>`;
    const find = (selector) => item.querySelector('.' + selector);
    find('video-link').href = 'watch.html?id=' + encodeURIComponent(video.id);
    const thumb = find('thumbnail');
    if (index < 6) thumb.loading = 'eager';
    thumb.onerror = () => {
      thumb.onerror = null;
      thumb.src = 'icons/favicon.svg';
      thumb.classList.add('unavailable');
    };
    thumb.src = video.thumbnail;
    find('video-time').textContent = video.duration;
    find('video-title').textContent = video.title;
    const channel = video.owned ? 'index.html#channel' : ui.channelUrl(video.author);
    const [later, queue] = item.querySelectorAll('.quick-actions button');
    later.dataset.later = video.id;
    updateSaved(later);
    later.onclick = () => collections.saveLater(video);
    queue.onclick = () => collections.enqueue(video);
    if (library.read('showProgress', '1') === '1') {
      const progress = Number(library.read('progress:' + video.id));
      if (progress > 0) {
        const bar = document.createElement('progress');
        bar.max = 100;
        bar.value = progress;
        bar.setAttribute('aria-label', 'Watch progress');
        find('thumbnail-row').append(bar);
      }
    }
    find('channel-picture').href = channel;
    find('channel-picture').setAttribute('aria-label', video.author);
    find('avatar').src = video.channelImage;
    const author = find('video-author');
    author.href = channel;
    author.textContent = video.author;
    if (video.verified) author.insertAdjacentHTML('beforeend', icon('verified'));
    find('video-stats').textContent = video.stats;
    const more = find('more-button');
    more.setAttribute('aria-label', 'More actions for ' + video.title);
    more.onclick = () => openMenu(more, video);
    return item;
  }

  window.addEventListener('librarychange', () => {
    document.querySelectorAll('[data-later]').forEach(updateSaved);
  });
  return { card, share };
})();
