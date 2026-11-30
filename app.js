if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'auto';
}

function createHomeReturnUrl(pageRoot, params) {
    const returnUrl = new URL(`${pageRoot}index.html`, window.location.href);
    const returnY = params.get('returnY');
    const returnTarget = params.get('return');

    if (returnY !== null && /^\d+$/.test(returnY)) {
        returnUrl.searchParams.set('returnY', returnY);
    }

    returnUrl.hash = returnTarget && returnTarget.startsWith('#')
        ? returnTarget.slice(1)
        : 'home';

    return returnUrl;
}

function getSavedScrollPosition() {
    const state = window.history.state;
    if (!state || typeof state !== 'object' || !Number.isFinite(state.scrollY)) {
        return null;
    }
    return Math.max(0, state.scrollY);
}

function saveCurrentScrollPosition() {
    const currentState = window.history.state;
    const state = currentState && typeof currentState === 'object'
        ? currentState
        : {};
    window.history.replaceState(
        { ...state, scrollY: Math.round(window.scrollY) },
        '',
        window.location.href,
    );
}

function restoreSavedScrollPosition() {
    const scrollY = getSavedScrollPosition();
    if (scrollY === null) {
        return;
    }

    window.requestAnimationFrame(() => {
        const previousScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, scrollY);
        window.requestAnimationFrame(() => {
            document.documentElement.style.scrollBehavior = previousScrollBehavior;
        });
    });
}

function getRegistrationDates() {
    return {
        openingDate: new Date('2026-10-19T00:00:00+07:00'),
        closingDate: new Date('2026-11-19T00:00:00+07:00'),
    };
}

function formatRegistrationDate(date) {
    return date.toLocaleDateString('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function formatRegistrationCountdown(remaining) {
    const totalSeconds = Math.max(0, Math.floor(remaining / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${days} hari ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

if (document.getElementById('home-page')) {
window.addEventListener('pageshow', restoreSavedScrollPosition);

const returnPosition = new URLSearchParams(window.location.search).get('returnY');
if (returnPosition !== null && /^\d+$/.test(returnPosition)) {
    const returnY = Number(returnPosition);
    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    const currentState = window.history.state;
    const state = currentState && typeof currentState === 'object'
        ? currentState
        : {};
    window.history.replaceState({ ...state, scrollY: returnY }, '', cleanUrl);
    window.addEventListener('load', () => {
        const previousScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, returnY);
        window.requestAnimationFrame(() => {
            document.documentElement.style.scrollBehavior = previousScrollBehavior;
        });
    }, { once: true });
}

document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }

    const targetUrl = new URL(link.href, window.location.href);
    if (targetUrl.origin !== window.location.origin || !targetUrl.pathname.endsWith('.html')) {
        return;
    }

    saveCurrentScrollPosition();
    targetUrl.searchParams.set('returnY', String(Math.round(window.scrollY)));
    link.href = targetUrl.href;
});

const btn = document.getElementById('mobile-menu-btn');
const menu = document.getElementById('mobile-menu');
const icon = btn.querySelector('i');

function closeMobileMenu() {
    menu.classList.add('hidden');
    icon.classList.remove('fa-xmark');
    icon.classList.add('fa-bars');
    btn.setAttribute('aria-label', 'Buka menu');
    btn.setAttribute('aria-expanded', 'false');
}

btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
    if (menu.classList.contains('hidden')) {
        closeMobileMenu();
    } else {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-xmark');
        btn.setAttribute('aria-label', 'Tutup menu');
        btn.setAttribute('aria-expanded', 'true');
    }
});

const navbar = document.querySelector('nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
        navbar.classList.add('shadow-md');
    } else {
        navbar.classList.remove('shadow-md');
    }
});

const aboutMenus = document.querySelectorAll('nav details');

aboutMenus.forEach((aboutMenu) => {
    const summary = aboutMenu.querySelector('summary');
    summary.addEventListener('click', (event) => {
        event.preventDefault();
        aboutMenus.forEach((menuItem) => {
            if (menuItem !== aboutMenu) {
                menuItem.open = false;
            }
        });
        aboutMenu.open = !aboutMenu.open;
    });
});

document.querySelectorAll('nav details a').forEach((link) => {
    link.addEventListener('click', () => {
        link.closest('details').open = false;
        closeMobileMenu();
    });
});

document.querySelectorAll('#mobile-menu > div > a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
});

const navbarLinks = Array.from(navbar.querySelectorAll('a[href^="#"]'));
const navigationTargets = new Map();

navbarLinks.forEach((link) => {
    const targetId = new URL(link.href, window.location.href).hash.slice(1);
    const target = document.getElementById(targetId);
    if (target && target.tagName === 'SECTION') {
        if (!navigationTargets.has(targetId)) {
            navigationTargets.set(targetId, { element: target, links: [] });
        }
        navigationTargets.get(targetId).links.push(link);
    }
});

function setActiveNavigation(targetId) {
    navbarLinks.forEach((link) => {
        const isActive = navigationTargets.get(targetId)?.links.includes(link) ?? false;
        link.classList.toggle('nav-link-active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let hashNavigationFrame = 0;

function scrollToCurrentHash() {
    if (hashNavigationFrame) {
        window.cancelAnimationFrame(hashNavigationFrame);
    }
    hashNavigationFrame = window.requestAnimationFrame(() => {
        hashNavigationFrame = 0;
        const target = document.getElementById(window.location.hash.slice(1));
        if (target) {
            const scrollMarginTop = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
            const top = window.scrollY + target.getBoundingClientRect().top - scrollMarginTop;
            window.scrollTo({
                top,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
            });
        }
    });
}

document.querySelectorAll('#home a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const targetId = new URL(link.href, window.location.href).hash.slice(1);
        const target = document.getElementById(targetId);
        if (!target || target.tagName !== 'SECTION') {
            return;
        }

        event.preventDefault();
        const nextHash = `#${targetId}`;
        if (window.location.hash !== nextHash) {
            window.history.pushState(null, '', nextHash);
        }
        scrollToCurrentHash();
    });
});

navbarLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const targetId = new URL(link.href, window.location.href).hash.slice(1);
        const target = document.getElementById(targetId);
        if (!target || target.tagName !== 'SECTION') {
            return;
        }

        event.preventDefault();
        const nextHash = `#${targetId}`;
        if (window.location.hash !== nextHash) {
            window.history.pushState(null, '', nextHash);
        }
        scrollToCurrentHash();

        if (menu.contains(link)) {
            closeMobileMenu();
            btn.focus({ preventScroll: true });
        }
    });
});

