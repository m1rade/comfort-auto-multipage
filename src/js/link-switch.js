// Группа ссылок, у которых часть query задаёт радиогруппа рядом: список марок
// ведёт на один листинг /cars, а тип автомобиля приклеивается к ссылке
// параметром. Свои параметры ссылки (марка) сохраняются.
//
// Соответствие «значение радио → query» лежит в разметке, а не здесь: иначе
// параметры пришлось бы держать в двух местах.

const apply = (links, query, keys) => {
  const params = new URLSearchParams(query);

  for (const link of links) {
    const url = new URL(link.getAttribute('href'), location.origin);

    // Чужие ключи не трогаем, свои сначала снимаем: иначе при переключении
    // накапливались бы прошлые значения.
    for (const key of keys) url.searchParams.delete(key);
    for (const [key, value] of params) url.searchParams.set(key, value);

    link.setAttribute('href', url.pathname + url.search);
  }
};

const init = group => {
  let queries;
  try {
    queries = JSON.parse(group.dataset.linkSwitch);
  } catch {
    return;
  }

  const radios = [...group.querySelectorAll('input[type="radio"]')];
  const links = [...group.querySelectorAll('[data-link-switch-links] [href]')];
  if (!radios.length || !links.length) return;

  const keys = new Set();
  for (const query of Object.values(queries)) {
    for (const key of new URLSearchParams(query).keys()) keys.add(key);
  }

  const update = value => {
    if (value in queries) apply(links, queries[value], keys);
  };

  // Возврат по «назад» восстанавливает отмеченное радио, но не ссылки —
  // поэтому стартовое состояние берём из разметки, а не из умолчания.
  group.addEventListener('change', event => {
    if (event.target.type === 'radio') update(event.target.value);
  });

  const checked = radios.find(radio => radio.checked);
  if (checked) update(checked.value);
};

document.querySelectorAll('[data-link-switch]').forEach(init);
