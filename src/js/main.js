// Точка входа. Остальной интерактив (слайдер героя, табы фильтра, модалки,
// калькулятор кредита) появится вместе с секциями.

import './expand.js';
import './link-switch.js';
import '../components/header/header.js';
import '../components/slider/slider.js';
import '../components/range/range.js';
import '../partials/accordion/accordion.js';
import './credit-calculator.js';
import './car-price.js';
import './fancybox-config.js';
import './pop-up-timer.js';
import './catalog.js';
import './linked-selects.js';
import '../components/favorite/favorite.js';
import '../partials/catalog-filters/catalog-filters.js';
import '../components/pagination/pagination.js';

// Mask phone inputs
if (IMask) {
  document.querySelectorAll('input[type="tel"]').forEach(function (el) {
    IMask(el, { mask: '+{7}(000)000-00-00' });
  });
}