if (navigationTargets.size > 0 && 'IntersectionObserver' in window) {
    const visibleTargets = new Set();
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                visibleTargets.add(entry.target);
            } else {
                visibleTargets.delete(entry.target);
            }
        });

        const activeSection = Array.from(visibleTargets)
            .sort((first, second) =>
                Math.abs(first.getBoundingClientRect().top - 80)
                - Math.abs(second.getBoundingClientRect().top - 80)
            )[0];

        if (activeSection && navigationTargets.has(activeSection.id)) {
            setActiveNavigation(activeSection.id);
        } else {
            setActiveNavigation(null);
        }
    }, {
        rootMargin: '-80px 0px -60% 0px',
        threshold: 0
    });

    document.querySelectorAll('main > section').forEach((section) => sectionObserver.observe(section));
}

document.addEventListener('click', (event) => {
    if (!navbar.contains(event.target)) {
        aboutMenus.forEach((aboutMenu) => {
            aboutMenu.open = false;
        });
        closeMobileMenu();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeMobileMenu();
        aboutMenus.forEach((aboutMenu) => {
            aboutMenu.open = false;
        });
    }
});

const registrationOpenPanel = document.getElementById('registration-open');
const registrationCountdown = document.getElementById('registration-countdown');

function updateRegistrationState() {
    const now = new Date();
    const { openingDate, closingDate } = getRegistrationDates();
    const isOpen = now >= openingDate && now < closingDate;
    const isUpcoming = now < openingDate;
    const isRegistrationPeriod = now < closingDate;
    const target = 'pendaftaran/pendaftaran.html';

    registrationOpenPanel.classList.toggle('hidden', !isRegistrationPeriod);
    document.getElementById('registration-status-label').textContent = isUpcoming
        ? 'Pendaftaran segera dibuka'
        : 'Pendaftaran dibuka';
    document.getElementById('registration-countdown-label').textContent = isUpcoming
        ? 'Dibuka dalam'
        : 'Ditutup dalam';
    document.getElementById('registration-countdown-date').textContent =
        formatRegistrationDate(isUpcoming ? openingDate : closingDate);
    document.getElementById('registration-form-card').classList.toggle('hidden', !isOpen);
    document.querySelectorAll('[data-registration-link]').forEach((link) => {
        link.href = target;
        link.removeAttribute('target');
        link.removeAttribute('rel');
        if (link.closest('nav') || link.closest('#cta')) {
            link.textContent = isOpen
                ? (link.closest('nav') ? 'DAFTAR ANGGOTA' : 'Daftar Anggota')
                : (link.closest('nav') ? 'INFO PENDAFTARAN' : 'Info Pendaftaran');
        }
    });

    if (isRegistrationPeriod) {
        registrationCountdown.textContent = formatRegistrationCountdown(
            (isUpcoming ? openingDate : closingDate) - now,
        );
    }

    if (isRegistrationPeriod) {
        window.setTimeout(updateRegistrationState, 1000);
    }
}

updateRegistrationState();
document.querySelectorAll('.current-year').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
});

const hero = document.getElementById('home');
const canUseHeroPointerEffect = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

if (canUseHeroPointerEffect.matches) {
    hero.addEventListener('pointermove', (event) => {
        const bounds = hero.getBoundingClientRect();
        const horizontalPosition = (event.clientX - bounds.left) / bounds.width;
        const verticalPosition = (event.clientY - bounds.top) / bounds.height;
        const horizontalShift = (horizontalPosition - 0.5) * 12;
        const verticalShift = (verticalPosition - 0.5) * 8;

        hero.classList.add('is-pointer-active');
        hero.style.setProperty('--hero-pointer-x', `${horizontalPosition * 100}%`);
        hero.style.setProperty('--hero-pointer-y', `${verticalPosition * 100}%`);
        document.getElementById('hero-photo').style.translate = `${-horizontalShift}px ${-verticalShift}px`;
        document.getElementById('hero-left-photo').style.translate = `${horizontalShift}px ${verticalShift}px`;
    });

    hero.addEventListener('pointerleave', () => {
        hero.classList.remove('is-pointer-active');
        hero.style.removeProperty('--hero-pointer-x');
        hero.style.removeProperty('--hero-pointer-y');
        document.getElementById('hero-photo').style.removeProperty('translate');
        document.getElementById('hero-left-photo').style.removeProperty('translate');
    });
}
}

if (document.body.classList.contains('registration-page')) {
    const returnUrl = createHomeReturnUrl('../', new URLSearchParams(window.location.search));

    document.querySelectorAll('a[href*="index.html"]').forEach((link) => {
        link.href = returnUrl.href;
    });

    const closedPanel = document.getElementById('registration-closed');
    const openPanel = document.getElementById('registration-open-page');

    function updateRegistrationPage() {
        const now = new Date();
        const { openingDate, closingDate } = getRegistrationDates();
        const isOpen = now >= openingDate && now < closingDate;
        const isUpcoming = now < openingDate;

        closedPanel.classList.toggle('hidden', isOpen);
        openPanel.classList.toggle('hidden', !isOpen);
        document.getElementById('registration-closed-status').textContent = isUpcoming
            ? 'Pendaftaran Segera Dibuka'
            : 'Pendaftaran Ditutup';
        document.getElementById('registration-closed-title').textContent = isUpcoming
            ? 'Pendaftaran segera dibuka'
            : 'Sampai jumpa di pendaftaran berikutnya';

        if (isUpcoming || isOpen) {
            window.setTimeout(updateRegistrationPage, 1000);
        }

        if (isOpen) {
            const countdownDate = document.getElementById('registration-page-date');
            if (countdownDate) {
                countdownDate.textContent = formatRegistrationDate(closingDate);
            }
            const countdown = document.getElementById('registration-page-countdown');
            countdown.textContent = formatRegistrationCountdown(closingDate - now);
        }
    }

    updateRegistrationPage();
}

