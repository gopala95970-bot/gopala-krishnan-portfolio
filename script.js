(() => {
  'use strict';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const profile = window.PORTFOLIO_PROFILE || {};
  const root = document.documentElement;
  const body = document.body;

  // Cinematic intro loader. It never blocks access for reduced-motion users.
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderCount = document.getElementById('loaderCount');
  const finishLoading = () => {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    if (loader) loader.classList.add('is-done');
    window.setTimeout(() => loader?.remove(), 900);
  };
  if (prefersReducedMotion) {
    finishLoading();
  } else {
    const started = performance.now();
    const duration = 1050;
    const runLoader = now => {
      const ratio = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const value = Math.round(eased * 100);
      if (loaderBar) loaderBar.style.width = `${value}%`;
      if (loaderCount) loaderCount.textContent = String(value).padStart(2, '0');
      if (ratio < 1) requestAnimationFrame(runLoader);
      else finishLoading();
    };
    requestAnimationFrame(runLoader);
  }

  // Mobile navigation.
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');
  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      siteNav.classList.toggle('open', !open);
    });
    siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }));
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        siteNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Contact/profile data is maintained in profile.js.
  const emailLink = document.getElementById('emailLink');
  const githubLink = document.getElementById('githubLink');
  const linkedinLink = document.getElementById('linkedinLink');
  const emailHint = document.getElementById('emailHint');
  if (githubLink && profile.github) githubLink.href = profile.github;
  if (linkedinLink && profile.linkedin) linkedinLink.href = profile.linkedin;
  if (emailLink && profile.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    emailLink.href = `mailto:${profile.email}`;
    if (emailHint) emailHint.textContent = profile.email;
  } else if (emailLink) {
    emailLink.addEventListener('click', event => {
      event.preventDefault();
      if (emailHint) emailHint.textContent = 'Add your public email in profile.js before publishing this contact link.';
    });
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Scroll-triggered reveals with per-element stagger values.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        entry.target.style.setProperty('--delay', `${Math.min(delay, 600)}ms`);
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.13, rootMargin: '0px 0px -45px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Scroll progress + subtle hero depth drift, all batched into one animation frame.
  const progress = document.getElementById('scrollProgress');
  const hero = document.querySelector('.hero');
  const portraitWrap = document.getElementById('portraitWrap');
  const heroNameWrap = document.getElementById('heroNameWrap');
  let scrollQueued = false;
  const updateScrollEffects = () => {
    scrollQueued = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0}%`;
    if (hero && portraitWrap && scrollY < hero.offsetHeight && !prefersReducedMotion) {
      const shift = Math.min(scrollY, hero.offsetHeight) * .105;
      portraitWrap.style.setProperty('--portrait-shift-y', `${shift}px`);
      if (heroNameWrap) heroNameWrap.style.setProperty('--name-shift-y', `${-Math.min(scrollY, hero.offsetHeight) * .035}px`);
    }
  };
  window.addEventListener('scroll', () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScrollEffects); }
  }, { passive: true });
  updateScrollEffects();

  // Pointer-driven portrait perspective and oversized title drift.
  if (finePointer && !prefersReducedMotion && hero && portraitWrap) {
    let pointerQueued = false;
    let pointerX = 0;
    let pointerY = 0;
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width - .5;
      pointerY = (event.clientY - rect.top) / rect.height - .5;
      if (pointerQueued) return;
      pointerQueued = true;
      requestAnimationFrame(() => {
        pointerQueued = false;
        portraitWrap.style.setProperty('--portrait-rotate-y', `${pointerX * -2.4}deg`);
        portraitWrap.style.setProperty('--portrait-rotate-x', `${pointerY * 1.5}deg`);
        portraitWrap.style.setProperty('--portrait-shift-x', `${pointerX * 11}px`);
        if (heroNameWrap) {
          heroNameWrap.style.setProperty('--name-shift-x', `${pointerX * 8}px`);
          heroNameWrap.style.setProperty('--name-shift-y', `${pointerY * 5}px`);
        }
      });
    });
    hero.addEventListener('pointerleave', () => {
      portraitWrap.style.setProperty('--portrait-rotate-y', '0deg');
      portraitWrap.style.setProperty('--portrait-rotate-x', '0deg');
      portraitWrap.style.setProperty('--portrait-shift-x', '0px');
      if (heroNameWrap) heroNameWrap.style.setProperty('--name-shift-x', '0px');
    });
  }

  // 3D tilt cards with pointer position mapped to their CSS perspective.
  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      let frame = 0;
      card.addEventListener('pointermove', event => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          card.style.transform = `perspective(1300px) rotateX(${(-y * 2.7).toFixed(2)}deg) rotateY(${(x * 2.7).toFixed(2)}deg) translateY(-3px)`;
          card.style.setProperty('--pointer-x', `${(x + .5) * 100}%`);
          card.style.setProperty('--pointer-y', `${(y + .5) * 100}%`);
        });
      });
      card.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        card.style.transform = '';
      });
    });
  }

  // Custom cursor that expands over actionable elements.
  const cursorRing = document.getElementById('cursorRing');
  const cursorDot = document.getElementById('cursorDot');
  if (finePointer && !prefersReducedMotion && cursorRing && cursorDot) {
    let cursorFrame = 0;
    let mouseX = -100, mouseY = -100;
    window.addEventListener('pointermove', event => {
      mouseX = event.clientX; mouseY = event.clientY;
      if (cursorFrame) return;
      cursorFrame = requestAnimationFrame(() => {
        cursorFrame = 0;
        cursorRing.style.left = `${mouseX}px`; cursorRing.style.top = `${mouseY}px`;
        cursorDot.style.left = `${mouseX}px`; cursorDot.style.top = `${mouseY}px`;
        cursorRing.style.opacity = '1'; cursorDot.style.opacity = '1';
      });
    }, { passive: true });
    document.querySelectorAll('a,button,[data-tilt],[data-hover-card]').forEach(element => {
      element.addEventListener('pointerenter', () => cursorRing.classList.add('is-hover'));
      element.addEventListener('pointerleave', () => cursorRing.classList.remove('is-hover'));
    });
    document.addEventListener('pointerleave', () => { cursorRing.style.opacity = '0'; cursorDot.style.opacity = '0'; });
  }

  // Slight magnetic response for the primary hero CTA.
  const heroCta = document.querySelector('.hero-cta');
  if (finePointer && !prefersReducedMotion && heroCta) {
    heroCta.addEventListener('pointermove', event => {
      const rect = heroCta.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      heroCta.style.transform = `translate(${x * .08}px,${y * .12}px)`;
    });
    heroCta.addEventListener('pointerleave', () => { heroCta.style.transform = ''; });
  }

  // Pause motion when the tab is hidden to keep the page light.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) body.classList.add('tab-hidden');
    else body.classList.remove('tab-hidden');
  });
})();