// Листание целиком на CSS: трек — обычный скролл-контейнер с привязкой.
// Скрипт добавляет только то, чего в нём нет — буллеты, стрелки, переход по
// окончании видео и паузу роликов, которых сейчас не видно.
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

  const offsetOf = slide =>
    track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left;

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

  // Число слайдов в кадре меняется с шириной — вместе с ним едет и упор.
  if (prev || next) new ResizeObserver(syncArrows).observe(track);

  bullets[0]?.setAttribute('aria-current', 'true');
  syncArrows();
  playActive();
};

document.querySelectorAll('[data-slider]').forEach(init);
