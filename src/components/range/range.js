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

export const units = {
  rub: value => `${decimal.format(value)} ₽`,
  month: value => `${decimal.format(value)} ${plural(value, ['месяц', 'месяца', 'месяцев'])}`,
  year: value => `${decimal.format(value)} ${plural(value, ['год', 'года', 'лет'])}`,
};

// Срок кредита приходит в месяцах, а показывается годами с остатком:
// 56 → «4 года 8 месяцев», 60 → «5 лет», 8 → «8 месяцев».
units.term = value => {
  const years = Math.floor(value / 12);
  const months = value % 12;
  const parts = [];

  if (years) parts.push(units.year(years));
  if (months || !years) parts.push(units.month(months));

  return parts.join(' ');
};

// Обратное преобразование: текст поля → число для слайдера. По умолчанию
// берутся только цифры — разделители тысяч вернутся в поле после
// форматирования.
const digits = text => Number(text.replace(/\D/g, ''));

export const parsers = {
  term: text => {
    const years = text.match(/(\d+)\s*(?:г|л)/i);
    const months = text.match(/(\d+)\s*м/i);
    // Голое число без слов — это месяцы, как и значение слайдера.
    if (!years && !months) return digits(text);
    return (years ? Number(years[1]) * 12 : 0) + (months ? Number(months[1]) : 0);
  },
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

// Поле редактируемое: слайдер и input тянут значение друг у друга.
function connectField(root) {
  const slider = root.querySelector('.range__slider');
  const field = root.querySelector('.range__field--input .input__control');
  if (!slider || !field) return;

  const format = units[root.dataset.unit] || decimal.format;
  const parse = parsers[root.dataset.unit] || digits;

  const min = Number(slider.min);
  const max = Number(slider.max);
  const step = Number(slider.step) || 1;

  const show = value => {
    field.value = format(value);
  };

  const read = () => parse(field.value);

  const clamp = value => {
    const stepped = Math.round((value - min) / step) * step + min;
    return Math.min(Math.max(stepped, min), max);
  };

  slider.addEventListener('input', () => show(Number(slider.value)));

  // Пока печатают, значение не подрезаем и не переформатируем — иначе
  // прыгает каретка. Слайдер при этом уже идёт за введённым числом.
  field.addEventListener('input', () => {
    if (field.value.trim()) slider.value = clamp(read());
  });

  field.addEventListener('blur', () => {
    const value = clamp(read());
    slider.value = value;
    show(value);
  });

  show(Number(slider.value));
}

customElements.whenDefined('wa-slider').then(() => {
  document.querySelectorAll('.range--with-input').forEach(root => {
    if (root.querySelector('.range__field--input')) connectField(root);
    else connect(root);
  });
});
