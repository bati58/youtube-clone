(() => {
  const { videos, ui, library, icon } = window;
  const { byId, toast } = ui;

  function dialog(name) {
    const modal = byId(name + '-modal');
    const button = byId(name + '-button');
    const closeButton = byId(name + '-close');
    const firstInput = modal.querySelector('input');
    let origin;
    function open() {
      origin = document.activeElement;
      ui.closeDrawer();
      ui.closePopover();
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      byId('main-content').inert = true;
      byId('site-navigation').inert = true;
      firstInput.focus();
    }
    function close() {
      document.body.classList.remove('modal-open');
      byId('main-content').inert = false;
      byId('site-navigation').inert = false;
      if (origin?.offsetWidth && origin !== document.body) origin.focus();
      else if (name === 'sync') byId('account-button').focus();
      else if (button.offsetWidth || !byId('mobile-create').offsetWidth) button.focus();
      else byId('mobile-create').focus();
      modal.setAttribute('aria-hidden', 'true');
    }
    button.onclick = open;
    closeButton.innerHTML = icon('close');
    byId(name + '-cancel').onclick = closeButton.onclick = close;
    modal.onclick = (event) => {
      if (event.target === modal) close();
    };
    document.addEventListener('keydown', (event) => {
      if (modal.getAttribute('aria-hidden') !== 'false') return;
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const targets = modal.querySelectorAll('button:enabled, input:enabled');
      const last = targets[targets.length - 1];
      const from = event.shiftKey ? targets[0] : last;
      if (document.activeElement === from) {
        event.preventDefault();
        (event.shiftKey ? last : targets[0]).focus();
      }
    });
    if (location.hash === '#' + name) {
      history.replaceState(null, '', location.pathname);
      open();
    }
    return close;
  }

  const closeCreate = dialog('create');
  const closeSync = dialog('sync');
  const form = byId('create-form');
  const fileInput = byId('create-thumbnail-file');
  const preview = byId('create-thumbnail-preview');
  const titleInput = byId('create-title-input');
  const urlInput = byId('create-href-input');
  const submit = byId('create-submit');
  let upload = '';
  let loading = false;

  function validate() {
    const valid = library.youtubeId(urlInput.value.trim());
    urlInput.setCustomValidity(urlInput.value && !valid ? 'Enter a valid YouTube video link.' : '');
    submit.disabled = !titleInput.value.trim() || !valid || loading;
  }
  titleInput.oninput = urlInput.oninput = validate;
  validate();

  fileInput.onchange = () => {
    const file = fileInput.files[0];
    upload = '';
    loading = false;
    preview.replaceChildren();
    validate();
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Choose an image for your thumbnail.');
    const reader = new FileReader();
    loading = true;
    validate();
    reader.onload = () => {
      if (file !== fileInput.files[0]) return;
      upload = reader.result;
      const image = new Image();
      image.src = upload;
      image.alt = 'Thumbnail preview';
      preview.append(image);
      loading = false;
      validate();
    };
    reader.onerror = () => {
      loading = false;
      validate();
      toast('Could not read this thumbnail.');
    };
    reader.readAsDataURL(file);
  };

  form.onsubmit = (event) => {
    event.preventDefault();
    validate();
    if (submit.disabled) return;
    const data = new FormData(form);
    const href = urlInput.value.trim();
    const { current } = window.profiles;
    const author = data.get('author').trim();
    const owned = !author || author === current.name;
    const video = {
      id: 'local-' + Date.now(),
      title: titleInput.value.trim(),
      href,
      author: author || current.name,
      owned,
      thumbnail:
        upload ||
        data.get('thumbnail').trim() ||
        `https://i.ytimg.com/vi/${library.youtubeId(href)}/mqdefault.jpg`,
      duration: data.get('duration').trim(),
      channelImage: owned ? current.avatar : 'icons/guest.svg',
      stats: '0 views',
    };
    if (!library.add(video)) return;
    form.reset();
    upload = '';
    preview.replaceChildren();
    validate();
    closeCreate();
    window.dispatchEvent(new Event('videoadded'));
    toast('Video added');
  };

  async function pushVideosToGitHub(token, { owner, repo, path }) {
    if (!token) throw new Error('Enter a GitHub token.');
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const headers = { Authorization: 'token ' + token, Accept: 'application/vnd.github+json' };
    const response = await fetch(url, { method: 'GET', headers });
    if (![200, 404].includes(response.status))
      throw new Error('GitHub response ' + response.status);
    const body = {
      message: 'sync: update videos.json',
      content: btoa(
        unescape(encodeURIComponent(JSON.stringify(library.catalogData(videos), null, 2)))
      ),
    };
    if (response.status === 200) body.sha = (await response.json()).sha;
    const result = await fetch(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (![200, 201].includes(result.status)) throw new Error('GitHub response ' + result.status);
    return true;
  }

  window.pushVideosToGitHub = pushVideosToGitHub;
  const token = byId('sync-token');
  const remember = byId('sync-remember');
  const sync = byId('sync-submit');
  token.value = library.read('githubToken');
  remember.checked = Boolean(token.value);
  byId('sync-form').onsubmit = async (event) => {
    event.preventDefault();
    sync.disabled = true;
    const value = token.value.trim();
    try {
      await pushVideosToGitHub(value, {
        owner: 'bati58',
        repo: 'youtube.com-clone',
        path: 'data/videos.json',
      });
      library.write('githubToken', remember.checked ? value : '');
      if (!remember.checked) token.value = '';
      closeSync();
      toast('Videos synced');
    } catch (error) {
      toast('Sync failed. ' + error.message);
    } finally {
      sync.disabled = false;
    }
  };
})();
