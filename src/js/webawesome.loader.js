// Блокировка прокрутки страницы под открытым ящиком: сам wa-drawer только
// вешает класс wa-scroll-lock на <html>, а правила к нему лежат в этом файле.
import '@awesome.me/webawesome/dist/styles/utilities/scroll-lock.css';

// Компоненты грузятся по факту присутствия тега на странице: все wa-* приходят
// из шаблонов, поэтому к моменту старта модуля разметка уже разобрана.
// Сборщик режет каждую ветку в свой чанк, общую базу выносит в shared.
const components = {
  'wa-select': () => import('@awesome.me/webawesome/dist/components/select/select.js'),
  'wa-dropdown': () => import('@awesome.me/webawesome/dist/components/dropdown/dropdown.js'),
  'wa-tab-group': () => import('@awesome.me/webawesome/dist/components/tab-group/tab-group.js'),
  'wa-slider': () => import('@awesome.me/webawesome/dist/components/slider/slider.js'),
  'wa-drawer': () => import('@awesome.me/webawesome/dist/components/drawer/drawer.js'),
  'wa-pagination': () => import('@awesome.me/webawesome/dist/components/pagination/pagination.js'),
};

for (const [tag, load] of Object.entries(components)) {
  if (document.querySelector(tag)) load();
}
