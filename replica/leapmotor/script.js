/* ==========================================================================
   零跑汽车 homepage replica — behaviour
   --------------------------------------------------------------------------
   hero    : full-screen model carousel (wheel / dots / arrows / keys / swipe)
   mega    : header model menu (hover, focus or the burger button)
   lineup  : 零跑全系车型 carousel with paired model videos
   scroller: the single internal scroll container the whole page lives in
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- helpers ---------- */

  const $ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const first = (selector, scope) => (scope || document).querySelector(selector);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Keep the controls of off-screen slides out of the tab order. */
  function setInert(el, state) {
    if ('inert' in el) {
      if (state) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
      return;
    }
    $('a, button', el).forEach((node) => {
      if (state) node.setAttribute('tabindex', '-1');
      else node.removeAttribute('tabindex');
    });
  }

  /* ---------- deferred media ---------- */

  function loadImages(scope) {
    $('img[data-src]', scope).forEach((img) => { img.src = img.dataset.src; });
  }

  /* Give a deferred <video> its source; `level` is the preload hint. */
  function armVideo(video, level) {
    if (video.getAttribute('src')) {
      video.preload = level;
      return;
    }
    video.preload = level;
    video.src = video.dataset.src;
  }

  function playVideo(video) {
    const attempt = video.play();
    if (attempt) attempt.catch(() => {});
  }

  /* Pause and drop the source again so far-away slides hold no buffer. */
  function unloadVideo(video) {
    video.pause();
    video.classList.remove('is-playing');
    if (video.getAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  /* ---------- elements & state ---------- */

  const scroller = first('#scroller');
  const header = first('#header');
  const navModels = first('.nav-models');
  const menuToggle = first('.menu-toggle');
  const mega = first('#mega');

  const heroEl = first('#hero');
  const heroTrack = first('.hero-track');
  const heroSlides = $('.hero-slide');
  const heroDots = $('.hero-dots .dot');

  const lineupEl = first('#lineup');
  const lineupSlides = $('.lineup-slide');
  const lineupDots = $('.lineup-dots .dot');

  const techEl = first('#tech');
  const techBg = first('.tech-bg');

  const heroState = {
    index: Math.max(0, heroSlides.findIndex((slide) => slide.classList.contains('is-active'))),
    busy: false,
    lock: 0,
    timer: 0,
    hover: false,   // pointer over the hero
    focus: false,   // keyboard focus inside the hero
    inView: true,
  };
  const lineupState = { index: 0, inView: false };
  const megaState = { open: false, hover: false, pinned: false, timer: 0, loaded: false };

  const HERO_SLIDE_MS = 900;   // keep in step with the track transition in style.css
  const HERO_AUTOPLAY_MS = 6500;

  /* ==========================================================================
     hero carousel
     ========================================================================== */

  function markCurrent(key) {
    $('[data-model]', header).forEach((node) => {
      node.classList.toggle('is-current', node.dataset.model === key);
    });
  }

  /* Only the active slide and its two neighbours hold media. */
  function heroMedia() {
    heroSlides.forEach((slide, i) => {
      const distance = Math.abs(i - heroState.index);
      const video = first('video', slide);
      if (distance > 1) {
        if (video) unloadVideo(video);
        return;
      }
      loadImages(slide);
      if (!video) return;
      if (distance === 1) {
        armVideo(video, i > heroState.index ? 'auto' : 'metadata');
        video.pause();
      } else if (heroState.inView) {
        armVideo(video, 'auto');
        playVideo(video);
      }
    });
  }

  function heroRender() {
    heroSlides.forEach((slide, i) => {
      const active = i === heroState.index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      setInert(slide, !active);
    });
    heroDots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === heroState.index)));
    markCurrent(heroSlides[heroState.index].dataset.model);
    heroMedia();
  }

  function heroGo(target) {
    const total = heroSlides.length;
    const next = ((target % total) + total) % total;
    if (next === heroState.index || heroState.busy) return false;

    const adjacent = Math.abs(next - heroState.index) === 1;
    const render = () => { heroState.index = next; heroRender(); };
    const move = () => { heroTrack.style.transform = 'translate3d(' + -next * 100 + '%, 0, 0)'; };

    heroState.busy = true;
    clearTimeout(heroState.lock);
    heroState.lock = setTimeout(() => { heroState.busy = false; }, reducedMotion.matches ? 0 : adjacent ? 720 : HERO_SLIDE_MS);

    if (adjacent || reducedMotion.matches) {
      render();
      move();
    } else {
      /* further than one slide away: fade out, reposition, fade back in */
      heroEl.classList.add('is-fading');
      setTimeout(() => {
        render();
        heroTrack.classList.add('is-jumping');
        move();
        void heroTrack.offsetWidth;
        heroTrack.classList.remove('is-jumping');
        heroEl.classList.remove('is-fading');
      }, 240);
    }

    heroSchedule();
    return true;
  }

  function heroSchedule() {
    clearTimeout(heroState.timer);
    const blocked = reducedMotion.matches || !heroState.inView || heroState.hover || heroState.focus || megaState.open || document.hidden;
    if (!blocked) heroState.timer = setTimeout(() => heroGo(heroState.index + 1), HERO_AUTOPLAY_MS);
  }

  first('.hero-arrow--prev').addEventListener('click', () => heroGo(heroState.index - 1));
  first('.hero-arrow--next').addEventListener('click', () => heroGo(heroState.index + 1));
  heroDots.forEach((dot, i) => dot.addEventListener('click', () => heroGo(i)));

  heroEl.addEventListener('mouseenter', () => { heroState.hover = true; heroSchedule(); });
  heroEl.addEventListener('mouseleave', () => { heroState.hover = false; heroSchedule(); });
  /* focus moved by a keyboard (not by a click while hovering) also pauses */
  heroEl.addEventListener('focusin', () => {
    heroState.focus = !heroEl.matches(':hover');
    heroSchedule();
  });
  heroEl.addEventListener('focusout', () => {
    setTimeout(() => {
      heroState.focus = !heroEl.matches(':hover') && heroEl.contains(document.activeElement);
      heroSchedule();
    }, 0);
  });

  /* touch / pen swipe */
  let swipe = null;
  heroEl.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.pointerType !== 'mouse') {
      swipe = { x: event.clientX, y: event.clientY };
    }
  });
  heroEl.addEventListener('pointerup', (event) => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) heroGo(heroState.index + (dx < 0 ? 1 : -1));
  });
  heroEl.addEventListener('pointercancel', () => { swipe = null; });

  /* ==========================================================================
     wheel + keyboard on the first screen
     While the hero fills the viewport a wheel step moves one slide; at the
     last slide the wheel is handed back to the page so it scrolls on down.
     ========================================================================== */

  let lastWheelAt = 0;
  let lastWheelDelta = 0;
  let topSince = 0; // when the page last arrived back at the very top

  scroller.addEventListener('wheel', (event) => {
    if (reducedMotion.matches || megaState.open || !heroState.inView) return;

    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const delta = horizontal ? event.deltaX : event.deltaY;
    if (!delta) return;

    const now = performance.now();
    /* swallow the momentum tail of the scroll that carried us back to the top */
    if (topSince && now - topSince < 600) return;
    /* one slide per gesture: a new gesture is a pause, or a fresh acceleration */
    const fresh = now - lastWheelAt > 180 || Math.abs(delta) > Math.abs(lastWheelDelta) * 1.5 + 8;
    lastWheelAt = now;
    lastWheelDelta = delta;
    if (!fresh || heroState.busy) return;

    if (horizontal) {
      event.preventDefault();
      heroGo(heroState.index + (delta > 0 ? 1 : -1));
      return;
    }
    if (delta > 0) {
      if (heroState.index < heroSlides.length - 1) {
        event.preventDefault();
        heroGo(heroState.index + 1);
      }
    } else if (heroState.index > 0) {
      event.preventDefault();
      heroGo(heroState.index - 1);
    }
  }, { passive: false });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    if (!heroState.inView || megaState.open) return;
    if (event.target.closest('input, textarea, select')) return;
    event.preventDefault();
    heroGo(heroState.index + (event.key === 'ArrowRight' ? 1 : -1));
  });

  /* ==========================================================================
     line-up carousel
     ========================================================================== */

  function lineupMedia() {
    lineupSlides.forEach((slide, i) => {
      const distance = Math.abs(i - lineupState.index);
      if (distance <= 1) loadImages(slide);
      $('video', slide).forEach((video) => {
        if (distance > 1) {
          unloadVideo(video);
        } else if (!lineupState.inView) {
          video.pause();
        } else {
          armVideo(video, distance === 0 ? 'auto' : 'metadata');
          if (distance === 0) playVideo(video);
          else video.pause();
        }
      });
    });
  }

  function lineupGo(target) {
    const total = lineupSlides.length;
    const next = ((target % total) + total) % total;
    if (next === lineupState.index) return;
    lineupEl.classList.toggle('is-reverse', target < lineupState.index);
    lineupState.index = next;
    lineupSlides.forEach((slide, i) => {
      const active = i === next;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      setInert(slide, !active);
    });
    lineupDots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === next)));
    lineupMedia();
  }

  first('.lineup-arrow--prev').addEventListener('click', () => lineupGo(lineupState.index - 1));
  first('.lineup-arrow--next').addEventListener('click', () => lineupGo(lineupState.index + 1));
  lineupDots.forEach((dot, i) => dot.addEventListener('click', () => lineupGo(i)));

  /* videos only run while the section is on screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      const visible = entries[0].isIntersecting;
      if (visible === lineupState.inView) return;
      lineupState.inView = visible;
      lineupMedia();
    }, { root: scroller, threshold: 0.08 }).observe(lineupEl);
  } else {
    lineupState.inView = true;
  }

  $('video').forEach((video) => {
    video.addEventListener('playing', () => video.classList.add('is-playing'));
  });

  /* ==========================================================================
     mega menu
     ========================================================================== */

  function megaRender() {
    const open = megaState.hover || megaState.pinned;
    if (open === megaState.open) return;
    megaState.open = open;
    header.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mega.setAttribute('aria-hidden', String(!open));
    if (open && !megaState.loaded) {
      megaState.loaded = true;
      loadImages(mega);
    }
    heroSchedule();
  }

  function megaCloseSoon(keepIfFocused) {
    clearTimeout(megaState.timer);
    megaState.timer = setTimeout(() => {
      if (keepIfFocused && navModels.contains(document.activeElement)) return;
      megaState.hover = false;
      megaRender();
    }, 180);
  }

  navModels.addEventListener('mouseenter', () => {
    clearTimeout(megaState.timer);
    megaState.timer = setTimeout(() => { megaState.hover = true; megaRender(); }, 120);
  });
  navModels.addEventListener('mouseleave', () => megaCloseSoon(false));
  navModels.addEventListener('focusin', () => {
    clearTimeout(megaState.timer);
    megaState.hover = true;
    megaRender();
  });
  navModels.addEventListener('focusout', () => megaCloseSoon(true));

  menuToggle.addEventListener('click', () => {
    clearTimeout(megaState.timer);
    megaState.pinned = !megaState.pinned;
    megaRender();
  });
  document.addEventListener('click', (event) => {
    if (megaState.pinned && !header.contains(event.target)) {
      megaState.pinned = false;
      megaRender();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && megaState.open) {
      megaState.hover = megaState.pinned = false;
      megaRender();
      menuToggle.focus();
    }
  });

  /* hovering a model name highlights its card; a plain click also brings
     that model up in the hero (the link itself still opens in a new tab) */
  $('[data-model]', navModels).forEach((node) => {
    const card = first('.mega-card[data-model="' + node.dataset.model + '"]', mega);
    if (!card) return;
    node.addEventListener('mouseenter', () => card.classList.add('is-hover'));
    node.addEventListener('mouseleave', () => card.classList.remove('is-hover'));
    node.addEventListener('click', (event) => {
      const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
      const target = heroSlides.findIndex((slide) => slide.dataset.model === node.dataset.model);
      if (plain && target > -1) heroGo(target);
    });
  });

  /* ==========================================================================
     scroll container: header state, hero visibility, smooth anchors
     ========================================================================== */

  function parallax() {
    const rect = techEl.getBoundingClientRect();
    const height = scroller.clientHeight;
    if (rect.bottom < 0 || rect.top > height) return;
    const progress = (rect.top + rect.height / 2 - height / 2) / height;
    techBg.style.transform = 'translate(-50%, calc(-50% + ' + (-progress * 70).toFixed(1) + 'px)) scale(1.12)';
  }

  let framePending = false;
  function onScrollFrame() {
    framePending = false;
    const top = scroller.scrollTop;
    header.classList.toggle('is-scrolled', top > 24);

    const inView = top <= 0;
    if (inView !== heroState.inView) {
      heroState.inView = inView;
      if (inView) {
        topSince = performance.now();
        heroMedia();
      } else {
        const video = first('video', heroSlides[heroState.index]);
        if (video) video.pause();
      }
      heroSchedule();
    }
    if (!reducedMotion.matches) parallax();
  }
  scroller.addEventListener('scroll', () => {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });

  function scrollToElement(target) {
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-scroll], a[href^="#"]');
    if (!trigger) return;
    const target = first(trigger.dataset.scroll || trigger.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    scrollToElement(target);
    if (megaState.pinned) {
      megaState.pinned = false;
      megaRender();
    }
  });

  document.addEventListener('visibilitychange', heroSchedule);

  /* ---------- first paint ---------- */

  markCurrent(heroSlides[heroState.index].dataset.model);
  heroMedia();
  lineupMedia();
  onScrollFrame();
})();
