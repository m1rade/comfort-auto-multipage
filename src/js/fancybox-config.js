// Fancybox подключается на страницу обычным тегом <script> и к модулям не
// относится, поэтому берём его из глобального объекта и молчим, если его нет.
// const { Fancybox } = window;

if (Fancybox) {
    Fancybox.bind('[data-fancybox]');

    // Триггер модалки с заявкой. В data-promo-modal-media лежит ширина, на
    // которой кнопка ведёт в модалку, — иначе работает обычное поведение
    // кнопки (отправка формы рядом).
    document.querySelectorAll('[data-promo-modal]').forEach(function (trigger) {
        const media = trigger.dataset.promoModalMedia;

        trigger.addEventListener('click', function (event) {
            if (media && !window.matchMedia(media).matches) return;

            event.preventDefault();
            Fancybox.show([{ src: trigger.dataset.promoModal, type: 'inline' }], {
                closeButton: false,
                dragToClose: false,
            });
        });
    });
}
