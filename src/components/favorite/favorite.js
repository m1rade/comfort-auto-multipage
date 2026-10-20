// Бэкенда нет: кнопка переключает только своё состояние — класс, подпись
// и aria-pressed. Делегирование, потому что карточки с кнопкой уезжают
// в ящик фильтров и в слайдеры уже после загрузки.

document.addEventListener('click', event => {
  const button = event.target.closest('[data-favorite]');
  if (!button) return;

  const added = button.classList.toggle('favorite--added');

  button.classList.toggle('favorite--default', !added);
  button.setAttribute('aria-pressed', String(added));

  const label = added ? button.dataset.favoriteRemove : button.dataset.favoriteAdd;
  if (label) button.setAttribute('aria-label', label);
});
