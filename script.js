(function () {

    const $  = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    /* ---- header state + scroll progress ---- */
    const header = $('header');
    const bar = $('#progress');
    function onScroll() {
        header.classList.toggle('scrolled', window.scrollY > 20);
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---- mobile menu ---- */
    const toggle = $('#menuToggle');
    const links = $('#navLinks');
    function setMenu(open) {
        toggle.setAttribute('aria-expanded', open);
        links.classList.toggle('open', open);
    }
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    /* ---- each page is its own file ---- */
    const main = $('#main');
    main.tabIndex = -1;
    const skip = $('.skip-link');
    if (skip) skip.addEventListener('click', e => { e.preventDefault(); main.focus(); });
    const backTop = $('#backTop');
    if (backTop) backTop.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });

    /* ---- live Kuala Lumpur date and time ---- */
    const clock = $('#klClock');
    const format = new Intl.DateTimeFormat('en-MY', {
        timeZone: 'Asia/Kuala_Lumpur',
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    });
    function tick() { clock.textContent = format.format(new Date()); }
    if (clock) { tick(); setInterval(tick, 1000); }

    /* ---- show a hint while the song or video file is missing ---- */
    $$('audio, video').forEach(m => {
        const note = m.parentElement.querySelector('.media-note');
        const missing = () => { if (note) note.hidden = false; };
        m.addEventListener('error', missing);
        if (m.error || m.networkState === 3) missing();
    });

    /* ---- reveal on scroll ---- */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }

    /* ---- missing images: fall back to the placeholder underneath ---- */
    $$('.profile-frame img, .photo img').forEach(img => {
        const fail = () => { img.hidden = true; img.closest('.gallery-item')?.classList.add('no-img'); };
        img.addEventListener('error', fail);
        if (img.complete && img.naturalWidth === 0) fail();
    });

    /* ---- gallery and lightbox (gallery page only) ---- */
    if ($('#galleryTrack')) {
        const track = $('#galleryTrack');
        const items = $$('.gallery-item', track);
        const count = $('#galleryCount');
        const dots  = $('#galleryDots');
        const pad = n => String(n).padStart(2, '0');

        items.forEach(() => dots.appendChild(document.createElement('span')));

        function step() {
            const gap = parseFloat(getComputedStyle(track).columnGap) || 20;
            return items[0].offsetWidth + gap;
        }
        function currentIndex() {
            return Math.min(items.length - 1, Math.round(track.scrollLeft / step()));
        }
        function updateGallery() {
            const i = currentIndex();
            count.textContent = pad(i + 1) + ' / ' + pad(items.length);
            [...dots.children].forEach((d, n) => d.classList.toggle('on', n === i));
        }
        function scrollGallery(dir) {
            track.scrollBy({ left: dir * step(), behavior: 'smooth' });
        }
        $('#prevBtn').addEventListener('click', () => scrollGallery(-1));
        $('#nextBtn').addEventListener('click', () => scrollGallery(1));
        track.addEventListener('scroll', updateGallery, { passive: true });
        track.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); scrollGallery(1); }
            if (e.key === 'ArrowLeft')  { e.preventDefault(); scrollGallery(-1); }
        });
        updateGallery();

        /* ---- lightbox ---- */
        const box = $('#lightbox');
        const boxImg = $('#lightboxImg');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const img = $('img', item);
                if (!img || img.hidden || !img.naturalWidth || typeof box.showModal !== 'function') return;
                boxImg.src = img.currentSrc || img.src;
                boxImg.alt = img.alt;
                box.showModal();
            });
        });
        $('#lightboxClose').addEventListener('click', () => box.close());
        box.addEventListener('click', e => { if (e.target === box) box.close(); });
    }

    /* ---- copy email and phone number ---- */
    const toast = $('#toast');
    let toastTimer;
    async function copyText(text, label) {
        if (!toast) return;
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {}
        toast.textContent = ok ? label + ' copied to clipboard' : label + ': ' + text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
    const copyEmail = $('#copyEmail'), copyPhone = $('#copyPhone');
    if (copyEmail) copyEmail.addEventListener('click', e => copyText(e.currentTarget.dataset.email, 'Email'));
    if (copyPhone) copyPhone.addEventListener('click', e => copyText(e.currentTarget.dataset.phone, 'Phone number'));

})();
