// Листание целиком на CSS: трек — обычный скролл-контейнер с привязкой.
// Скрипт добавляет только то, чего в нём нет — буллеты, стрелки, перетаскивание
// мышью, переход по окончании видео и паузу роликов, которых сейчас не видно.
//
// Позиция всегда задаётся через scrollTo без behavior: так прокрутка берёт
// scroll-behavior из CSS, и отдельной ветки под prefers-reduced-motion
// здесь не нужно.

const init = root => {
  const track = root.querySelector('[data-slider-track]');
  const slides = [...root.querySelectorAll('.slider__slide')];
  if (!track || slides.length < 2) return;

  const bulletsBox = root.querySelector('[data-slider-bullets]');
  const videos = slides.map(slide => slide.querySelector('video'));
  let active = 0;

  // Точка привязки отстоит от края трека на scroll-padding: без поправки лента
  // доезжает мимо неё, и вернувшаяся привязка дёргает слайд на эту величину.
  // Отступ меняется только на брейкпоинтах, поэтому читаем его при ресайзе, а не на каждый замер.
  let snapPadding = 0;
  const readSnapPadding = () => {
    snapPadding = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  };
  readSnapPadding();

  const offsetOf = slide =>
    track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left - snapPadding;

  // Зацикливание нужно только автопереходу по окончании ролика: по стрелке
  // список должен упираться в край, а не перескакивать на другой конец.
  const goTo = (index, wrap = false) => {
    const last = slides.length - 1;
    const target = wrap
      ? slides[(index + slides.length) % slides.length]
      : slides[Math.min(Math.max(index, 0), last)];
    track.scrollTo({ left: offsetOf(target) });
  };

  const bullets = bulletsBox
    ? slides.map((_, index) => {
        const bullet = document.createElement('button');
        bullet.type = 'button';
        bullet.className = 'slider__bullet';
        bullet.setAttribute('aria-label', `Слайд ${index + 1} из ${slides.length}`);
        bullet.addEventListener('click', () => goTo(index));
        bulletsBox.append(bullet);
        return bullet;
      })
    : [];

  const playActive = () => {
    videos.forEach((video, index) => {
      if (!video) return;

      if (index !== active) {
        video.pause();
        return;
      }

      // Разметка отдаёт ролики с preload="none", чтобы первый экран не тянул
      // все видео сразу. Снимаем запрет в момент показа.
      if (video.preload === 'none') video.preload = 'auto';
      video.play().catch(() => {});
    });

    // Следующему хватит метаданных: к моменту перехода он уже знает размеры
    // и успевает начать буферизацию.
    const next = videos[(active + 1) % videos.length];
    if (next && next.preload === 'none') next.preload = 'metadata';
  };

  const setActive = index => {
    if (index === active) return;
    active = index;
    bullets.forEach((bullet, i) =>
      bullet.setAttribute('aria-current', String(i === index)),
    );
    playActive();
  };

  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');

  // Упор меряем по треку, а не по номеру слайда: когда в кадре их несколько,
  // список кончается раньше, чем последний слайд доедет до начала трека.
  const syncArrows = () => {
    if (!prev && !next) return;

    const max = track.scrollWidth - track.clientWidth;
    if (prev) prev.disabled = track.scrollLeft <= 1;
    if (next) next.disabled = track.scrollLeft >= max - 1;
  };

  // Активным считаем слайд, ближе всего подъехавший к началу трека: это
  // работает и когда слайд уже контейнера и соседи видны одновременно.
  const sync = () => {
    const base = track.scrollLeft;
    let nearest = 0;
    let min = Infinity;

    slides.forEach((slide, index) => {
      const distance = Math.abs(offsetOf(slide) - base);
      if (distance < min) {
        min = distance;
        nearest = index;
      }
    });

    setActive(nearest);
    syncArrows();
  };

  let ticking = false;
  track.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        sync();
      });
    },
    { passive: true },
  );

  prev?.addEventListener('click', () => goTo(active - 1));
  next?.addEventListener('click', () => goTo(active + 1));

  // --- Перетаскивание -----------------------------------------------------
  // Палец листает нативно, мышь и перо тащат ленту скриптом. Указатель
  // захватываем только после порога, иначе клики по ссылкам в слайдах не доходят.
  // Сдвиг, после которого лента листается на соседний слайд, даже если не дотянули до середины
  const FLICK = 30;
  let drag = null;
  let dragged = false;
  let settleTimer;

  track.addEventListener('pointerdown', event => {
    dragged = false;
    // Пока лента доезжает, новый захват оборвал бы анимацию и следующий слайд встал бы рывком
    if (root.classList.contains('is-settling')) return;
    if (event.pointerType !== 'touch' && event.button === 0) {
      drag = { x: event.clientX, left: track.scrollLeft, start: active, moved: false };
    }
  });

  track.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      root.classList.add('is-dragging');
    }
    track.scrollLeft = drag.left - dx;
  });

  // Привязку возвращаем только после доводки: включённая сразу, она мгновенно
  // прилипает к ближайшему слайду и плавной прокрутке уже некуда ехать
  const settled = () => {
    clearTimeout(settleTimer);
    root.classList.remove('is-settling');
  };

  const release = () => {
    const { moved, left, start } = drag ?? {};
    dragged = Boolean(moved);
    drag = null;
    if (!dragged) return;

    sync();
    const delta = track.scrollLeft - left;
    const target = active === start && Math.abs(delta) > FLICK ? start + Math.sign(delta) : active;

    root.classList.replace('is-dragging', 'is-settling');
    goTo(target);

    // Без scrollend, или если ехать некуда и его не будет, выручает таймер
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settled, 1000);
    requestAnimationFrame(() => track.addEventListener('scrollend', settled, { once: true }));
  };
  ['pointerup', 'pointercancel'].forEach(type => track.addEventListener(type, release));

  // Отпускание после перетаскивания не должно сработать кликом по слайду
  track.addEventListener(
    'click',
    event => {
      if (!dragged) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  // Иначе картинки и ссылки уходят в нативный drag и перетаскивание обрывается
  track.addEventListener('dragstart', event => event.preventDefault());

  videos.forEach((video, index) => {
    video?.addEventListener('ended', () => {
      if (index === active) goTo(active + 1, true);
    });
  });

  // Ролик за пределами экрана незачем проигрывать: он греет процессор и
  // тянет трафик, пока пользователь читает другую секцию.
  if (videos.some(Boolean)) {
    new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? playActive() : videos.forEach(video => video?.pause())),
      { threshold: 0.25 },
    ).observe(root);
  }

  // Число слайдов в кадре и отступ привязки меняются с шириной — вместе с ними едет и упор.
  new ResizeObserver(() => {
    readSnapPadding();
    syncArrows();
  }).observe(track);

  bullets[0]?.setAttribute('aria-current', 'true');
  syncArrows();
  playActive();
};

document.querySelectorAll('[data-slider]').forEach(init);
