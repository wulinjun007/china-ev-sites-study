/* ==========================================================================
   NIO homepage replica — behaviour (vanilla, no dependencies)
   1. header state + mega menus   2. hero carousel   3. vehicle slider
   ========================================================================== */
(() => {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const mod = (value, base) => ((value % base) + base) % base;
  const prefersStillness = () => motionQuery.matches;

  /* ------------------------------------------------------------------
     1. Header state + mega menus
     ------------------------------------------------------------------ */
  const header = $('#siteHeader');
  const mega = $('#mega');
  const hero = $('#hero');
  const backdrop = $('.mega-backdrop', mega);
  const triggers = $$('.nav-trigger');
  const panels = triggers.map((trigger) => document.getElementById(trigger.getAttribute('aria-controls')));

  let activeMenu = -1;
  let closeTimer = 0;
  let openedAt = 0;
  let keyboardMode = false;
  let pastHero = false;

  const syncHeader = () => {
    header.classList.toggle('is-solid', activeMenu > -1 || pastHero);
  };

  const cancelClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = 0;
  };

  const openMenu = (index) => {
    cancelClose();
    if (index === activeMenu) return;
    closeMenu(false);
    activeMenu = index;
    openedAt = Date.now();
    triggers[index].setAttribute('aria-expanded', 'true');
    panels[index].classList.add('is-open');
    panels[index].removeAttribute('inert');
    mega.classList.add('is-open');
    syncHeader();
  };

  const closeMenu = (restoreFocus) => {
    cancelClose();
    if (activeMenu < 0) return;
    const index = activeMenu;
    activeMenu = -1;
    triggers[index].setAttribute('aria-expanded', 'false');
    panels[index].classList.remove('is-open');
    panels[index].setAttribute('inert', '');
    mega.classList.remove('is-open');
    syncHeader();
    if (restoreFocus) triggers[index].focus();
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer = window.setTimeout(() => closeMenu(false), 180);
  };

  triggers.forEach((trigger, index) => {
    const panel = panels[index];

    trigger.addEventListener('mouseenter', () => openMenu(index));
    trigger.addEventListener('mouseleave', scheduleClose);
    trigger.addEventListener('focus', () => {
      if (keyboardMode) openMenu(index);
    });
    trigger.addEventListener('click', () => {
      // A tap also fires the synthetic mouseenter above: keep that menu open.
      const justOpened = activeMenu === index && Date.now() - openedAt < 300;
      if (activeMenu === index && !justOpened) closeMenu(false);
      else if (activeMenu !== index) openMenu(index);
    });

    if (panel) {
      panel.addEventListener('mouseenter', cancelClose);
      panel.addEventListener('mouseleave', scheduleClose);
    }
  });

  backdrop.addEventListener('click', () => closeMenu(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboardMode = true;
    if (event.key === 'Escape' && activeMenu > -1) closeMenu(true);
  });

  document.addEventListener('pointerdown', () => {
    keyboardMode = false;
  }, true);

  document.addEventListener('focusin', (event) => {
    if (activeMenu < 0) return;
    if (panels[activeMenu].contains(event.target) || event.target === triggers[activeMenu]) return;
    closeMenu(false);
  });

  // Transparent over the hero, solid once the page has scrolled past it.
  const syncScrollState = () => {
    const solid = window.scrollY > hero.offsetHeight - header.offsetHeight;
    if (solid === pastHero) return;
    pastHero = solid;
    syncHeader();
  };

  window.addEventListener('scroll', syncScrollState, { passive: true });
  syncScrollState();

  /* ------------------------------------------------------------------
     2. Hero carousel (7 video slides)
     ------------------------------------------------------------------ */
  const slides = $$('.hero-slide', hero);
  const segs = $$('.hero-seg', hero);
  const progress = $('.hero-progress', hero);
  const videos = slides.map((slide) => $('video', slide));
  const HERO_INTERVAL = 9000;

  let heroIndex = 0;
  let heroTimer = 0;
  let heroInView = true;

  const warm = (video) => {
    if (!video || video.preload === 'auto') return;
    video.preload = 'auto';
    video.load();
  };

  const play = (video) => {
    if (!video || !heroInView || document.hidden || prefersStillness()) return;
    video.muted = true;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
  };

  const pauseAll = () => {
    videos.forEach((video) => {
      if (video) video.pause();
    });
  };

  const stopTimer = () => {
    window.clearInterval(heroTimer);
    heroTimer = 0;
  };

  const restartProgress = () => {
    const fills = $$('.fill', progress);
    fills.forEach((fill) => {
      fill.style.animation = 'none';
    });
    void progress.offsetWidth;
    fills.forEach((fill) => {
      fill.style.animation = '';
    });
  };

  const syncProgress = () => {
    progress.classList.toggle('is-paused', !heroInView || document.hidden || prefersStillness());
  };

  const restartTimer = () => {
    stopTimer();
    if (!heroInView || document.hidden || prefersStillness()) return;
    heroTimer = window.setInterval(() => goTo(heroIndex + 1), HERO_INTERVAL);
  };

  const goTo = (index) => {
    const total = slides.length;
    if (!total) return;
    const next = mod(index, total);

    if (next !== heroIndex) {
      const outgoing = slides[heroIndex];
      outgoing.classList.remove('is-active');
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.setAttribute('inert', '');
      segs[heroIndex].classList.remove('is-active');
      segs[heroIndex].removeAttribute('aria-current');
      if (videos[heroIndex]) videos[heroIndex].pause();

      heroIndex = next;
      const incoming = slides[heroIndex];
      incoming.classList.add('is-active');
      incoming.setAttribute('aria-hidden', 'false');
      incoming.removeAttribute('inert');
      segs[heroIndex].classList.add('is-active');
      segs[heroIndex].setAttribute('aria-current', 'true');

      if (videos[heroIndex]) {
        warm(videos[heroIndex]);
        play(videos[heroIndex]);
      }
      warm(videos[(heroIndex + 1) % total]);
    }

    restartProgress();
    restartTimer();
    syncProgress();
  };

  segs.forEach((seg, index) => {
    seg.addEventListener('click', () => goTo(index));
  });

  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver((entries) => {
      const inView = entries[0].isIntersecting;
      if (inView === heroInView) return;
      heroInView = inView;
      if (inView) {
        goTo(heroIndex);
      } else {
        stopTimer();
        if (videos[heroIndex]) videos[heroIndex].pause();
        syncProgress();
      }
    }, { threshold: 0.01 });
    heroObserver.observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseAll();
      stopTimer();
    } else {
      goTo(heroIndex);
    }
    syncProgress();
  });

  const onMotionChange = () => {
    if (prefersStillness()) {
      pauseAll();
      stopTimer();
    } else {
      goTo(heroIndex);
    }
    syncProgress();
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (typeof motionQuery.addListener === 'function') {
    motionQuery.addListener(onMotionChange);
  }

  if (videos[0]) play(videos[0]);
  warm(videos[1 % videos.length]);
  goTo(0);

  /* ------------------------------------------------------------------
     3. Vehicle slider (9 tabs)
     ------------------------------------------------------------------ */
  const tabs = $$('.vehicle-tab');
  const vehicleSlides = $$('.vehicle-slide');
  const stage = $('.vehicle-stage');
  const tabList = $('.vehicle-tabs');
  let vehicleIndex = 0;

  // Car renders are large: only the current and the next slide are ever fetched.
  const hydrateSlide = (index) => {
    const img = $('.vehicle-img', vehicleSlides[index]);
    if (img && img.dataset.src) {
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
  };

  const showVehicle = (index, focusTab) => {
    const total = tabs.length;
    const next = mod(index, total);

    if (next !== vehicleIndex) {
      vehicleSlides[vehicleIndex].classList.remove('is-active');
      vehicleSlides[vehicleIndex].setAttribute('aria-hidden', 'true');
      vehicleSlides[vehicleIndex].setAttribute('inert', '');
      tabs[vehicleIndex].classList.remove('is-active');
      tabs[vehicleIndex].setAttribute('aria-selected', 'false');
      tabs[vehicleIndex].setAttribute('tabindex', '-1');

      vehicleIndex = next;
      vehicleSlides[vehicleIndex].classList.add('is-active');
      vehicleSlides[vehicleIndex].removeAttribute('aria-hidden');
      vehicleSlides[vehicleIndex].removeAttribute('inert');
      tabs[vehicleIndex].classList.add('is-active');
      tabs[vehicleIndex].setAttribute('aria-selected', 'true');
      tabs[vehicleIndex].setAttribute('tabindex', '0');

      hydrateSlide(vehicleIndex);
      hydrateSlide(vehicleIndex + 1);
    }

    if (focusTab) tabs[vehicleIndex].focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showVehicle(index, false));
  });

  $('.stage-prev', stage).addEventListener('click', () => showVehicle(vehicleIndex - 1, false));
  $('.stage-next', stage).addEventListener('click', () => showVehicle(vehicleIndex + 1, false));

  tabList.addEventListener('keydown', (event) => {
    let target = -1;
    if (event.key === 'ArrowRight') target = vehicleIndex + 1;
    else if (event.key === 'ArrowLeft') target = vehicleIndex - 1;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = tabs.length - 1;
    if (target > -1) {
      event.preventDefault();
      showVehicle(target, true);
    }
  });

  if ('IntersectionObserver' in window) {
    const stageObserver = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      hydrateSlide(1);
      stageObserver.disconnect();
    }, { rootMargin: '400px' });
    stageObserver.observe(stage);
  }

  /* ------------------------------------------------------------------
     4. Media that cannot be loaded (hot-link protection, offline, …)
     ------------------------------------------------------------------ */
  document.addEventListener('error', (event) => {
    const target = event.target;
    if (target && (target.tagName === 'IMG' || target.tagName === 'VIDEO')) {
      target.classList.add('is-broken');
    }
  }, true);
})();
