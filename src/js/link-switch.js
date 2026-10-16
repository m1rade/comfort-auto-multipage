// Группа ссылок, у которых путь задаёт радиогруппа рядом: список марок ведёт
// либо в новые автомобили, либо в автомобили с пробегом. Query-часть ссылки
// (марка) не трогается — меняется только pathname.
//
// Соответствие «значение радио → путь» лежит в разметке, а не здесь: иначе
// маршруты пришлось бы держать в двух местах.

const apply = (links, path) => {
  for (const link of links) {
    const url = new URL(link.getAttribute('href'), location.origin);
    url.pathname = path;
    link.setAttribute('href', url.pathname + url.search);
  }
};

const init = group => {
  let paths;
  try {
    paths = JSON.parse(group.dataset.linkSwitch);
  } catch {
    return;
  }

  const radios = [...group.querySelectorAll('input[type="radio"]')];
  const links = [...group.querySelectorAll('[data-link-switch-links] [href]')];
  if (!radios.length || !links.length) return;

  const update = value => {
    if (paths[value]) apply(links, paths[value]);
  };

  group.addEventListener('change', event => {
    if (event.target.type === 'radio') update(event.target.value);
  });

  // Возврат по «назад» восстанавливает отмеченное радио, но не ссылки —
  // поэтому стартовое состояние берём из разметки, а не из умолчания.
  const checked = radios.find(radio => radio.checked);
  if (checked) update(checked.value);
};

document.querySelectorAll('[data-link-switch]').forEach(init);
