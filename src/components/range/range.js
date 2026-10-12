const decimal = new Intl.NumberFormat('ru-RU');

// Форма существительного зависит от последних цифр: 21 месяц, 22 месяца,
// 25 месяцев. Порядок в тройке — для 1, для 2–4, для остальных.
const plural = (value, forms) => {
  const abs = Math.abs(value) % 100;
  const tail = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (tail > 1 && tail < 5) return forms[1];
  if (tail === 1) return forms[0];
  return forms[2];
};

const units = {
  rub: value => `${decimal.format(value)} ₽`,
  month: value => `${decimal.format(value)} ${plural(value, ['месяц', 'месяца', 'месяцев'])}`,
  year: value => `${decimal.format(value)} ${plural(value, ['год', 'года', 'лет'])}`,
};

function connect(root) {
  const slider = root.querySelector('.range__slider');
  const field = root.querySelector('.range__input');
  if (!slider || !field) return;

  const format = units[root.dataset.unit] || decimal.format;
  const push = () => {
    field.textContent = format(Number(slider.value));
  };

  slider.addEventListener('input', push);
  push();
}

customElements.whenDefined('wa-slider').then(() => {
  document.querySelectorAll('.range--with-input').forEach(connect);
});
