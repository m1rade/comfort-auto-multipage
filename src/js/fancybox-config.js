// Fancybox подключается на страницу обычным тегом <script> и к модулям не
// относится, поэтому берём его из глобального объекта и молчим, если его нет.
// const { Fancybox } = window;

if (Fancybox) {
  Fancybox.bind('[data-fancybox]');
}
