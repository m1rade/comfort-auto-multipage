// Фильтры живут в URL: сабмит уходит обычным GET на /cars?…, а после
// перезагрузки скрипт раскладывает параметры обратно по полям.

import { placeBanners } from '../../js/catalog-banners.js';

const form = document.getElementById('catalog-filters');
const exceptions = ['sort', 'search', 'page', 'page-size'];

if (form) {
  const SELECTOR = 'input[name], wa-select[name], wa-slider[name]';

  // Поля есть и внутри формы, и снаружи — ящики одиночных фильтров
  // привязаны к ней через form=. Имена при этом дублируются: одно и то же
  // «Цена от» живёт и в колонке, и в ящике.
  const fields = () => {
    const found = new Set();

    for (const scope of [form, ...document.querySelectorAll(`[form="${form.id}"]`)]) {
      if (scope.matches(SELECTOR)) found.add(scope);
      scope.querySelectorAll(SELECTOR).forEach(el => found.add(el));
    }

    return [...found];
  };

  const sliders = new Set(
    fields()
      .filter(el => el.localName === 'wa-slider')
      .map(el => el.getAttribute('name'))
  );

  // Текстовое поле слайдера дублирует его значение в отформатированном
  // виде — в URL ему делать нечего, синхронизацию держит range.js.
  const isMirror = name => name.endsWith('-value') && sliders.has(name.slice(0, -'-value'.length));

  const defaults = new Map(
    fields().map(el => {
      if (el.type === 'radio' || el.type === 'checkbox') return [el, el.defaultChecked ? el.value : ''];
      if (el.localName === 'wa-select') {
        return [el, el.querySelector('wa-option[selected]')?.getAttribute('value') ?? ''];
      }
      if (el.localName === 'wa-slider') return [el, el.getAttribute('value') ?? el.getAttribute('min') ?? ''];
      return [el, el.defaultValue];
    })
  );

  const read = el => {
    if (el.type === 'radio' || el.type === 'checkbox') return el.checked ? el.value || 'on' : '';
    return String(el.value ?? '');
  };

  const write = (el, value) => {
    if (el.type === 'radio') el.checked = el.value === value;
    else if (el.type === 'checkbox') el.checked = value !== '';
    else {
      el.value = value;
      // Программная установка не поднимает input, а текстовое поле
      // слайдера обновляется только по нему.
      if (el.localName === 'wa-slider') el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const query = () => {
    const params = new URLSearchParams();
    const taken = new Set();

    for (const el of fields()) {
      const name = el.getAttribute('name');
      if (el.disabled || isMirror(name) || taken.has(name)) continue;

      const value = read(el).trim();
      // Пустое и оставленное по умолчанию в URL не пишем: иначе ссылка
      // обрастает мусором, а дубль имени затирает заполненную половину.
      if (!value || value === defaults.get(el)) continue;

      taken.add(name);
      params.set(name, value);
    }

    // Сортировка в форму не входит, но ключ у неё в том же URL — иначе
    // сабмит фильтров сбрасывал бы выбранный порядок.
    const sort = new URLSearchParams(location.search).get('sort');
    if (sort) params.set('sort', sort);

    return params;
  };

  const restore = () => {
    const params = new URLSearchParams(location.search);
    if (![...params.keys()].length) return;

    for (const el of fields()) {
      const name = el.getAttribute('name');
      if (el.disabled || isMirror(name)) continue;

      write(el, params.get(name) ?? defaults.get(el));
    }
  };

  // Чип в ряду мобилки отмечает, что значение его фильтра уже в URL.
  // У пары «От — До» ключи с суффиксами, поэтому сверяем по префиксу.
  const markChips = () => {
    // sort — не фильтр: он не должен зажигать чип «Все фильтры».
    const keys = [...new URLSearchParams(location.search).keys()].filter(key => !exceptions.includes(key));
    const prefix = 'catalog-filter-';

    for (const chip of document.querySelectorAll(`[data-drawer-open^="${prefix}"]`)) {
      const name = chip.dataset.drawerOpen.slice(prefix.length);
      const used = keys.some(key => key === name || key.startsWith(`${name}-`));

      chip.classList.toggle('chip--active', used);
    }

    const all = document.querySelector('[data-drawer-open="catalog-filters-drawer"]');
    if (all) all.classList.toggle('chip--active', keys.length > 0);
  };

  // Поле одиночного фильтра существует дважды — в колонке и в ящике.
  // Держим половинки в синхроне: иначе в URL уедет значение той из них,
  // которую не трогали, а ящик будет показывать своё.
  const twins = new Map();

  for (const el of fields()) {
    const name = el.getAttribute('name');
    if (isMirror(name)) continue;

    twins.set(name, [...(twins.get(name) ?? []), el]);
  }

  let syncing = false;

  const sync = event => {
    const el = event.target;
    if (syncing || !(el instanceof Element)) return;

    const group = twins.get(el.getAttribute('name'));
    if (!group || group.length < 2) return;

    syncing = true;
    const value = read(el);
    for (const other of group) if (other !== el) write(other, value);
    syncing = false;
  };

  document.addEventListener('input', sync);
  document.addEventListener('change', sync);

  form.addEventListener('submit', event => {
    event.preventDefault();

    const search = query().toString();
    location.assign(search ? `${form.action}?${search}` : form.action);
  });

  // Сброс полей без сброса ссылки оставил бы фильтры и URL в разных
  // состояниях, поэтому уходим на чистый адрес.
  form.addEventListener('reset', event => {
    if (!location.search) return;

    event.preventDefault();

    const sort = new URLSearchParams(location.search).get('sort');
    location.assign(sort ? `${form.action}?sort=${sort}` : form.action);
  });

  // Выдача статична: в сетке лежат обе подборки, переключатель типа
  // оставляет видимой нужную.
  const applyType = () => {
    const type = new URLSearchParams(location.search).get('type') || 'all';

    for (const card of document.querySelectorAll('[data-car-type]')) {
      card.hidden = type !== 'all' && card.dataset.carType !== type;
    }
  };

  // Заголовок следует за маркой. Подпись берём из списка в селекте,
  // чтобы названия не пришлось дублировать в скрипте.
  const applyTitle = () => {
    const heading = document.querySelector('.catalog__title');
    const brand = new URLSearchParams(location.search).get('brand');
    if (!heading || !brand) return;

    const label = form.querySelector(`[name="brand"] wa-option[value="${brand}"]`)?.textContent.trim();
    if (label) heading.textContent = `Каталог ${label}`;
  };

  // Тип — единственный фильтр, который выдача применяет на месте: обе
  // подборки уже лежат в сетке, прятать и показывать нечего ждать от
  // сервера. Поэтому переключатель правит адрес и перекладывает карточки
  // без перезагрузки, а остальные фильтры по-прежнему уходят сабмитом.
  const switchType = event => {
    const el = event.target;
    if (el.name !== 'type' || !el.checked) return;

    const params = new URLSearchParams(location.search);

    // Значение по умолчанию в адресе не держим — как и в query().
    if (el.defaultChecked) params.delete('type');
    else params.set('type', el.value);

    // Подборка сменилась, прежний номер страницы к ней не относится.
    params.delete('page');

    const search = params.toString();
    history.replaceState(null, '', search ? `${location.pathname}?${search}` : location.pathname);

    applyType();
    placeBanners();
    markChips();
  };

  form.addEventListener('change', switchType);

  markChips();
  applyType();
  // Строго после applyType: раскладка считается по видимым карточкам.
  placeBanners();
  applyTitle();
  Promise.all(['wa-select', 'wa-slider'].map(tag => customElements.whenDefined(tag))).then(restore);
}
