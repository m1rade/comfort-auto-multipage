// Блокировка прокрутки страницы под открытым ящиком: сам wa-drawer только
// вешает класс wa-scroll-lock на <html>, а правила к нему лежат в этом файле.
import '@awesome.me/webawesome/dist/styles/utilities/scroll-lock.css';

// Потолок высоты меню: --dropdown-menu-max-height на wa-dropdown.
// Через ::part(menu) его не задать: внутри стоит max-height с !important, а у
// !important побеждает стиль теневого дерева. Свой лист в том же shadow-root
// подключён позже — при равной специфичности побеждает он. Свободное место
// до края экрана, которое считает wa-popup, остаётся вторым ограничением.
const dropdownSheet = new CSSStyleSheet();
dropdownSheet.replaceSync(`
  #menu {
    max-height: min(
      var(--auto-size-available-height, 100dvh),
      var(--dropdown-menu-max-height, 100dvh)
    ) !important;
  }
`);

const limitDropdowns = () =>
  customElements.whenDefined('wa-dropdown').then(() =>
    document.querySelectorAll('wa-dropdown').forEach(async dropdown => {
      await dropdown.updateComplete;
      const root = dropdown.shadowRoot;
      if (!root.adoptedStyleSheets.includes(dropdownSheet)) {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, dropdownSheet];
      }
    })
  );

// Компоненты грузятся по факту присутствия тега на странице: все wa-* приходят
// из шаблонов, поэтому к моменту старта модуля разметка уже разобрана.
// Сборщик режет каждую ветку в свой чанк, общую базу выносит в shared.
const components = {
  'wa-select': () => import('@awesome.me/webawesome/dist/components/select/select.js'),
  'wa-dropdown': () => import('@awesome.me/webawesome/dist/components/dropdown/dropdown.js').then(limitDropdowns),
  'wa-tab-group': () => import('@awesome.me/webawesome/dist/components/tab-group/tab-group.js'),
  'wa-slider': () => import('@awesome.me/webawesome/dist/components/slider/slider.js'),
  'wa-drawer': () => import('@awesome.me/webawesome/dist/components/drawer/drawer.js'),
  'wa-pagination': () => import('@awesome.me/webawesome/dist/components/pagination/pagination.js'),
};

for (const [tag, load] of Object.entries(components)) {
  if (document.querySelector(tag)) load();
}
