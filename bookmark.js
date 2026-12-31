// Tự lưu vị trí đang đọc (trong localStorage của trình duyệt).
// index.html đọc lại giá trị này để chuyển thẳng tới trang đang học.
(function () {
    'use strict';
    const KEY = 'rust-book-vi:last-read';
    const RESUME = 'rust-book-vi:resume';
    const TOP = 60; // chừa chỗ cho thanh menu phía trên

    const page = location.pathname.split('/').pop();
    const main = document.querySelector('main');
    if (!main || !/^(foreword|ch\d|appendix)[\w-]*\.html$/.test(page)) return;

    function load() {
        try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
    }

    // Lưu theo đoạn văn thay vì pixel, để đúng chỗ cả khi đổi cỡ cửa sổ.
    function save() {
        const blocks = main.children;
        let i = 0;
        while (i < blocks.length - 1 && blocks[i].getBoundingClientRect().bottom <= TOP) i++;
        const r = blocks[i].getBoundingClientRect();
        const part = r.height ? Math.min(1, Math.max(0, (TOP - r.top) / r.height)) : 0;
        try {
            localStorage.setItem(KEY, JSON.stringify({ page: page, block: window.scrollY > 0 ? i : 0, part: window.scrollY > 0 ? part : 0 }));
        } catch (e) { /* trình duyệt chặn localStorage */ }
    }

    function restore(pos) {
        const el = main.children[pos.block];
        if (!el || (!pos.block && !pos.part)) return;
        const r = el.getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + r.top + pos.part * r.height - TOP, behavior: 'instant' });
    }

    function notice() {
        const box = document.createElement('div');
        box.setAttribute('role', 'status');
        box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:200;' +
            'padding:10px 16px;border-radius:6px;font-size:1.4rem;white-space:nowrap;' +
            'background:var(--theme-popup-bg);border:1px solid var(--theme-popup-border);color:var(--fg)';
        box.append('Đọc tiếp từ lần trước · ');
        const a = document.createElement('a');
        a.href = 'title-page.html';
        a.textContent = 'Về trang đầu';
        a.style.color = 'var(--links)';
        box.append(a);
        document.body.append(box);
        setTimeout(function () { box.remove(); }, 6000);
    }

    const last = load();
    let resume = false;
    try {
        resume = sessionStorage.getItem(RESUME) === '1';
        sessionStorage.removeItem(RESUME);
    } catch (e) { /* bỏ qua */ }

    if (resume && last && last.page === page) {
        let moved = false;
        ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
            window.addEventListener(t, function () { moved = true; }, { once: true, passive: true });
        });
        const again = function () { if (!moved) restore(last); };
        again();
        window.addEventListener('load', again); // font và ảnh có thể làm lệch vị trí
        if (document.fonts) document.fonts.ready.then(again);
        notice();
    } else if (!last || last.page !== page) {
        save();
    }

    let timer;
    window.addEventListener('scroll', function () {
        clearTimeout(timer);
        timer = setTimeout(save, 250);
    }, { passive: true });
})();
