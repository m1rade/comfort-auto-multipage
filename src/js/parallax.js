// Параллакс по курсору. Область пишет в себя долю смещения мыши от своего
// центра (-1…1 по каждой оси), а на сколько и в какую сторону ехать, решает
// CSS каждого декора — скрипт о самих картинках ничего не знает.
// На тач-устройствах наведения нет, и считать нечего.
if (window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('[data-parallax]').forEach(area => {
    const setShift = (x, y) => {
      area.style.setProperty('--parallax-x', x);
      area.style.setProperty('--parallax-y', y);
    };

    area.addEventListener('pointermove', event => {
      const { left, top, width, height } = area.getBoundingClientRect();

      setShift(((event.clientX - left) / width - 0.5) * 2, ((event.clientY - top) / height - 0.5) * 2);
    });

    area.addEventListener('pointerleave', () => setShift(0, 0));
  });
}
