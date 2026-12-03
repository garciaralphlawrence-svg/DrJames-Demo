(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktopMotion = window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
  const gsap = window.gsap;

  if (reduceMotion || !gsap) return;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  function setUpHeaderMotion() {
    let previousY = window.scrollY;
    const header = document.querySelector('.site-header');

    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      header.classList.toggle('is-hidden', currentY > previousY && currentY > 180);
      previousY = currentY;
    }, { passive: true });
  }

  function setUpMobileMotion() {
    document.querySelectorAll('.service-card').forEach((card) => {
      gsap.fromTo(card, { clipPath: 'inset(0 0 100% 0)' }, {
        clipPath: 'inset(0 0 0 0)',
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: window.ScrollTrigger
          ? { trigger: card, start: 'top 92%', once: true }
          : undefined
      });
    });

    let menuPlayed = false;
    const menuButton = document.querySelector('.menu-toggle');
    menuButton?.addEventListener('click', () => {
      if (menuPlayed || menuButton.getAttribute('aria-expanded') !== 'true') return;
      menuPlayed = true;
      gsap.fromTo(document.querySelectorAll('.mobile-menu > a, .mobile-menu > button'),
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.055, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    });
  }

  function setUpLoader() {
    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem('djdc.loader.v1') === '1';
    } catch {
      // Storage can be unavailable in private browsing.
    }

    if (alreadyShown || new URLSearchParams(location.search).has('noloader')) return;

    const loader = document.createElement('div');
    loader.className = 'desktop-loader';
    loader.setAttribute('aria-hidden', 'true');
    loader.innerHTML = '<img src="assets/img/favicon.png" alt="">';
    document.body.append(loader);

    gsap.fromTo(loader.querySelector('img'),
      { scale: 0.45, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: 'power2.out' }
    );

    try {
      sessionStorage.setItem('djdc.loader.v1', '1');
    } catch {
      // The safety timeout still removes the loader when storage is blocked.
    }

    const closeLoader = () => {
      if (!loader.isConnected) return;
      gsap.to(loader, { opacity: 0, duration: 0.25, onComplete: () => loader.remove() });
    };

    gsap.fromTo('.hero',
      { clipPath: 'polygon(50% 50%,50% 50%,50% 50%,50% 50%,50% 50%,50% 50%)' },
      { clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', duration: 0.7, ease: 'power2.inOut', delay: 0.5 }
    );
    gsap.delayedCall(1.2, closeLoader);
    window.setTimeout(closeLoader, 6000);
  }

  function setUpDesktopMotion() {
    document.documentElement.classList.add('js-anim');
    if (window.SplitText) gsap.registerPlugin(window.SplitText);

    setUpLoader();

    if (window.Lenis) {
      const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      lenis.on('scroll', () => window.ScrollTrigger?.update());
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll('[data-reveal]').forEach((element) => {
      gsap.fromTo(element, { y: 18, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 90%', once: true }
      });
    });

    document.querySelectorAll('.service-photo').forEach((photo) => {
      gsap.fromTo(photo, { clipPath: 'polygon(50% 50%,50% 50%,50% 50%,50% 50%,50% 50%,50% 50%)' }, {
        clipPath: 'polygon(25% 2%,75% 2%,98% 50%,75% 98%,25% 98%,2% 50%)',
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: photo, start: 'top 84%', once: true }
      });
    });

    const title = document.querySelector('.hero h1');
    if (title && window.SplitText) {
      const split = new window.SplitText(title, { type: 'lines', linesClass: 'split-line' });
      gsap.fromTo(split.lines, { yPercent: 105, opacity: 0 }, {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.12
      });
    }

    document.querySelectorAll('.hero-hex').forEach((hex, index) => {
      gsap.fromTo(hex,
        { clipPath: 'polygon(50% 50%,50% 50%,50% 50%,50% 50%,50% 50%,50% 50%)' },
        {
          clipPath: 'polygon(25% 3%,75% 3%,98% 50%,75% 97%,25% 97%,2% 50%)',
          duration: 0.9,
          delay: 0.12 + index * 0.08,
          ease: 'power2.inOut'
        }
      );
    });

    document.querySelectorAll('.button').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const bounds = button.getBoundingClientRect();
        gsap.to(button, {
          x: (event.clientX - bounds.left - bounds.width / 2) * 0.08,
          y: (event.clientY - bounds.top - bounds.height / 2) * 0.08,
          duration: 0.2
        });
      });
      button.addEventListener('pointerleave', () => gsap.to(button, { x: 0, y: 0, duration: 0.35 }));
    });
  }

  if (desktopMotion) setUpDesktopMotion();
  else setUpMobileMotion();
  setUpHeaderMotion();
})();
