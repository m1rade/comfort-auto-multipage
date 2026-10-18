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

  const update = () => {
    // Без слайдера стоимости её берём из data-credit-price: на странице
    // автомобиля цена фиксирована и в параметрах её не показывают.
    const total = price ? Number(price.value) : Number(root.dataset.creditPrice);
    if (!total) return;

    const amount = Math.max(total - Number(payment.value), 0);
    const months = Number(term.value);

    amountOut.textContent = units.rub(amount);
    monthlyOut.textContent = `от ${units.rub(Math.round(annuity(amount, months, rate)))}`;
  };

  [price, payment, term].forEach(slider => {
    if (slider) slider.addEventListener('input', update);
  });

  update();
}

customElements.whenDefined('wa-slider').then(() => {
  document.querySelectorAll('[data-credit-calc]').forEach(connect);
});
