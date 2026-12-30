window.cards = (() => {
  const { icon, library, ui } = window;
  const menu = document.createElement('div');
  menu.className = 'popover video-menu';
  menu.id = 'video-menu';
  menu.hidden = true;
  document.body.append(menu);

  async function share(video) {
    const url = 'https://youtu.be/' + library.youtubeId(video.href);
    try {
      await navigator.clipboard.writeText(url);
      ui.toast('Link copied to clipboard');
    } catch {
      window.prompt('Copy video link', url);
    }
  }

  function openMenu(button, video) {
    const saved = library.read('saved:' + video.id) === '1';
    const liked = library.read('liked:' + video.id) === '1';
    menu.innerHTML = `
      <button data-key="saved">${icon('later')}${
      saved ? 'Remove from Watch later' : 'Save to Watch later'
    }</button>
      <button data-key="liked">${icon('liked')}${liked ? 'Remove like' : 'Like'}</button>
      <button data-key="share">${icon('share')}Share</button>
      <a>${icon('user')}View channel</a>`;
    menu.querySelector('a').href = ui.channelUrl(video.author);
    menu.onclick = (event) => {
      const key = event.target.closest('button')?.dataset.key;
      if (!key) return;
      ui.closePopover(true);
      if (key === 'share') return share(video);
      const flag = key === 'liked' ? liked : saved;
      if (library.write(key + ':' + video.id, flag ? '0' : '1')) {
        if (key === 'liked') ui.toast(flag ? 'Like removed' : 'Added to Liked videos');
        else ui.toast(flag ? 'Removed from Watch later' : 'Saved to Watch later');
        window.dispatchEvent(new Event('librarychange'));
      }
    };
    ui.showPopover(button);
    const rect = button.getBoundingClientRect();
    const top =
      rect.bottom + menu.offsetHeight + 8 <= innerHeight
        ? rect.bottom
        : rect.top - menu.offsetHeight;
    menu.style.top = Math.max(8, top) + 'px';
    menu.style.left = Math.max(8, rect.right - menu.offsetWidth) + 'px';
  }

  function closeMenu() {
    if (!menu.hidden) ui.closePopover();
  }
  window.addEventListener('resize', closeMenu);
  window.addEventListener('scroll', closeMenu);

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
    const channel = ui.channelUrl(video.author);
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

  return { card, share };
})();
