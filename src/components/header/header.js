import { closeAll } from '../../js/expand.js';

// Шапка уезжает вверх при скролле вниз и возвращается при скролле вверх.
// Порог нужен, чтобы она не дёргалась у самого верха страницы и на отскоке
// прокрутки в мобильных браузерах.

const container = document.querySelector('.header__container');

if (container) {
  const threshold = 10;
  let last = window.scrollY;
  let ticking = false;

  const update = () => {
    const current = Math.max(window.scrollY, 0);

    if (current <= threshold) {
      container.classList.remove('is-hidden');
    } else if (Math.abs(current - last) > 5) {
      const hide = current > last;
      container.classList.toggle('is-hidden', hide);
      // Уехавшая шапка не должна утаскивать с собой раскрытое меню.
      if (hide) closeAll();
    }

    last = current;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );
}
