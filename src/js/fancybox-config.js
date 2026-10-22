// Fancybox подключается в base.njk обычным тегом <script> и к модулям не
// относится, поэтому берём его из window: голая ссылка на отсутствующий глобал
// бросила бы ReferenceError и обрушила весь main.js.
const { Fancybox } = window;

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

            // Одна модалка на много кнопок: перед показом отмечаем в форме,
            // откуда пришла заявка.
            const source = trigger.dataset.promoSource;
            if (source) {
                const field = document.querySelector(trigger.dataset.promoModal + ' [data-lead-hidden]');
                if (field) field.value = source;
            }

            Fancybox.show([{ src: trigger.dataset.promoModal, type: 'inline' }], {
                closeButton: false,
                dragToClose: false,
            });
        });
    });
}

export { Fancybox };
