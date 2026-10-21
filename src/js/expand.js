// Общий переключатель для блоков с .expand из globals.css: меню, поиск и
// всё, что раскрывается вниз. Кнопку с панелью связывает aria-controls,
// панель получает .is-open.
// Кнопок на одну панель может быть несколько — например, поиск, у которого
// своя кнопка в строке шапки и своя под ней. Состояние пишется сразу во все,
// иначе после смены ширины экрана видимая кнопка останется с чужим.
import { clearSearchInput } from '../components/header/header';
const panels = new Map();

document.querySelectorAll('[aria-controls][aria-expanded]').forEach(button => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  if (!panel?.classList.contains('expand')) return;

  if (!panels.has(panel)) panels.set(panel, []);
  panels.get(panel).push(button);
});

const controllers = [...panels].map(([panel, buttons]) => {
  const isOpen = () => panel.classList.contains('is-open');

  // Единственное, чего не знает CSS: на сколько панель отступает от верха
  // экрана. Размеры по этому отступу считает уже он сам.
  const measureOffset = () => {
    const top = panel.getBoundingClientRect().top;
    panel.style.setProperty('--expand-offset', `${Math.max(top, 0)}px`);
  };

  const setOpen = open => {
    if (open) measureOffset();
    panel.classList.toggle('is-open', open);
    buttons.forEach(button => button.setAttribute('aria-expanded', String(open)));
    if (!open) {
      clearSearchInput();
    }
  };

  window.addEventListener('resize', () => {
    if (isOpen()) measureOffset();
  });

  buttons.forEach(button => {
    // Поле ввода панель не переключает: фокус открывает, а закрывают Escape
    // и клик снаружи — иначе попытка набрать текст закрывала бы панель.
    if (button.tagName === 'INPUT') {
      button.addEventListener('focus', () => setOpen(true));
      return;
    }

    button.addEventListener('click', () => setOpen(!isOpen()));
  });

  // Клик по ссылке внутри уводит на другую страницу или якорь — панель
  // должна закрыться сама.
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', event => {
    if (!isOpen()) return;
    if (panel.contains(event.target)) return;
    if (buttons.some(button => button.contains(event.target))) return;
    setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    const active = document.activeElement;

    // Поле Escape освобождает: оставить в нём фокус значит оставить панель
    // в полуоткрытом состоянии, с которого она тут же раскроется снова.
    if (active?.tagName === 'INPUT' && buttons.includes(active)) {
      active.blur();
      return;
    }

    // Фокус на кнопке и так никуда не делся — возвращаем его только если он
    // ушёл из группы. offsetParent отсеивает кнопку, скрытую медиазапросом.
    if (buttons.includes(active)) return;
    buttons.find(button => button.offsetParent && button.tagName !== 'INPUT')?.focus();
  });

  return { isOpen, setOpen };
});

export const isAnyOpen = () => controllers.some(controller => controller.isOpen());
