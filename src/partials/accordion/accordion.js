// Кнопка и панель связаны aria-controls; expand.js такие пары не трогает,
// потому что панель не помечена классом .expand.
document.querySelectorAll('.accordion__toggle').forEach(button => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  if (!panel) return;

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    panel.classList.toggle('is-open', !isOpen);
  });
});
