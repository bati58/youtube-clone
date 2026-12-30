/* eslint-env node, jest */
/** @jest-environment jsdom */
require('./load-page')('index.html');

test('renders video grid with items', () => {
  const grid = document.getElementById('video-grid');
  expect(grid).not.toBeNull();

  // The render script self-executes during require; just assert there are child nodes
  expect(grid.innerHTML.length).toBeGreaterThan(0);
});
