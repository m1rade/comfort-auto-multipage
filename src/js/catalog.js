const desktop = window.matchMedia('(min-width: 1280px)');

const catalog = document.querySelector('.catalog');

if (catalog) {
  // Форма фильтров и селект сортировки по одному экземпляру на страницу:
  // переносим сами узлы, иначе пришлось бы держать два набора полей
  // с одинаковыми именами.
  const movable = [
    ['catalog-filters', '[data-filters-home]', '[data-filters-slot]'],
    ['catalog-sort', '[data-sort-home]', '[data-sort-slot]'],
  ].map(([id, home, slot]) => ({
    node: document.getElementById(id),
    home: document.querySelector(home),
    slot: document.querySelector(slot),
  }));

  const place = () => {
    for (const { node, home, slot } of movable) {
      const target = desktop.matches ? home : slot;
      if (node && target && node.parentElement !== target) target.append(node);
    }
  };

  place();
  desktop.addEventListener('change', place);

  // Свёрнутый до иконки триггер не показывает выбранное значение, поэтому
  // отличие от исходной сортировки отмечаем заливкой.
  const sort = document.getElementById('catalog-sort');

  if (sort) {
    const initial = sort.getAttribute('data-default');
    const current = new URLSearchParams(location.search).get('sort');

    // Состояние снимаем с адреса, а не с sort.value: выбранное из разметки
    // значение wa-select добирает из опций отложенно, и до этого момента
    // его value — null, то есть «не как по умолчанию».
    sort.toggleAttribute('data-active', Boolean(current) && current !== initial);

    customElements.whenDefined('wa-select').then(() => {
      if (current) sort.value = current;
    });

    // Сортировка живёт в том же URL, что и фильтры, поэтому меняем только
    // свой ключ, а остальные параметры переносим как есть.
    sort.addEventListener('change', () => {
      const params = new URLSearchParams(location.search);

      if (sort.value === initial) params.delete('sort');
      else params.set('sort', sort.value);

      params.delete('page');

      const search = params.toString();
      location.assign(search ? `${location.pathname}?${search}` : location.pathname);
    });
  }

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-drawer-open]');

    if (opener) {
      const drawer = document.getElementById(opener.dataset.drawerOpen);
      if (drawer) drawer.open = true;
      return;
    }

    const closer = event.target.closest('[data-drawer-close]');
    if (closer) {
      closer.closest('wa-drawer').open = false;
    }
  });
}
