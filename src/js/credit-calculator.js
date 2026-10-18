import { units } from '../components/range/range.js';

const DEFAULT_RATE = 3.9;

// Аннуитет: платёж одинаков весь срок, меняется только доля процентов в нём.
const annuity = (amount, months, annualRate) => {
  if (!months) return 0;

  const rate = annualRate / 100 / 12;
  if (!rate) return amount / months;

  return (amount * rate) / (1 - (1 + rate) ** -months);
};

function connect(root) {
  const price = root.querySelector('[name="car-price"]');
  const payment = root.querySelector('[name="down-payment"]');
  const term = root.querySelector('[name="credit-term"]');
  const amountOut = root.querySelector('[data-credit-result="amount"]');
  const monthlyOut = root.querySelector('[data-credit-result="monthly"]');

  if (!payment || !term || !amountOut || !monthlyOut) return;

  const rate = Number(root.dataset.creditRate) || DEFAULT_RATE;
  // Вторая подпись под слайдером — его верхняя граница.
  const paymentLimitText = payment.querySelectorAll('.range__value')[1];

  // Взнос не может быть больше цены машины, поэтому потолок слайдера едет
  // за ней. Если цена неизвестна, граница остаётся той, что в разметке.
  const limitPayment = total => {
    if (total === Number(payment.max)) return;

    payment.max = total;
    if (paymentLimitText) paymentLimitText.textContent = units.rub(total);

    if (Number(payment.value) > total) {
      payment.value = total;
      payment.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const update = () => {
    // Без слайдера стоимости её берём из data-credit-price, а если нет и его —
    // из верхней границы взноса, и тогда менять там нечего.
    const total = price
      ? Number(price.value)
      : Number(root.dataset.creditPrice || payment.max);
    if (!total) return;

    limitPayment(total);

    const amount = Math.max(total - Number(payment.value), 0);
    const months = Number(term.value);

    amountOut.textContent = units.rub(amount);
    monthlyOut.textContent = `от ${units.rub(Math.round(annuity(amount, months, rate)))}`;
  };

  [price, payment, term].forEach(slider => {
    if (slider) slider.addEventListener('input', update);
  });

  // Цену машины может менять карточка автомобиля — тумблерами скидок.
  root.addEventListener('credit-price-change', update);

  update();
}

customElements.whenDefined('wa-slider').then(() => {
  document.querySelectorAll('[data-credit-calc]').forEach(connect);
});
