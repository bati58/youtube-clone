/* eslint-env node */
const fs = require('fs');
const path = require('path');

// Load the deferred scripts in the same order as the browser.
module.exports = (page, query = '') => {
  window.history.replaceState({}, '', '/' + page + query);
  document.documentElement.innerHTML = fs.readFileSync(path.resolve(__dirname, '..', page), 'utf8');
  for (const script of document.querySelectorAll('script[src]')) {
    require('../' + script.getAttribute('src'));
  }
};
