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
    const mark = () => sort.toggleAttribute('data-active', sort.value !== initial);

    sort.addEventListener('change', mark);
    customElements.whenDefined('wa-select').then(mark);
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
