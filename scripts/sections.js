window.feedSections = (() => {
  const { library, collections, profiles, ui, cards, icon, account } = window;
  const { byId, sections } = ui;
  const { current } = profiles;
  const tools = byId('feed-tools');
  const grid = byId('video-grid');
  const title = byId('feed-title');

  function saved(key) {
    return library.catalog.filter((video) => library.read(key + ':' + video.id) === '1');
  }

  function videoCount(count) {
    return count + (count === 1 ? ' video' : ' videos');
  }

  function profileHeader(channel, videos, personal) {
    if (!channel && profiles.signedIn && (!personal || current.banner)) {
      tools.innerHTML = `<div class="channel-banner">
        <img class="banner-image" alt="Channel banner">
        <button class="pill">${icon('camera')}${
        current.banner ? 'Edit banner' : 'Add banner'
      }</button>
      </div>`;
      profiles.showBanner(tools.querySelector('img'), current);
      tools.querySelector('button').onclick = () => account.editProfile('banner');
    }
    const header = document.createElement('div');
    header.className = 'profile-header';
    header.innerHTML = `<img class="avatar" alt=""><div class="profile-info">
      <h2></h2><p class="profile-summary"></p>
      <p class="profile-description"></p><div class="page-actions"></div></div>`;
    const item = videos[0];
    const name = channel || current.name;
    header.querySelector('img').src = channel ? item.channelImage : current.avatar;
    const heading = header.querySelector('h2');
    heading.textContent = name;
    if (channel && item.verified) heading.insertAdjacentHTML('beforeend', icon('verified'));
    const handle = channel
      ? ''
      : profiles.signedIn
      ? '@' + current.handle + ' · '
      : 'Guest session · ';
    header.querySelector('.profile-summary').textContent = handle + videoCount(videos.length);
    const controls = header.querySelector('.page-actions');
    if (channel) {
      const sub = document.createElement('button');
      sub.className = 'pill';
      const paint = () => {
        const subscribed = library.subscribed(item);
        sub.setAttribute('aria-pressed', String(subscribed));
        sub.classList.toggle('primary', !subscribed);
        sub.innerHTML = subscribed ? icon('bell') + 'Subscribed' : 'Subscribe';
      };
      paint();
      sub.onclick = () => {
        if (!library.write('subscribed:' + name, library.subscribed(item) ? '0' : '1')) return;
        paint();
        ui.updateChannels();
      };
      controls.append(sub);
    } else if (profiles.signedIn) {
      header.querySelector('.profile-description').textContent = personal ? '' : current.bio;
      controls.innerHTML = personal
        ? `<a class="pill" href="index.html#channel">${icon('user')}View channel</a>
         <button class="pill">${icon('switch')}Switch account</button>`
        : `<button class="pill">${icon('edit')}Customize channel</button>
         <a class="pill" href="index.html#videos">Manage videos</a>`;
      controls.querySelector('button').onclick = (event) => {
        event.stopPropagation();
        if (personal) account.showProfiles();
        else account.editProfile();
      };
    } else {
      controls.innerHTML = '<button class="pill primary">Choose a profile</button>';
      controls.firstElementChild.onclick = (event) => {
        event.stopPropagation();
        account.showProfiles();
      };
    }
    tools.append(header);
  }

  function channelPage(channel, videos) {
    if (channel && !videos.length) return;
    title.classList.add('visually-hidden');
    profileHeader(channel, videos, false);
    const tabs = document.createElement('div');
    tabs.className = 'channel-tabs';
    tabs.innerHTML =
      '<span>Videos</span>' +
      (channel ? '' : '<a href="index.html#playlists">Playlists</a>') +
      '<button>About</button>';
    tabs.querySelector('button').onclick = () => {
      const modal = ui.dialog('About this channel', '<h3></h3><p></p><p></p>');
      modal.querySelector('h3').textContent = channel || current.name;
      modal.querySelector('p').textContent = channel
        ? [...new Set(videos.flatMap((item) => item.topics || []))].join(' • ')
        : current.bio || '@' + current.handle;
      modal.lastElementChild.textContent = videoCount(videos.length) + ' in this catalog';
    };
    tools.append(tabs);
  }

  function playlistTile(name, videos, href, symbol) {
    const link = document.createElement('a');
    link.href = href;
    link.className = 'playlist-tile';
    link.innerHTML = `<div class="list-cover">${icon(symbol)}<span>${icon('playlists')}${videoCount(
      videos.length
    )}</span></div>
      <h2></h2><p>Private</p>`;
    if (videos.length) {
      const img = new Image();
      img.alt = '';
      img.src = videos[0].thumbnail;
      link.querySelector('.list-cover').prepend(img);
    }
    link.querySelector('h2').textContent = name;
    return link;
  }

  function playlistTiles() {
    const tiles = [
      playlistTile('Watch later', saved('saved'), 'index.html#later', 'later'),
      playlistTile('Liked videos', saved('liked'), 'index.html#liked', 'liked'),
    ];
    for (const list of collections.lists()) {
      tiles.push(
        playlistTile(
          list.name,
          collections.items(list.ids),
          'index.html?list=' + encodeURIComponent(list.id) + '#playlists',
          'playlists'
        )
      );
    }
    return tiles;
  }

  function playlists() {
    tools.innerHTML = `<div class="page-actions"><button class="pill">${icon(
      'add'
    )}New playlist</button></div>`;
    tools.querySelector('button').onclick = () => collections.edit();
    grid.append(...playlistTiles());
  }

  function playlistPage(list) {
    title.textContent = list.name;
    tools.innerHTML = `<div class="page-actions">
      <a class="pill" href="index.html#playlists">${icon('back')}Playlists</a>
      <button class="pill primary">${icon('play')}Play all</button>
      <button class="pill">${icon('edit')}Rename</button>
      <button class="icon-button" aria-label="Delete playlist">${icon('trash')}</button></div>`;
    const [play, rename, remove] = tools.querySelectorAll('button');
    const videos = collections.items(list.ids);
    play.disabled = !videos.length;
    play.onclick = () => collections.playAll(videos);
    rename.onclick = () => collections.edit(list);
    remove.onclick = () => collections.remove(list);
  }

  function libraryPage() {
    title.classList.add('visually-hidden');
    profileHeader(null, library.added, true);
    function shelf(key, tiles, empty) {
      const section = document.createElement('section');
      section.className = 'library-shelf';
      section.innerHTML = `<div class="shelf-heading"><h2>${sections[key]}</h2><a class="pill" href="index.html#${key}">View all</a></div>`;
      if (tiles.length) {
        const strip = document.createElement('div');
        strip.className = 'library-strip';
        strip.append(...tiles);
        section.append(strip);
      } else {
        const note = document.createElement('p');
        note.textContent = empty;
        section.append(note);
      }
      grid.append(section);
    }
    shelf(
      'history',
      library.history().slice(0, 8).map(cards.card),
      'Videos you watch will appear here.'
    );
    shelf('playlists', playlistTiles());
    shelf(
      'later',
      saved('saved').slice(0, 8).map(cards.card),
      'Choose Watch later on a video to save it here.'
    );
    shelf('liked', saved('liked').slice(0, 8).map(cards.card), 'Like a video to add it here.');
  }

  function historyPage() {
    const paused = library.read('pauseHistory') === '1';
    tools.innerHTML = `<div class="page-actions">
      <button class="pill">${icon(paused ? 'play' : 'pause')}${
      paused ? 'Resume' : 'Pause'
    } watch history</button>
      <button class="pill">${icon('trash')}Clear watch history</button></div>`;
    const [pause, clear] = tools.querySelectorAll('button');
    pause.onclick = () => {
      if (library.write('pauseHistory', paused ? '0' : '1'))
        window.dispatchEvent(new Event('librarychange'));
    };
    clear.onclick = () => account.clearHistory('history');
    clear.disabled = !library.history().length;
  }
  return { playlists, playlistPage, historyPage, libraryPage, channelPage };
})();
