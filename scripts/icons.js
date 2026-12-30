// Shared inline SVGs inherit the foreground color in either theme.
window.icon = (() => {
  const paths = {
    comment:
      'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9l-6 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 8h10M7 13h6',
    compass:
      'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.5 7.5l-2.8 6.2-6.2 2.8 2.8-6.2ZM10.3 10.3l3.4 3.4',
    edit: 'M4 16 16.5 3.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1Zm10-10 4 4',
    camera:
      'M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    switch: 'M5 8h15l-4-4m3 12H4l4 4M4 8v5m16 3v-5',
    logout: 'M11 3H4v18h7m-2-9h13l-5-5m5 5-5 5',
    studio: 'm12 2 9 5v10l-9 5-9-5V7ZM10 9v6l5-3Z',
    purchases: 'M3 5h18v14H3ZM3 10h18M6 15h5',
    settings:
      'm10 2-1 3-2 1-3-.2-2 3.5 2.2 2v1.4l-2.2 2 2 3.5 3-.2 2 1 1 3h4l1-3 2-1 3 .2 2-3.5-2.2-2v-1.4l2.2-2-2-3.5-3 .2-2-1-1-3ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    keyboard:
      'M2 5h20v14H2ZM5 9h.3M9 9h.3M13 9h.3M17 9h.3M6 12h.3M10 12h.3M14 12h.3M18 12h.3M8 15h8',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2c-1.5 1-2 1.5-2 3m0 3h.1',
    feedback: 'M3 3h18v14H8l-5 4ZM12 6v5m0 3h.1',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20Z',
    privacy: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6Zm-4 10 3 3 5-6',
    queue: 'M2 4h14M2 9h8M2 14h6m3-3h11v9H11Z',
    theater: 'M2 5h20v14H2ZM5 8h14v8H5Z',
    filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7Zm6 10h4v4h-4Z',
    trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 5v6m4-6v6',
    pause: 'M8 5v14m8-14v14',
    play: 'M6 3v18l15-9Z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    menu: 'M3 6h18M3 12h18M3 18h18',
    back: 'M20 12H4m7-7-7 7 7 7',
    next: 'm9 6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    close: 'M5 5l14 14M19 5 5 19',
    add: 'M12 3v18M3 12h18',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    bell: 'M10 4a2 2 0 1 1 4 0c2.6.9 4.5 3 4.5 6.5V15l2 3H3.5l2-3v-4.5C5.5 7 7.4 4.9 10 4Zm0 16a2.2 2.2 0 0 0 4 0',
    home: 'M3.5 10 12 3l8.5 7v11H14v-6H10v6H3.5Z',
    shorts:
      'M9 5 15 2a4 4 0 0 1 4 7l-3 1.5 2 .9a3.8 3.8 0 0 1 0 6.8L9 22a4 4 0 0 1-4-7l3-1.5-2-.9a3.8 3.8 0 0 1 0-6.8Z',
    subscriptions:
      'M7 3h10M4.5 6h15M4 9h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z',
    history: 'M3 11a9 9 0 1 1 2 7M2 5v6h6m4-4v5l4 2.5',
    playlists: 'M3 5h17M3 11h10M3 17h8',
    videos: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z',
    later: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6.5V12l4 2.5',
    liked:
      'M7 10H3v11h4V10l4-7a1.3 1.3 0 0 1 2.4.6L13 9h6a2 2 0 0 1 2 2.5l-2 7.6a2.6 2.6 0 0 1-2.5 1.9H7',
    share: 'M14 4v5C7 9 3 13 2.5 20 5 16 9 15 14 15v5l8-8Z',
    save: 'M3 5h15M3 11h10M3 17h7m8-4v8m-4-4h8',
    check: 'm4 12 5 5L20 6',
    music:
      'M10 17V5l10-2v12M10 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm10-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0ZM10 9l10-2',
    explore:
      'M12 22a8 8 0 0 1-8-8c0-2 1-5 3-7 0 2 1 3 2 3C11 8 12 5 11 2c4 1 9 7 9 12a8 8 0 0 1-8 8Zm0-9c-3 3-5 8 0 9 5-1 3-6 0-9Z',
    learning: 'M2 9 12 4l10 5-10 5L2 9Zm4 2v6l6 3 6-3v-6m4-2v8',
    theme: 'M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z',
    sync: 'M3 11a9 9 0 0 1 15-6l3 3V3m0 5h-5m5 5a9 9 0 0 1-15 6l-3-3v5m0-5h5',
    open: 'M11 4H4v16h16v-7m0-9-11 11M13 4h7v7',
    user: 'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM15.5 9.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM5 19a8.2 8.2 0 0 1 14 0',
  };
  const fills = {
    shorts: 'M10 9v6l5-3Z',
    subscriptions: 'M10 12v6l5-3Z',
    videos: 'M10 8v8l6-4Z',
    playlists: 'M15 12v10l7-5Z',
    mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Zm-4 6h1.6v1A5.4 5.4 0 0 0 17.4 12v-1H19v1a7 7 0 0 1-6.2 6.95V22h-1.6v-3.05A7 7 0 0 1 5 12Z',
    more: 'M12 4a1.65 1.65 0 1 1 0 3.3A1.65 1.65 0 1 1 12 4M12 10.35a1.65 1.65 0 1 1 0 3.3 1.65 1.65 0 1 1 0-3.3M12 16.7a1.65 1.65 0 1 1 0 3.3 1.65 1.65 0 1 1 0-3.3',
    verified: 'M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22Zm-2 16-5-5 1.5-1.5L10 14l7.5-7.5L19 8Z',
  };

  return (name) => {
    const line = paths[name] ? `<path d="${paths[name]}"/>` : '';
    const fill = fills[name]
      ? `<path stroke="none" fill="currentColor" fill-rule="evenodd" d="${fills[name]}"/>`
      : '';
    return `<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"
      stroke-linejoin="round">${line}${fill}</svg>`;
  };
})();
