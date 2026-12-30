// The original profile keeps its existing storage keys. Guest activity lasts one tab.
window.profiles = (() => {
  const initial = {
    id: 'default',
    name: 'PixelRoots Studio',
    handle: 'pixelrootsstudio',
    avatar: 'channel-pictures/mychannel.png',
    bio: '',
  };
  const guest = { id: 'guest', name: 'Guest', avatar: 'icons/guest.svg', handle: '', bio: '' };

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem('profiles'));
      if (Array.isArray(data) && data.some((item) => item.id === 'default')) return data;
    } catch {
      // The catalog remains usable when the browser blocks local storage.
    }
    return [initial];
  }

  function activeId() {
    try {
      return localStorage.getItem('activeProfile') || 'default';
    } catch {
      return 'default';
    }
  }

  const all = load();
  const id = activeId();
  const current = id === 'guest' ? guest : all.find((item) => item.id === id) || all[0];
  const signedIn = current.id !== 'guest';
  const prefix = current.id === 'default' ? '' : 'profile:' + current.id + ':';

  function showBanner(image, profile) {
    image.src = profile.banner || 'icons/channel-banner.svg';
    image.style.objectPosition = 'center ' + (profile.bannerPosition ?? 50) + '%';
  }

  function change(id, list) {
    try {
      if (list) localStorage.setItem('profiles', JSON.stringify(list));
      localStorage.setItem('activeProfile', id);
    } catch {
      window.ui.toast('Could not save the profile. Check your browser storage.');
      return false;
    }
    if (id === current.id) location.reload();
    else location.assign('index.html');
  }

  function refresh() {
    if (activeId() !== id || JSON.stringify(load()) !== JSON.stringify(all)) location.reload();
  }
  window.addEventListener('storage', (event) => {
    if (['profiles', 'activeProfile', null].includes(event.key)) refresh();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) refresh();
  });

  return { all, current, signedIn, prefix, change, showBanner };
})();
