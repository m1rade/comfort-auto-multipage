// Баннеры стоят в разметке по невыбранному фильтру — после второй и после
// четвёртой карточки. Когда фильтр прячет часть выдачи, эти позиции
// перестают совпадать с видимым списком, поэтому баннеры раскладываются
// заново: по одному после каждой второй оставшейся карточки.

const STEP = 2;

export const placeBanners = () => {
  const grid = document.querySelector('.catalog__grid');
  if (!grid) return;

  const banners = grid.querySelectorAll('[data-catalog-banner]');
  const cards = [...grid.querySelectorAll('.car-card:not([hidden])')];

  banners.forEach((banner, index) => {
    // Карточки собраны до перестановки, поэтому якорь для следующего
    // баннера считается по исходному списку и не съезжает.
    const anchor = cards[(index + 1) * STEP - 1];

    // Карточек не хватило на полный отрезок перед баннером: показать его
    // было бы можно только в начале выдачи или вторым подряд.
    banner.hidden = !anchor;
    if (anchor) anchor.after(banner);
  });
};
