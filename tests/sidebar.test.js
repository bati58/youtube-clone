const loadPage = require('./load-page');
localStorage.setItem('sidebar:explore-links', '0');
loadPage('index.html');

const toggle = (id) => document.querySelector('.group-toggle[aria-controls="' + id + '"]');

test('sidebar groups restore their own settings and leave section links accessible', () => {
  expect(document.getElementById('explore-links')).not.toBeVisible();
  expect(toggle('explore-links')).toHaveAttribute('aria-expanded', 'false');
  expect(document.getElementById('personal-links')).toBeVisible();
  for (const id of ['personal-links', 'channel-list', 'service-links']) {
    const button = toggle(id);
    button.click();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(id)).not.toBeVisible();
    expect(localStorage.getItem('sidebar:' + id)).toBe('0');
    button.click();
    expect(document.getElementById(id)).toBeVisible();
  }
  expect(document.querySelector('.group-title a[data-section="library"]')).toHaveAttribute(
    'href',
    'index.html#library'
  );
  expect(document.getElementById('explore-links')).not.toBeVisible();
});

test('rebuilding subscription rows keeps the submenu collapsed', () => {
  const button = toggle('channel-list');
  button.click();
  window.ui.updateChannels();
  expect(document.getElementById('channel-list')).not.toBeVisible();
  button.click();
  expect(document.querySelector('#channel-list .sidebar-link')).toBeVisible();
});