if (document.getElementById('detail-content')) {
    const pageRoot = '../';

    const contentMap = {
      program: {
        title: 'Program Kerja UKM IBC',
        subtitle: 'Dokumentasi program organisasi yang menjadi fokus utama dalam menjaga keberlangsungan dan perkembangan UKM.'
      },
      kegiatan: {
        title: 'Kegiatan UKM IBC',
        subtitle: 'Dokumentasi kegiatan yang membangun solidaritas, semangat berlatih, dan pengalaman bersama para anggota.'
      },
      struktur: {
        title: 'Struktur Kepengurusan 2025-2026\nIKOPIN BADMINTON CLUB',
        subtitle: 'Susunan Badan Pengurus Harian dan Divisi Periode 2025-2026 UKM IBC.',
        items: [
          {
            type: 'structure',
            groups: [
              {
                title: 'Badan Pengurus Harian',
                positions: ['Ketua Umum', 'Wakil Ketua Umum', 'Sekretaris Umum', 'Sekretaris 1', 'Bendahara Umum', 'Bendahara 1']
              },
              { title: 'Divisi SDM', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4', 'Anggota 5', 'Anggota 6'] },
              { title: 'Divisi Humas', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4', 'Anggota 5'] },
              { title: 'Divisi Media Kreatif & Design', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4', 'Anggota 5'] },
              { title: 'Divisi Kepelatihan', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4', 'Anggota 5'] },
              { title: 'Divisi Lapangan', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4'] },
              { title: 'Divisi Rumah Tangga Organisasi', positions: ['Koordinator', 'Anggota 1', 'Anggota 2', 'Anggota 3', 'Anggota 4'] }
            ]
          }
        ]
      }
    };

    const documentationMap = {
      program: {
        turnamen: {
          title: 'Dokumentasi Turnamen Eksternal',
          images: [
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/WhatsApp Image 2026-09-27 at 20.09.20.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/1. IMG_3520.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/1. IMG_7953.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/2. IMG_3503.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/2. IMG_7735.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2028.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2050.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2066.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2073.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2104.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_2117.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7809.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7810.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7832.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7849.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7882.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7887.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7901.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/IMG_7957.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/4. IMG_4173.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/4. IMG_4180.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/4. IMG_4181.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/4. IMG_4182.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/5. IMG_2141.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Turnamen_Eksternal/5. IMG_7755.jpg'
          ]
        },
        pengukuhan: {
          title: 'Dokumentasi Pengukuhan',
          images: [
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/1. IMG_9633.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/1. IMG_9668.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/1. IMG_9817.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. AIMG_2634.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. AIMG_2654.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. IMG_0043.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. IMG_0108.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. KIMG_0246.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/2. KIMG_0321.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/3. IMG_0398.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/3. IMG_0439.jpg',
            'Image/Dokumentasi/PROGRAM_KERJA/Pengukuhan/3. IMG_20251101_183755.jpg'
          ]
        },
        musyawarah: {
          title: 'Dokumentasi Musyawarah Anggota',
          images: [
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/1. IMG_0563.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/1. IMG_0388.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/1. IMG_0742.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/2. IMG_0464.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/3. WhatsApp Image 2025-12-21.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/3. IMG_0942.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/3. IMG_0455.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/4. IMG_2690.webp',
            'Image/Dokumentasi/PROGRAM_KERJA/Musyawarah_Anggota/4. IMG_1675.webp'
          ]
        }
      },
      kegiatan: {
        bukber: {
          title: 'Dokumentasi Bukber',
          images: [
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_0555.webp',
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_0596.webp',
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_0610.webp',
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_0692.webp',
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_0699.webp',
            'Image/Dokumentasi/KEGIATAN/Bukber/IMG_9551.webp'
          ]
        },
        gathering: {
          title: 'Dokumentasi Gathering',
          images: [
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_2118.jpg',
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_2134.jpg',
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_2318.jpg',
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_3572.jpg',
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_3582.jpg',
            'Image/Dokumentasi/KEGIATAN/Gathering/IMG_5501.jpg'
          ]
        },
        latihan: {
          title: 'Dokumentasi Latihan Rutin',
          images: [
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG-20250530-WA0044.webp',
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG-20260425-WA0069.webp',
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG-20260425-WA0087.webp',
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG-20260425-WA0093.webp',
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG-20260425-WA0110.webp',
            'Image/Dokumentasi/KEGIATAN/Latihan_Rutin/IMG_1781.webp'
          ]
        },
        persahabatan: {
          galleries: [
            {
              title: 'Persahabatan UMB',
              images: [
                'Image/Dokumentasi/KEGIATAN/Persahabatan/UMB/a. IMG_4592.webp',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/UMB/b. IMG-20260425-WA0214.webp',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/UMB/c. IMG_4701.webp'
              ]
            },
            {
              title: 'Persahabatan UNLA',
              images: [
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Unla/a. Unlaa.webp',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Unla/IMG-20260720-WA0103.webp',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Unla/Unlaaa.webp'
              ]
            },
            {
              title: 'Persahabatan UNINUS',
              images: [
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Uninus/1. IMG_2999.jpg',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Uninus/2. IMG_2998.jpg',
                'Image/Dokumentasi/KEGIATAN/Persahabatan/Uninus/3. IMG_3001.jpg'
              ]
            }
          ]
        },
        sparing: {
          title: 'Dokumentasi Sparing Ranking',
          images: [
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/a. IMG20260526174010.webp',
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/IMG_5790.webp',
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/IMG_5807.webp',
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/IMG_6040.webp',
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/IMG_6043.webp',
            'Image/Dokumentasi/KEGIATAN/Sparing_Rangking/IMG_6057.webp'
          ]
        },
        turnamen: {
          title: 'Dokumentasi Turnamen Internal',
          images: [
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/1. IMG_1495.webp',
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/1. IMG_2209.webp',
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/1. IMG_2648.webp',
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/1. IMG_2654.webp',
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/1. jIMG.webp',
            'Image/Dokumentasi/KEGIATAN/Turnamen_Internal/2. IMG_2730.webp'
          ]
        },
        demo: {
          title: 'Dokumentasi Demo UNC',
          images: [
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2020.jpg',
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2016.jpg',
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2022.jpg',
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2025.jpg',
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2066.jpg',
            'Image/Dokumentasi/KEGIATAN/Demo_UNC/IMG_2092.jpg'
          ]
        },
        anniversary: {
          title: 'Dokumentasi Anniversary IBC',
          images: [
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_1974.webp',
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_2414.webp',
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_2415.webp',
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_2429.webp',
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_2787.webp',
            'Image/Dokumentasi/KEGIATAN/Anniversary_IBC/IMG_3134.webp'
          ]
        },
        endgrading: {
          title: 'Dokumentasi Endgrading',
          images: [
            'Image/Dokumentasi/KEGIATAN/Endgrading/IMG_3158.webp?v=2',
            'Image/Dokumentasi/KEGIATAN/Endgrading/IMG_3161.webp?v=2',
            'Image/Dokumentasi/KEGIATAN/Endgrading/IMG_3162.webp?v=2'
          ]
        }
      }
    };

    const itemInformationMap = {
      program: {
        turnamen: {
          type: 'list',
          title: 'Turnamen Eksternal',
          meta: ['Kategori: Program Kerja', 'Cakupan: Se-Jawa Barat', 'Peserta: SMA/SMK/MAN Sederajat'],
          list: ['Mengadakan kompetisi bergengsi dengan sasaran SMA/SMK/MAN sederajat dengan cakupan wilayah se-Jawa Barat.', 'Membuka kolaborasi sekaligus branding kampus IKOPIN UNIVERSITY.', 'Meningkatkan wawasan serta ide pengurus melalui pengelolaan teknis berskala regional.']
        },
        pengukuhan: {
          type: 'list',
          title: 'Pengukuhan',
          meta: ['Kategori: Program Kerja', 'Sasaran: Calon Anggota Baru'],
          list: ['Menjadi momen resmi pembukaan pendaftaran anggota baru.', 'Membentuk karakter dan jiwa kepemimpinan anggota serta menyatukan komitmen dalam satu semangat kebersamaan.', 'Memperkenalkan UKM IBC kepada anggota demi keselarasan.']
        },
        musyawarah: {
          type: 'list',
          title: 'Musyawarah Anggota',
          meta: ['Kategori: Program Kerja', 'Peserta: Seluruh Anggota UKM IBC'],
          list: ['Forum musyawarah sekaligus pemegang kedaulatan tertinggi di dalam UKM IBC.', 'Forum menjadi ruang demokrasi di mana seluruh anggota memiliki hak suara untuk mengevaluasi kinerja organisasi, menyampaikan aspirasi, dan merumuskan kebijakan strategis.', 'Momentum terlantiknya ketua umum baru, sekaligus menjadi ruang transparansi bagi seluruh anggota untuk meninjau proyeksi visi, gagasan, dan arah gerak kepemimpinan IBC ke depannya.']
        }
      },
      kegiatan: {
        bukber: {
          type: 'list',
          title: 'Bukber',
          meta: ['Kategori: Kegiatan Kebersamaan', 'Peserta: Keluarga Besar IBC'],
          list: ['Menjadi momentum kebersamaan antar anggota dalam suasana santai.', 'Mempererat hubungan dan membangun ikatan harmonis.']
        },
        gathering: {
          type: 'list',
          title: 'Gathering',
          meta: ['Kategori: Kegiatan Kebersamaan', 'Fokus: Kekompakan & Chemistry'],
          list: ['Menjadi wadah persatuan kembali arah tujuan organisasi.', 'Pendekatan individu anggota guna memperkuat kebersamaan dan kekompakan.']
        },
        latihan: {
          type: 'list',
          title: 'Latihan Rutin',
          meta: ['Jadwal: Selasa & Kamis, 15.30 WIB', 'Lokasi: Gedung Graha Suhardani'],
          list: ['Melatih teknik, stamina, dan konsistensi performa secara terjadwal.', 'Membentuk anggota yang disiplin, kuat, dan siap menghadapi kompetisi.']
        },
        persahabatan: {
          type: 'list',
          title: 'Persahabatan',
          meta: ['Kategori: Sparing Antar Kampus', 'Mitra: UMB, UNLA, UNINUS'],
          list: ['Memperluas jaringan sportivitas melalui kegiatan bersama komunitas lain.', 'Menjadi sarana pembelajaran dan kolaborasi antarorganisasi.']
        },
        sparing: {
          type: 'list',
          title: 'Sparing Ranking',
          meta: ['Kategori: Latihan Tanding Internal', 'Fokus: Evaluasi Peringkat'],
          list: ['Menilai perkembangan anggota melalui latihan tanding yang terstruktur.', 'Mendorong semangat berkompetisi secara sehat dan profesional.']
        },
        turnamen: {
          type: 'list',
          title: 'Turnamen Internal',
          meta: ['Kategori: Kompetisi Internal', 'Lokasi: Lingkungan Kampus IKOPIN'],
          list: ['Memberikan pengalaman bertanding dalam lingkungan internal kampus.', 'Membangun mental kompetitif, sportivitas, dan kebersamaan antar anggota.']
        },
        demo: {
          type: 'list',
          title: 'Demo UNC',
          meta: ['Kategori: Pengenalan UKM', 'Sasaran: Mahasiswa Baru'],
          list: ['Memperkenalkan UKM IBC kepada mahasiswa baru.', 'Menampilkan semangat, aktivitas, dan potensi UKM di lingkungan kampus.']
        },
        anniversary: {
          type: 'list',
          title: 'Anniversary IBC',
          meta: ['Hari Jadi: 9 Desember 1984', 'Peserta: Keluarga Besar IBC'],
          list: ['Memperingati hari jadi UKM IBC.', 'Merayakan perjalanan dan pencapaian UKM IBC bersama keluarga besar IKOPIN BADMINTON CLUB.', 'Memperkuat rasa memiliki serta hubungan kekeluargaan antar anggota.']
        },
        endgrading: {
          type: 'list',
          title: 'Endgrading',
          meta: ['Kategori: Agenda Akhir Periode', 'Fokus: Evaluasi & Refleksi'],
          list: ['Momen mengenang kembali perjalanan serta dinamika selama satu periode ke belakang.', 'Menjadi agenda penutup untuk mengevaluasi proses kegiatan dan pembinaan.']
        }
      }
    };

    const structureImageMap = {
      'Badan Pengurus Harian': {
        'Ketua Umum': 'Image/Struktur/00.Badan_Pengurus_Harian/Ketua_Umum.webp',
        'Wakil Ketua Umum': 'Image/Struktur/00.Badan_Pengurus_Harian/Wakil_Ketua_Umum.webp',
        'Sekretaris Umum': 'Image/Struktur/00.Badan_Pengurus_Harian/Sekretaris_Umum.webp',
        'Sekretaris 1': 'Image/Struktur/00.Badan_Pengurus_Harian/Sekretaris_1.webp',
        'Bendahara Umum': 'Image/Struktur/00.Badan_Pengurus_Harian/Bendahara_Umum.webp',
        'Bendahara 1': 'Image/Struktur/00.Badan_Pengurus_Harian/Bendahara_1.webp'
      },
      'Divisi SDM': {
        'Koordinator': 'Image/Struktur/01.Divisi_SDM/Koordinator_SDM.webp',
        'Anggota 1': 'Image/Struktur/01.Divisi_SDM/SDM1.webp',
        'Anggota 2': 'Image/Struktur/01.Divisi_SDM/SDM2.webp',
        'Anggota 3': 'Image/Struktur/01.Divisi_SDM/SDM3.webp',
        'Anggota 4': 'Image/Struktur/01.Divisi_SDM/SDM4.webp',
        'Anggota 5': 'Image/Struktur/01.Divisi_SDM/SDM5.webp',
        'Anggota 6': 'Image/Struktur/01.Divisi_SDM/SDM6.webp'
      },
      'Divisi Humas': {
        'Koordinator': 'Image/Struktur/02.Divisi_Humas/Koordinator_Humas.webp',
        'Anggota 1': 'Image/Struktur/02.Divisi_Humas/Anggota_1H.webp',
        'Anggota 2': 'Image/Struktur/02.Divisi_Humas/Anggota_2H.webp',
        'Anggota 3': 'Image/Struktur/02.Divisi_Humas/Anggota_3H.webp',
        'Anggota 4': 'Image/Struktur/02.Divisi_Humas/Anggota_4H.webp',
        'Anggota 5': 'Image/Struktur/02.Divisi_Humas/Anggota_5H.webp'
      },
      'Divisi Media Kreatif & Design': {
        'Koordinator': 'Image/Struktur/03.Divisi_MKD/Koordinator_MKD.webp',
        'Anggota 1': 'Image/Struktur/03.Divisi_MKD/Anggota_1M.webp',
        'Anggota 2': 'Image/Struktur/03.Divisi_MKD/Anggota_2M.webp',
        'Anggota 3': 'Image/Struktur/03.Divisi_MKD/Anggota_3M.webp',
        'Anggota 4': 'Image/Struktur/03.Divisi_MKD/Anggota_4M.webp',
        'Anggota 5': 'Image/Struktur/03.Divisi_MKD/Anggota_5M.webp'
      },
      'Divisi Kepelatihan': {
        'Koordinator': 'Image/Struktur/04.Divisi_Kepelatihan/Koordinator_Kepelatihan.webp',
        'Anggota 1': 'Image/Struktur/04.Divisi_Kepelatihan/Anggota_1K.webp',
        'Anggota 2': 'Image/Struktur/04.Divisi_Kepelatihan/Anggota_2K.webp',
        'Anggota 3': 'Image/Struktur/04.Divisi_Kepelatihan/Anggota_3K.webp',
        'Anggota 4': 'Image/Struktur/04.Divisi_Kepelatihan/Anggota_4K.webp',
        'Anggota 5': 'Image/Struktur/04.Divisi_Kepelatihan/Anggota_5K.webp'
      },
      'Divisi Lapangan': {
        'Koordinator': 'Image/Struktur/05.Divisi_Lapangan/Koordinator_Lapangan.webp',
        'Anggota 1': 'Image/Struktur/05.Divisi_Lapangan/Anggota_1L.webp',
        'Anggota 2': 'Image/Struktur/05.Divisi_Lapangan/Anggota_2L.webp',
        'Anggota 3': 'Image/Struktur/05.Divisi_Lapangan/Anggota_3L.webp',
        'Anggota 4': 'Image/Struktur/05.Divisi_Lapangan/Anggota_4L.webp'
      },
      'Divisi Rumah Tangga Organisasi': {
        'Koordinator': 'Image/Struktur/06.Divisi_RTO/Koordinator_RTO.webp',
        'Anggota 1': 'Image/Struktur/06.Divisi_RTO/Anggota_1R.webp',
        'Anggota 2': 'Image/Struktur/06.Divisi_RTO/Anggota_2R.webp',
        'Anggota 3': 'Image/Struktur/06.Divisi_RTO/Anggota_3R.webp',
        'Anggota 4': 'Image/Struktur/06.Divisi_RTO/Anggota_4R.webp'
      }
    };

    const structureMemberMap = {
      'Badan Pengurus Harian': {
        'Ketua Umum': { name: "Ahmad Muwafiqul 'Adli", cohort: '2023' },
        'Wakil Ketua Umum': { name: 'Hilman Munawar', cohort: '2023' },
        'Bendahara Umum': { name: 'Silviana', cohort: '2023' },
        'Bendahara 1': { name: 'Dylla Aditra', cohort: '2024' },
        'Sekretaris Umum': { name: 'Dina Oktavia Mussyam', cohort: '2024' },
        'Sekretaris 1': { name: 'Chealsea Eka Putri D', cohort: '2025' }
      },
      'Divisi SDM': {
        'Koordinator': { name: 'Yuli Zahra Aulia', cohort: '2023' },
        'Anggota 1': { name: 'Alika Zahra Tri Aulia', cohort: '2024' },
        'Anggota 2': { name: 'Amelia Nur Aisyah', cohort: '2023' },
        'Anggota 3': { name: 'Najla Shakira', cohort: '2025' },
        'Anggota 4': { name: 'Axel Rafi Fahreza', cohort: '2023' },
        'Anggota 5': { name: 'Meisya Putri Lestari', cohort: '2025' },
        'Anggota 6': { name: 'Mugni Nursyifa', cohort: '2024' }
      },
      'Divisi Humas': {
        'Koordinator': { name: 'Aisya Zahwan', cohort: '2024' },
        'Anggota 1': { name: 'Aji Anggara', cohort: '2023' },
        'Anggota 2': { name: 'Salsya Dwi Kaila', cohort: '2023' },
        'Anggota 3': { name: 'Devi Mila Karmila', cohort: '2023' },
        'Anggota 4': { name: 'Alma Nayla Wijaya', cohort: '2025' },
        'Anggota 5': { name: 'Jadidah Natalia S. Pandia', cohort: '2023' }
      },
      'Divisi Media Kreatif & Design': {
        'Koordinator': { name: 'Delia Fauziah', cohort: '2024' },
        'Anggota 1': { name: 'Marissa Shafira Aulia', cohort: '2025' },
        'Anggota 2': { name: 'Marshanda Tri Utami', cohort: '2025' },
        'Anggota 3': { name: 'Salma Maulina', cohort: '2025' },
        'Anggota 4': { name: 'Sarah Aulia', cohort: '2023' },
        'Anggota 5': { name: 'Salma Alfiyatun Nuri', cohort: '2025' }
      },
      'Divisi Kepelatihan': {
        'Koordinator': { name: 'Bella Fransiska S', cohort: '2023' },
        'Anggota 1': { name: 'Hasby Aufa As Sidiq', cohort: '2024' },
        'Anggota 2': { name: 'Aksan Mulyana', cohort: '2023' },
        'Anggota 3': { name: 'Imelda Safira', cohort: '2025' },
        'Anggota 4': { name: 'M Fauzan Rizaldy', cohort: '2024' },
        'Anggota 5': { name: 'Muhammad Rofy', cohort: '2025' }
      },
      'Divisi Lapangan': {
        'Koordinator': { name: 'Parid Ahmad M', cohort: '2024' },
        'Anggota 1': { name: 'M Rizal Firdaus', cohort: '2023' },
        'Anggota 2': { name: 'Diani Nur Diawati', cohort: '2025' },
        'Anggota 3': { name: 'Marisa Aulia', cohort: '2023' },
        'Anggota 4': { name: 'Bunga Nuraini', cohort: '2025' }
      },
      'Divisi Rumah Tangga Organisasi': {
        'Koordinator': { name: 'Meliana Putri S', cohort: '2024' },
        'Anggota 1': { name: 'Kania Aprilian S', cohort: '2023' },
        'Anggota 2': { name: 'Rangga Fahlevi', cohort: '2023' },
        'Anggota 3': { name: 'Jelita Silvani', cohort: '2023' },
        'Anggota 4': { name: 'Listya Ayu Lestari', cohort: '2023' }
      }
    };

    function renderDetailError(container) {
      document.getElementById('page-title').textContent = 'Konten Tidak Tersedia';
      document.getElementById('page-subtitle').textContent = 'Informasi yang Anda cari tidak ditemukan atau telah dipindahkan.';
      container.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'rounded-2xl border border-slate-200 bg-white p-6 text-center';
      const msg = document.createElement('p');
      msg.className = 'text-slate-600 mb-4';
      msg.textContent = 'Silakan kembali ke halaman beranda untuk memilih program atau kegiatan lain.';
      const back = document.createElement('a');
      back.href = `${pageRoot}index.html`;
      back.className = 'inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700';
      back.textContent = 'Kembali ke Beranda';
      box.appendChild(msg);
      box.appendChild(back);
      container.appendChild(box);
    }

    function renderDetail(key, itemKey) {
      const container = document.getElementById('detail-content');
      const data = contentMap[key];
      if (!data) {
        renderDetailError(container);
        return false;
      }
      document.getElementById('page-title').textContent = data.title;
      document.getElementById('page-subtitle').textContent = data.subtitle;
      document.getElementById('page-eyebrow').classList.toggle('hidden', key === 'struktur');

      container.innerHTML = '';

      const sectionItems = itemInformationMap[key];
      const selectedItem = sectionItems && sectionItems[itemKey];
      if ((key === 'program' || key === 'kegiatan') && !selectedItem) {
        renderDetailError(container);
        return false;
      }
      const items = selectedItem ? [selectedItem] : data.items;
      document.title = `${(selectedItem && selectedItem.title) || data.title.replace(/\n/g, ' ')} | UKM IBC`;
      const galleryPhotos = [];

      items.forEach((item) => {
        if (item.type === 'list') {
          const wrap = document.createElement('div');
          wrap.className = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6';

          const title = document.createElement('h3');
          title.className = 'text-xl font-bold text-slate-900 mb-4';
          title.textContent = item.title;

          wrap.appendChild(title);

          if (Array.isArray(item.meta) && item.meta.length > 0) {
            const metaList = document.createElement('div');
            metaList.className = 'detail-meta-list';
            item.meta.forEach((metaText) => {
              const chip = document.createElement('span');
              chip.className = 'detail-meta-chip';
              chip.textContent = metaText;
              metaList.appendChild(chip);
            });
            wrap.appendChild(metaList);
          }

          const ul = document.createElement('ul');
          ul.className = 'space-y-3 text-slate-600';

          item.list.forEach((entry) => {
            const li = document.createElement('li');
            li.className = 'flex gap-3';
            const dot = document.createElement('span');
            dot.className = 'mt-1.5 inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-blue-600';
            dot.setAttribute('aria-hidden', 'true');
            const text = document.createElement('span');
            text.textContent = entry;
            li.appendChild(dot);
            li.appendChild(text);
            ul.appendChild(li);
          });

          wrap.appendChild(ul);
          container.appendChild(wrap);
        }

        if (item.type === 'structure') {
          const toGroupSlug = (groupTitle) => (groupTitle === 'Divisi Rumah Tangga Organisasi' ? 'rto' : groupTitle
            .toLowerCase()
            .replace(/^divisi\s+/, '')
            .replace(/&/g, '-')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''));

          const jumpNav = document.createElement('nav');
          jumpNav.className = 'structure-jump-nav';
          jumpNav.setAttribute('aria-label', 'Navigasi divisi kepengurusan');
          const jumpIntro = document.createElement('div');
          jumpIntro.className = 'structure-jump-intro';
          const jumpTitle = document.createElement('span');
          jumpTitle.className = 'structure-jump-title';
          jumpTitle.textContent = 'Jelajahi kepengurusan';
          const jumpDescription = document.createElement('p');
          jumpDescription.className = 'structure-jump-description';
          jumpDescription.textContent = 'Pilih divisi untuk langsung menuju bagian yang ingin dilihat.';
          jumpIntro.appendChild(jumpTitle);
          jumpIntro.appendChild(jumpDescription);
          jumpNav.appendChild(jumpIntro);
          const detailReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          item.groups.forEach((group) => {
            const groupSlug = toGroupSlug(group.title);
            const jumpLink = document.createElement('a');
            jumpLink.href = `#group-${groupSlug}`;
            jumpLink.className = 'structure-jump-link';
            jumpLink.textContent = group.title === 'Badan Pengurus Harian' ? 'BPH' : group.title;
            jumpLink.addEventListener('click', (event) => {
              const target = document.getElementById(`group-${groupSlug}`);
              if (target) {
                event.preventDefault();
                target.scrollIntoView({ behavior: detailReducedMotion ? 'auto' : 'smooth', block: 'start' });
              }
            });
            jumpNav.appendChild(jumpLink);
          });
          container.appendChild(jumpNav);

          item.groups.forEach((group) => {
            const groupSlug = toGroupSlug(group.title);
            const wrap = document.createElement('div');
              wrap.id = `group-${groupSlug}`;
              wrap.className = 'scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6';

            const title = document.createElement('h3');
            title.className = 'text-xl font-bold text-slate-900 mb-5';
            title.textContent = group.title;

            const grid = document.createElement('div');
            grid.className = 'structure-member-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6';

            group.positions.forEach((position) => {
              const positionSlug = position
                .toLowerCase()
                .replace(/&/g, 'dan')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
              const card = document.createElement('article');
              card.id = `position-${positionSlug}`;
              card.className = 'group scroll-mt-24 overflow-hidden rounded-2xl border border-blue-100 bg-slate-50';
              const groupImages = structureImageMap[group.title];
              const groupMembers = structureMemberMap[group.title];
              const imageSrc = (groupImages && groupImages[position]) || 'Image/Logo/Organisasi/LOGO_IBC.webp';
              const member = (groupMembers && groupMembers[position]) || { name: 'Nama Lengkap', cohort: '-' };
              const imageUrl = `${pageRoot}${imageSrc}`;
              const fallbackImageUrl = imageUrl.replace(/\.webp(?=$|[?#])/i, '.jpg');
              const divisionName = group.title.replace(/^Divisi\s+/, '');
              const displayPosition = group.title.startsWith('Divisi ')
                ? (position === 'Koordinator' ? `Koordinator Divisi ${divisionName}` : `Anggota ${divisionName}`)
                : position;
              const photoIndex = galleryPhotos.length;
              galleryPhotos.push({
                webpSrc: encodeURI(imageUrl),
                fallbackSrc: encodeURI(fallbackImageUrl),
                alt: `Foto ${displayPosition} UKM IBC`,
                caption: `${member.name} — ${displayPosition}`,
                singleOnly: true,
              });
              card.innerHTML = `
                <button type="button" class="documentation-gallery-trigger" aria-label="Perbesar foto ${member.name}" data-lightbox-index="${photoIndex}">
                  <picture class="responsive-picture w-full">
                    <source srcset="${encodeURI(imageUrl)}" type="image/webp">
                    <img src="${encodeURI(fallbackImageUrl)}" alt="Foto ${displayPosition} UKM IBC" loading="lazy" decoding="async" class="aspect-square w-full object-cover transition duration-700 ease-in-out will-change-transform group-hover:scale-105">
                  </picture>
                </button>
                <div class="p-4">
                  <h4 class="font-bold text-slate-900">${member.name}</h4>
                  <p class="mt-1 text-sm font-semibold text-blue-600">${displayPosition}</p>
                  <p class="mt-2 text-sm text-slate-500">Angkatan: ${member.cohort}</p>
                </div>
              `;
              grid.appendChild(card);
            });

            wrap.appendChild(title);
            wrap.appendChild(grid);
            container.appendChild(wrap);
          });
        }
      });

      const sectionDocumentation = documentationMap[key];
      const documentation = sectionDocumentation && sectionDocumentation[itemKey];
      if (documentation) {
        const isTurnamenGallery = key === 'program' && itemKey === 'turnamen';
        const galleries = documentation.galleries || [documentation];

        galleries.forEach((gallery) => {
          const wrap = document.createElement('div');
          wrap.className = 'rounded-2xl border border-blue-100 bg-white p-5 sm:p-6';

          const title = document.createElement('h3');
          title.className = 'text-xl font-bold text-slate-900 mb-4';
          title.textContent = gallery.title;
          wrap.appendChild(title);

          if (gallery.images.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'text-slate-500';
            emptyMessage.textContent = 'Foto dokumentasi belum tersedia.';
            wrap.appendChild(emptyMessage);
          } else {
            const grid = document.createElement('div');
            grid.className = 'documentation-gallery-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6';
            if (key === 'kegiatan' && itemKey === 'persahabatan') {
              grid.classList.add('friendship-gallery-grid');
            }

            gallery.images.forEach((src, index) => {
              const isTurnamenFeatured = isTurnamenGallery && src.endsWith('/WhatsApp Image 2026-09-27 at 20.09.20.jpg');
              const imgWrap = document.createElement('div');
              imgWrap.className = `documentation-gallery-card group overflow-hidden rounded-2xl border border-slate-200${isTurnamenGallery ? ' turnamen-scroll-card' : ''}${isTurnamenFeatured ? ' turnamen-featured-image' : ''}`;
              if (key === 'kegiatan' && itemKey === 'persahabatan') {
                imgWrap.classList.add('friendship-gallery-card');
              }
              const imageUrl = `${pageRoot}${src.replace(/\.(?:jpe?g)$/i, '.webp')}`;
              const fallbackImageUrl = `${pageRoot}${/\.(?:jpe?g)$/i.test(src) ? src : src.replace(/\.webp(?=$|[?#])/i, '.jpg')}`;
              const picture = document.createElement('picture');
              picture.className = 'responsive-picture w-full';
              const source = document.createElement('source');
              source.srcset = encodeURI(imageUrl);
              source.type = 'image/webp';
              picture.appendChild(source);
              const img = document.createElement('img');
              img.src = encodeURI(fallbackImageUrl);
              img.alt = `${gallery.title} ${index + 1}`;
              img.loading = 'lazy';
              img.decoding = 'async';
              const isTurnamenBanner = isTurnamenGallery && index === 0;
              img.className = `documentation-gallery-image aspect-video w-full object-cover ${isTurnamenBanner ? 'turnamen-banner-focus' : ''}`;
              if (key === 'kegiatan' && itemKey === 'persahabatan' && gallery.title === 'Persahabatan UNINUS' && index === 1) {
                img.classList.add('friendship-portrait-image');
              }
              if (key === 'kegiatan' && itemKey === 'sparing' && (index === 1 || index === 2)) {
                img.style.objectPosition = 'center 40%';
              }
              if (src.endsWith('/IMG-20260720-WA0103.webp')) {
                img.style.objectPosition = 'center 70%';
              }
              picture.appendChild(img);

              const photoIndex = galleryPhotos.length;
              galleryPhotos.push({
                webpSrc: encodeURI(imageUrl),
                fallbackSrc: encodeURI(fallbackImageUrl),
                alt: img.alt,
                caption: `${gallery.title} (${index + 1}/${gallery.images.length})`,
              });

              const trigger = document.createElement('button');
              trigger.type = 'button';
              trigger.className = 'documentation-gallery-trigger';
              trigger.setAttribute('aria-label', `Perbesar foto ${img.alt}`);
              trigger.dataset.lightboxIndex = String(photoIndex);
              trigger.appendChild(picture);

              imgWrap.appendChild(trigger);
              grid.appendChild(imgWrap);
            });

            wrap.appendChild(grid);
          }

          container.appendChild(wrap);
        });
      }
      return galleryPhotos;
    }

    function setupGalleryLightbox(photos) {
      if (!photos || photos.length === 0) return;

      const lightbox = document.createElement('div');
      lightbox.className = 'gallery-lightbox';
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.setAttribute('aria-label', 'Pratinjau foto dokumentasi');
      lightbox.hidden = true;

      const dialog = document.createElement('div');
      dialog.className = 'gallery-lightbox-dialog';

      const picture = document.createElement('picture');
      const source = document.createElement('source');
      source.type = 'image/webp';
      const previewImg = document.createElement('img');
      previewImg.className = 'gallery-lightbox-img';
      previewImg.decoding = 'async';
      picture.appendChild(source);
      picture.appendChild(previewImg);

      const caption = document.createElement('p');
      caption.className = 'gallery-lightbox-caption';

      const controls = document.createElement('div');
      controls.className = 'gallery-lightbox-controls';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'gallery-lightbox-btn';
      prevBtn.setAttribute('aria-label', 'Foto sebelumnya');
      prevBtn.textContent = '‹ Sebelumnya';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'gallery-lightbox-btn';
      closeBtn.setAttribute('aria-label', 'Tutup pratinjau');
      closeBtn.textContent = 'Tutup';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'gallery-lightbox-btn';
      nextBtn.setAttribute('aria-label', 'Foto berikutnya');
      nextBtn.textContent = 'Berikutnya ›';

      controls.append(prevBtn, closeBtn, nextBtn);
      dialog.append(picture, caption, controls);
      lightbox.appendChild(dialog);
      document.body.appendChild(lightbox);

      let activeIndex = 0;
      let lastTrigger = null;

      function showPhoto(index) {
        activeIndex = (index + photos.length) % photos.length;
        const photo = photos[activeIndex];
        const singleMode = Boolean(photo.singleOnly) || photos.length <= 1;
        if (photo.webpSrc) {
          source.srcset = photo.webpSrc;
          source.disabled = false;
        } else {
          source.removeAttribute('srcset');
          source.disabled = true;
        }
        previewImg.src = photo.fallbackSrc;
        previewImg.alt = photo.alt;
        caption.textContent = photo.caption;
        prevBtn.hidden = singleMode;
        nextBtn.hidden = singleMode;
      }

      function preventScrollEvent(event) {
        if (!lightbox.hidden) {
          event.preventDefault();
        }
      }

      function openLightbox(index, trigger) {
        lastTrigger = trigger || null;
        showPhoto(index);
        lightbox.hidden = false;
        document.documentElement.classList.add('lightbox-open');
        document.body.classList.add('lightbox-open');
        closeBtn.focus();
      }

      function closeLightbox() {
        lightbox.hidden = true;
        document.documentElement.classList.remove('lightbox-open');
        document.body.classList.remove('lightbox-open');
        if (lastTrigger) lastTrigger.focus();
      }

      document.getElementById('detail-content').addEventListener('click', (event) => {
        const trigger = event.target.closest('.documentation-gallery-trigger');
        if (!trigger) return;
        const idx = Number(trigger.dataset.lightboxIndex);
        if (Number.isInteger(idx)) {
          openLightbox(idx, trigger);
        }
      });

      prevBtn.addEventListener('click', () => showPhoto(activeIndex - 1));
      nextBtn.addEventListener('click', () => showPhoto(activeIndex + 1));
      closeBtn.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
      });
      window.addEventListener('wheel', preventScrollEvent, { passive: false });
      window.addEventListener('touchmove', preventScrollEvent, { passive: false });
      document.addEventListener('keydown', (event) => {
        if (lightbox.hidden) return;
        const currentPhoto = photos[activeIndex];
        const singleMode = Boolean(currentPhoto && currentPhoto.singleOnly) || photos.length <= 1;
        if (event.key === 'Escape') {
          closeLightbox();
          return;
        }
        if (!singleMode && event.key === 'ArrowLeft') {
          event.preventDefault();
          showPhoto(activeIndex - 1);
          return;
        }
        if (!singleMode && event.key === 'ArrowRight') {
          event.preventDefault();
          showPhoto(activeIndex + 1);
          return;
        }
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
          event.preventDefault();
        }
      });
    }

    const params = new URLSearchParams(window.location.search);
    const section = document.body.dataset.section;
    const item = document.body.dataset.item;
    const group = params.get('group');
    document.querySelectorAll('.current-year').forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });
    const returnUrl = createHomeReturnUrl(pageRoot, params);

    document.querySelectorAll('body.detail-page nav a[aria-label="Kembali"]').forEach((link) => {
      link.href = returnUrl.href;
    });

    const key = section;
    const renderedPhotos = renderDetail(key, item);
    if (Array.isArray(renderedPhotos)) {
      setupGalleryLightbox(renderedPhotos);
    }

    if (key === 'program' && item === 'turnamen') {
      const cards = Array.from(document.querySelectorAll('.turnamen-scroll-card'));
      let highlightFrame = null;

      function highlightClosestTurnamenPhoto() {
        const focusX = window.innerWidth / 2;
        const focusY = window.innerHeight / 2;
        let closestCard = null;
        let closestDistance = Infinity;

        cards.forEach((card) => {
          const bounds = card.getBoundingClientRect();
          if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

          const centerX = bounds.left + bounds.width / 2;
          const centerY = bounds.top + bounds.height / 2;
          const distance = Math.hypot(centerX - focusX, centerY - focusY);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestCard = card;
          }
        });

        cards.forEach((card) => {
          card.classList.toggle('is-scroll-highlighted', card === closestCard);
        });
      }

      function scheduleTurnamenPhotoHighlight() {
        if (highlightFrame !== null) return;
        highlightFrame = window.requestAnimationFrame(() => {
          highlightFrame = null;
          highlightClosestTurnamenPhoto();
        });
      }

      window.addEventListener('scroll', scheduleTurnamenPhotoHighlight, { passive: true });
      window.addEventListener('resize', scheduleTurnamenPhotoHighlight);
      highlightClosestTurnamenPhoto();
    }

    if (key === 'struktur' && group) {
      const detailReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.addEventListener('load', () => {
        const target = document.getElementById(`group-${group}`) || document.getElementById(`position-${group}`);
        if (target) {
          target.scrollIntoView({ behavior: detailReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });
    }
  
}

if (!document.body.classList.contains('registration-page')) {
  const backToTopBtn = document.createElement('button');
  backToTopBtn.type = 'button';
  backToTopBtn.className = 'back-to-top-btn';
  backToTopBtn.setAttribute('aria-label', 'Kembali ke atas');
  backToTopBtn.title = 'Kembali ke atas';
  backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
  document.body.appendChild(backToTopBtn);

  function updateBackToTopVisibility() {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 400);
  }

  backToTopBtn.addEventListener('click', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
  updateBackToTopVisibility();
}
