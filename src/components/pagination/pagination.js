// Бэкенда нет, поэтому страница живёт только в URL: выдачу она пока не
// режет, но ссылка уже описывает состояние целиком — вместе с фильтрами.

const root = document.querySelector('.pagination');

if (root) {
  const list = root.querySelector('.pagination__list');
  const prev = root.querySelector('[data-pagination-prev]');
  const next = root.querySelector('[data-pagination-next]');
  const more = root.querySelector('[data-pagination-more]');

  const count = Number(list?.getAttribute('total')) || 0;
  const size = Number(list?.getAttribute('page-size')) || 1;
  const pages = Math.max(Math.ceil(count / size), 1);

  const current = Math.min(Math.max(Number(new URLSearchParams(location.search).get('page')) || 1, 1), pages);

  const go = page => {
    const params = new URLSearchParams(location.search);

    // Первая страница — значение по умолчанию, в ссылке ей делать нечего.
    if (page > 1) params.set('page', page);
    else params.delete('page');

    const search = params.toString();
    location.assign(search ? `${location.pathname}?${search}` : location.pathname);
  };

  // Недоступное направление убираем совсем, а не гасим: выключенная
  // кнопка здесь ничего не сообщает — следующей страницы просто нет.
  if (current > 1) prev?.removeAttribute('hidden');
  else prev?.remove();

  if (current >= pages) {
    next?.remove();
    more?.remove();
  }

  prev?.addEventListener('click', () => go(current - 1));

  for (const button of [next, more]) {
    button?.addEventListener('click', () => go(current + 1));
  }

  customElements.whenDefined('wa-pagination').then(() => {
    list.page = current;

    // Событие поднимается только из самого компонента: присвоение page
    // выше его не шлёт, так что рекурсии нет.
    list.addEventListener('wa-page-change', () => go(list.page));
  });
}
