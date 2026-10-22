import { Fancybox } from './fancybox-config.js';

const INTERVAL = 3 * 60 * 1000;
const SELECTOR = '#mega-sales';

// Модалка лежит в base.njk на каждой странице, но Fancybox может быть не
// поднят (CDN не ответил) — тогда таймер просто не заводим.
if (Fancybox && document.querySelector(SELECTOR)) {
  setInterval(() => {
    // Поверх открытой модалки (в том числе этой же) не лезем: пропускаем
    // такт и показываем на следующем.
    if (Fancybox.getInstance()) return;

    Fancybox.show([{ src: SELECTOR, type: 'inline' }], {
      closeButton: false,
      dragToClose: true,
    });
  }, INTERVAL);
}
