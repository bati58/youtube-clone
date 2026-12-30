window.collections = (() => {
  const { icon, library, ui, profiles } = window;
  function items(ids) {
    const catalog = new Map(library.catalog.map((item) => [item.id, item]));
    return ids.map((id) => catalog.get(id)).filter(Boolean);
  }
  const lists = () => library.readList('playlists');
  const queueKey = profiles.prefix + 'queue';
  let expanded = false;
  const panel = document.createElement('aside');
  panel.className = 'queue-panel';
  panel.setAttribute('aria-label', 'Queue');
  document.body.append(panel);
  const now = new URLSearchParams(location.search).get('id');

  function queue() {
    try {
      return items(JSON.parse(sessionStorage.getItem(queueKey) || '[]'));
    } catch {
      return [];
    }
  }

  function updateQueue(videos) {
    try {
      sessionStorage.setItem(queueKey, JSON.stringify(videos.map((v) => v.id)));
    } catch {
      ui.toast('Could not update the queue.');
      return false;
    }
    drawQueue();
    return true;
  }

  function enqueue(video) {
    const list = queue();
    expanded = true;
    if (!list.includes(video)) list.push(video);
    updateQueue(list);
  }

  function nextVideo() {
    const list = queue();
    const index = list.findIndex((v) => v.id === now);
    return index >= 0 ? list[index + 1] : undefined;
  }

  function playAll(videos) {
    if (!videos.length || !updateQueue(videos)) return;
    location.assign('watch.html?id=' + encodeURIComponent(videos[0].id) + '&queue=1');
  }

  function drawQueue() {
    const list = queue();
    panel.hidden = !list.length;
    if (panel.hidden) return;
    panel.innerHTML = `<div class="queue-bar">
      <button class="queue-toggle" aria-expanded="${expanded}">${icon('queue')}Queue · ${
      list.length
    }${icon('down')}</button>
      <button class="icon-button" aria-label="Clear queue">${icon('close')}</button>
      </div><div class="queue-rows"></div>`;
    panel.querySelector('.queue-toggle').onclick = () => {
      expanded = !expanded;
      drawQueue();
      panel.querySelector('.queue-toggle').focus();
    };
    panel.querySelector('.icon-button').onclick = () => updateQueue([]);
    const rows = panel.lastElementChild;
    rows.hidden = !expanded;
    for (const video of list) {
      const row = document.createElement('div');
      row.className = 'queue-row';
      row.innerHTML = `<a><img alt=""><span></span></a>
       <button class="icon-button" aria-label="Remove from queue">${icon('close')}</button>`;
      const a = row.querySelector('a');
      a.href = 'watch.html?id=' + encodeURIComponent(video.id) + '&queue=1';
      if (video.id === now) a.setAttribute('aria-current', 'true');
      row.querySelector('img').src = video.thumbnail;
      row.querySelector('span').textContent = video.title;
      row.querySelector('button').onclick = () =>
        updateQueue(list.filter((item) => item !== video));
      rows.append(row);
    }
  }
  drawQueue();
  window.addEventListener('pageshow', drawQueue);

  function update(next) {
    if (!library.write('playlists', JSON.stringify(next))) return false;
    window.dispatchEvent(new Event('librarychange'));
    return true;
  }

  function edit(playlist, video) {
    const modal = ui.dialog(
      playlist ? 'Rename playlist' : 'New playlist',
      `
      <form>
        <label for="playlist-name">Title</label><input id="playlist-name" maxlength="80" placeholder="Choose a title" autofocus required>
        <p>Private · Saved on this device</p>
        <div class="modal-actions">
          <button type="button" class="pill">Cancel</button>
          <button class="pill primary">${playlist ? 'Save' : 'Create'}</button>
        </div>
      </form>`
    );
    const name = modal.querySelector('input');
    name.value = playlist?.name || '';
    modal.querySelector('.modal-actions [type=button]').onclick = () => modal.close();
    modal.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      const title = name.value.trim();
      if (!title) return name.focus();
      const list = lists();
      const next = playlist
        ? list.map((item) => (item.id === playlist.id ? { ...item, name: title } : item))
        : [{ id: String(Date.now()), name: title, ids: video ? [video.id] : [] }, ...list];
      if (!update(next)) return;
      modal.close();
      ui.toast(playlist ? 'Playlist renamed' : 'Playlist created');
    };
  }

  function remove(playlist) {
    ui.confirmAction(
      'Delete playlist?',
      '“' + playlist.name + '” will be removed from this profile. The videos will stay available.',
      'Delete',
      () => {
        if (!update(lists().filter((item) => item.id !== playlist.id))) return;
        location.assign('index.html#playlists');
      }
    );
  }

  function saveLater(video) {
    const key = 'saved:' + video.id;
    const saved = library.read(key) === '1';
    if (!library.write(key, saved ? '0' : '1')) return false;
    ui.toast(saved ? 'Removed from Watch later' : 'Saved to Watch later');
    window.dispatchEvent(new Event('librarychange'));
    return true;
  }

  function saveTo(video) {
    const modal = ui.dialog(
      'Save video to…',
      `
      <div class="save-list"></div>
      <button class="pill add-list">${icon('add')}New playlist</button>`
    );
    const target = modal.querySelector('.save-list');
    function choice(label, checked, toggle) {
      const row = document.createElement('label');
      row.innerHTML = '<input type="checkbox"><span></span>';
      row.querySelector('span').textContent = label;
      const input = row.querySelector('input');
      input.checked = checked;
      input.onchange = () => {
        if (!toggle(input.checked)) input.checked = !input.checked;
      };
      target.append(row);
    }
    choice('Watch later', library.read('saved:' + video.id) === '1', () => saveLater(video));
    for (const playlist of lists()) {
      choice(playlist.name, playlist.ids.includes(video.id), (selected) => {
        const updated = lists().map((item) => {
          if (item.id !== playlist.id) return item;
          const ids = item.ids.filter((id) => id !== video.id);
          if (selected) ids.push(video.id);
          return { ...item, ids };
        });
        return update(updated);
      });
    }
    modal.querySelector('.add-list').onclick = () => {
      modal.close();
      edit(null, video);
    };
  }
  return { items, lists, edit, remove, saveTo, saveLater, enqueue, nextVideo, playAll };
})();
