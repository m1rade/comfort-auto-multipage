// Цепочка марка → модель → поколение. Ведомый селект держит в разметке
// опции для всех родителей сразу, каждая помечена data-атрибутом с
// родительским значением; скрипт оставляет только подходящие. Пока
// родитель пуст, список пуст и заперт.

const LINKS = [
  { parent: 'brand', child: 'model' },
  { parent: 'model', child: 'generation' },
];

const links = [];

const collect = () => {
  for (const { parent, child } of LINKS) {
    for (const childEl of document.querySelectorAll(`wa-select[name="${child}"]`)) {
      const scope = childEl.closest('form') ?? document;
      const parentEl = scope.querySelector(`wa-select[name="${parent}"]`);
      if (!parentEl) continue;

      links.push({ parentEl, childEl, key: parent, options: [...childEl.querySelectorAll('wa-option')] });
    }
  }
};

const refresh = link => {
  const { parentEl, childEl, key, options } = link;
  const value = parentEl.value;
  const allowed = value ? options.filter(option => option.dataset[key] === value) : [];

  for (const option of options) option.remove();
  for (const option of allowed) childEl.append(option);

  if (!allowed.some(option => option.value === childEl.value)) childEl.value = '';
  childEl.disabled = allowed.length === 0;

  // Сброшенный ведомый селект сам родитель для следующего в цепочке.
  for (const next of links) if (next.parentEl === childEl) refresh(next);
};

customElements.whenDefined('wa-select').then(() => {
  collect();
  if (!links.length) return;

  document.addEventListener('change', event => {
    for (const link of links) if (link.parentEl === event.target) refresh(link);
  });

  // Фильтры листинга раскладывают значения из URL после того же
  // whenDefined, поэтому первый проход ждёт конца текущего кадра.
  requestAnimationFrame(() => links.forEach(refresh));
});
