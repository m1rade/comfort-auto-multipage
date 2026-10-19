import { isAnyOpen } from '../../js/expand.js';

// Шапка уезжает вверх при скролле вниз и возвращается при скролле вверх.
// Порог нужен, чтобы она не дёргалась у самого верха страницы и на отскоке
// прокрутки в мобильных браузерах.

const container = document.querySelector('.header__container');
const heroSections = document.querySelectorAll('.hero');

if (container) {
  const threshold = 10;
  let last = window.scrollY;
  let ticking = false;

  const update = () => {
    const current = Math.max(window.scrollY, 0);

    if (isAnyOpen()) {
      container.classList.remove('is-hidden');
      last = current;
      ticking = false;
      return;
    }

    if (current <= threshold) {
      container.classList.remove('is-hidden');
    } else if (Math.abs(current - last) > 5) {
      container.classList.toggle('is-hidden', current > last);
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

// Подгоняем отступ основного контента
// Отступ считается по размеру хэдера. Обзёрвер нужен, так как размер динамический
new ResizeObserver(([entry]) => {
  const h = entry.borderBoxSize?.[0].blockSize ?? entry.contentRect.height;
  document.body.style.setProperty('--header-h', `${h}px`);
}).observe(container);

// Инвертируем цвет хэдера, если он над секцией «Hero»
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        container.classList.remove('header--inverted');
      } else {
        container.classList.add('header--inverted');
      }
    });
  },
  {
    threshold: 0
  }
);

// Start observing
heroSections.forEach(hero => {
  observer.observe(hero);
});
