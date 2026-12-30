(() => {
  const { library, ui, icon } = window;
  const field = ui.byId('search-input');
  const form = field.form;
  const list = document.createElement('div');
  list.id = 'search-options';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Search suggestions');
  form.append(list);
  field.setAttribute('role', 'combobox');
  field.setAttribute('aria-autocomplete', 'list');
  field.setAttribute('aria-controls', list.id);
  field.setAttribute('aria-expanded', 'false');
  function catalogTerms() {
    return library.catalog.flatMap((video) => [video.author, ...(video.topics || []), video.title]);
  }
  let active = -1;
  let options = [];

  function close() {
    list.hidden = true;
    field.setAttribute('aria-expanded', 'false');
    field.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function show() {
    close();
    if (document.activeElement !== field) return;
    const query = field.value.trim().toLowerCase();
    const recent = library.readList('searches');
    const matches = query
      ? catalogTerms().filter((value) => value.toLowerCase().includes(query))
      : [];
    options = [
      ...new Set([...recent.filter((value) => value.toLowerCase().includes(query)), ...matches]),
    ].slice(0, 8);
    if (!options.length) return;
    list.replaceChildren();
    for (const [index, value] of options.entries()) {
      const item = document.createElement('div');
      item.id = 'suggestion-' + index;
      item.setAttribute('role', 'option');
      const previous = recent.includes(value);
      item.innerHTML = icon(previous ? 'history' : 'search') + '<span></span>';
      item.querySelector('span').textContent = value;
      item.onclick = () => {
        field.value = value;
        form.requestSubmit();
      };
      if (previous) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.setAttribute('aria-label', 'Remove search ' + value);
        remove.innerHTML = icon('close');
        remove.onclick = (event) => {
          event.stopPropagation();
          library.write('searches', JSON.stringify(recent.filter((entry) => entry !== value)));
          field.focus();
          show();
        };
        item.append(remove);
      }
      list.append(item);
    }
    list.hidden = false;
    field.setAttribute('aria-expanded', 'true');
  }

  field.addEventListener('keydown', (event) => {
    if (list.hidden && ['ArrowDown', 'ArrowUp'].includes(event.key)) show();
    if (list.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      active =
        event.key === 'ArrowDown'
          ? (active + 1) % options.length
          : (active <= 0 ? options.length : active) - 1;
      [...list.children].forEach((item, index) =>
        item.setAttribute('aria-selected', String(index === active))
      );
      const item = list.children[active];
      field.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView?.({ block: 'nearest' });
    } else if (event.key === 'Enter' && active >= 0) {
      field.value = options[active];
    }
  });
  list.addEventListener('mousedown', (event) => event.preventDefault());
  field.addEventListener('focus', show);
  field.addEventListener('click', show);
  field.addEventListener('input', show);
  form.addEventListener('focusout', (event) => {
    if (!form.contains(event.relatedTarget)) close();
  });
  form.addEventListener('submit', () => {
    close();
    const query = field.value.trim();
    if (query && library.read('pauseSearch') !== '1') {
      const recent = library.readList('searches').filter((entry) => entry !== query);
      library.write('searches', JSON.stringify([query, ...recent].slice(0, 8)));
    }
  });
})();
