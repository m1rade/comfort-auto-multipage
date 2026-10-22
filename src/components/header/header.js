import { isAnyOpen } from '../../js/expand.js';
import { searchTags, searchHints } from '../../data/nav-links.json';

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
    threshold: 0,
  }
);

// Start observing
heroSections.forEach(hero => {
  observer.observe(hero);
});

// Чипы и частые запросы подставляют свой текст в поле поиска. Полей два:
// полоса под шапкой на мобилке и поле внутри панели на десктопе — видно
// всегда одно. Пишем сразу в оба, чтобы набранное пережило смену ширины,
// а фокус отдаём тому, что сейчас в потоке.
const search = document.querySelector('.search');
const searchInputs = search ? [...search.querySelectorAll('input[name="search"]')] : [];
const setSearchValue = value => searchInputs.forEach(input => (input.value = value));

search?.addEventListener('click', event => {
  const source = event.target.closest('[data-search-slug]');
  if (!source) return;

  setSearchValue(source.dataset.searchSlug);
  searchInputs.find(input => input.getClientRects().length)?.focus();
});

// Чип и частый запрос — это уже готовый фильтр каталога, и их ссылка и есть
// нужный URL. Поэтому совпавший с таким пунктом запрос уходит сразу на
// фильтры, а всё остальное — обычным ?search=, который разберёт бэкенд.
const normalize = value => value.trim().toLowerCase().replace(/ё/g, 'е');

const presets = new Map([...searchTags, ...searchHints].map(item => [normalize(item.text), item.href]));

search?.addEventListener('submit', event => {
  const value = event.target.querySelector('input[name="search"]')?.value ?? '';
  const href = presets.get(normalize(value));

  if (!href) return;

  event.preventDefault();
  location.assign(href);
});

export const clearSearchInput = () => setSearchValue('');
