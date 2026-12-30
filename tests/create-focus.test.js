/* eslint-env node, jest */
/** @jest-environment jsdom */
require('./load-page')('index.html');

test('modal traps focus and closes on Escape', () => {
  const createButton = document.getElementById('create-button');
  createButton.click();

  const modal = document.getElementById('create-modal');
  expect(modal.getAttribute('aria-hidden')).toBe('false');
  expect(document.getElementById('create-title-input')).toHaveFocus();

  const inputs = Array.from(modal.querySelectorAll('input, button'));
  expect(inputs.length).toBeGreaterThan(0);

  // focus first input
  inputs[0].focus();
  // simulate Shift+Tab when focus on first element -> should wrap to last
  const ev = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true });
  document.dispatchEvent(ev);
  expect(document.getElementById('create-cancel')).toHaveFocus();

  // simulate Escape to close
  const esc = new KeyboardEvent('keydown', { key: 'Escape' });
  document.dispatchEvent(esc);
  expect(modal.getAttribute('aria-hidden')).toBe('true');
  expect(createButton).toHaveFocus();
});
