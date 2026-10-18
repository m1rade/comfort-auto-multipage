import { units } from '../components/range/range.js';

const calculators = document.querySelectorAll('[data-credit-calc]');

// Расчёт кредита на этой же странице считает от итоговой цены машины,
// поэтому каждое изменение скидок уезжает к нему.
const pushPrice = total => {
  calculators.forEach(calc => {
    calc.dataset.creditPrice = total;
    calc.dispatchEvent(new CustomEvent('credit-price-change'));
  });
};

function connect(root) {
  const totalOut = root.querySelector('[data-car-total]');
  const discountOut = root.querySelector('[data-car-discount]');
  const toggles = root.querySelectorAll('.car-main__toggle .toggle__control');
  const base = Number(root.dataset.carPrice);

  if (!totalOut || !discountOut || !base) return;

  // Сумма включённых тумблеров — это и есть скидка: каждый несёт свой вычет
  // в value, поэтому отдельный атрибут с числом не нужен.
  const update = () => {
    let discount = 0;
    toggles.forEach(item => {
      if (item.checked) discount += Number(item.value) || 0;
    });

    const total = Math.max(base - discount, 0);

    discountOut.textContent = units.rub(discount);
    totalOut.textContent = units.rub(total);
    pushPrice(total);
  };

  toggles.forEach(item => item.addEventListener('change', update));
  update();
}

document.querySelectorAll('[data-car-price]').forEach(connect);
