(() => {
  'use strict';

  /* =========================================================
     1. Fixed Header Scroll State & Mega-Dropdowns
     ========================================================= */
  const siteHeader = document.getElementById('siteHeader');
  const megaTriggers = Array.from(document.querySelectorAll('.nav-link[data-mega]'));
  const megaPanels = {
    brand: document.getElementById('mega-brand'),
    racetrack: document.getElementById('mega-racetrack'),
  };

  let activeMegaKey = null;
  let megaCloseTimer = null;

  function updateHeaderScroll() {
    if (!siteHeader) return;
    const isScrolled = window.scrollY > 40;
    siteHeader.classList.toggle('is-scrolled', isScrolled);
  }

  function openMega(key) {
    clearTimeout(megaCloseTimer);
    if (activeMegaKey === key) return;

    Object.entries(megaPanels).forEach(([k, panel]) => {
      if (!panel) return;
      panel.classList.toggle('is-open', k === key);
    });

    megaTriggers.forEach((trigger) => {
      const isMatch = trigger.dataset.mega === key;
      trigger.classList.toggle('is-active', isMatch);
      trigger.setAttribute('aria-expanded', String(isMatch));
    });

    activeMegaKey = key;
    if (siteHeader) siteHeader.classList.add('is-mega-open');
  }

  function closeMega(immediate = false) {
    clearTimeout(megaCloseTimer);
    const run = () => {
      Object.values(megaPanels).forEach((panel) => {
        if (panel) panel.classList.remove('is-open');
      });
      megaTriggers.forEach((trigger) => {
        trigger.classList.remove('is-active');
        trigger.setAttribute('aria-expanded', 'false');
      });
      activeMegaKey = null;
      if (siteHeader) siteHeader.classList.remove('is-mega-open');
    };

    if (immediate) {
      run();
    } else {
      megaCloseTimer = window.setTimeout(run, 140);
    }
  }

  megaTriggers.forEach((trigger) => {
    const key = trigger.dataset.mega;
    trigger.addEventListener('mouseenter', () => openMega(key));
    trigger.addEventListener('focus', () => openMega(key));
    trigger.addEventListener('mouseleave', () => closeMega(false));
  });

  Object.values(megaPanels).forEach((panel) => {
    if (!panel) return;
    panel.addEventListener('mouseenter', () => clearTimeout(megaCloseTimer));
    panel.addEventListener('mouseleave', () => closeMega(false));
  });

  if (siteHeader) {
    siteHeader.addEventListener('mouseleave', () => closeMega(false));
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  /* =========================================================
     2. Full-Viewport Hero Carousel (7 Slides + Progress Line)
     ========================================================= */
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');
  const heroCounter = document.getElementById('heroCounter');
  const heroProgressTrack = document.getElementById('heroProgressTrack');
  const heroProgressFill = document.getElementById('heroProgressFill');
  const heroCarousel = document.getElementById('heroCarousel');

  const AUTOPLAY_DURATION = 6000;
  let currentSlide = 0;
  let elapsed = 0;
  let lastTick = performance.now();
  let isHeroPaused = false;

  function renderSlide(nextIndex) {
    const total = heroSlides.length;
    currentSlide = ((nextIndex % total) + total) % total;

    heroSlides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentSlide);
      slide.setAttribute('aria-hidden', String(idx !== currentSlide));
    });

    if (heroCounter) {
      heroCounter.textContent = `${currentSlide + 1} / ${total}`;
    }

    if (heroProgressTrack) {
      heroProgressTrack.setAttribute('aria-valuenow', String(currentSlide + 1));
    }

    elapsed = 0;
    lastTick = performance.now();
    if (heroProgressFill) {
      heroProgressFill.style.width = '0%';
    }
  }

  function tickHero(now) {
    const delta = now - lastTick;
    lastTick = now;

    if (!isHeroPaused && !document.hidden && !document.body.classList.contains('modal-open')) {
      elapsed += delta;
      const ratio = Math.min(elapsed / AUTOPLAY_DURATION, 1);
      if (heroProgressFill) {
        heroProgressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
      }
      if (elapsed >= AUTOPLAY_DURATION) {
        renderSlide(currentSlide + 1);
      }
    }

    window.requestAnimationFrame(tickHero);
  }

  if (heroPrev) {
    heroPrev.addEventListener('click', () => renderSlide(currentSlide - 1));
  }

  if (heroNext) {
    heroNext.addEventListener('click', () => renderSlide(currentSlide + 1));
  }

  if (heroProgressTrack) {
    heroProgressTrack.addEventListener('click', (event) => {
      const rect = heroProgressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(0.999, (event.clientX - rect.left) / rect.width));
      const targetIndex = Math.floor(ratio * heroSlides.length);
      renderSlide(targetIndex);
    });
  }

  if (heroCarousel) {
    heroCarousel.addEventListener('mouseenter', () => {
      isHeroPaused = true;
    });
    heroCarousel.addEventListener('mouseleave', () => {
      isHeroPaused = false;
      lastTick = performance.now();
    });
  }

  renderSlide(0);
  window.requestAnimationFrame(tickHero);

  /* =========================================================
     3. Live Replay Horizontal Card Carousel (6 Cards)
     ========================================================= */
  const liveTrack = document.getElementById('liveTrack');
  const livePrevBtn = document.getElementById('livePrevBtn');
  const liveNextBtn = document.getElementById('liveNextBtn');
  const liveCards = liveTrack ? Array.from(liveTrack.children) : [];

  let liveIndex = 0;

  function getLiveVisibleCount() {
    if (window.innerWidth <= 980) return 2;
    return 3;
  }

  function updateLiveCarousel() {
    if (!liveTrack || liveCards.length === 0) return;

    const visibleCount = getLiveVisibleCount();
    const maxIndex = Math.max(0, liveCards.length - visibleCount);
    liveIndex = Math.max(0, Math.min(liveIndex, maxIndex));

    const firstCard = liveCards[0];
    const gap = 24;
    const step = firstCard.getBoundingClientRect().width + gap;
    liveTrack.style.transform = `translate3d(${-liveIndex * step}px, 0, 0)`;

    if (livePrevBtn) livePrevBtn.disabled = liveIndex === 0;
    if (liveNextBtn) liveNextBtn.disabled = liveIndex >= maxIndex;
  }

  if (livePrevBtn) {
    livePrevBtn.addEventListener('click', () => {
      liveIndex -= 1;
      updateLiveCarousel();
    });
  }

  if (liveNextBtn) {
    liveNextBtn.addEventListener('click', () => {
      liveIndex += 1;
      updateLiveCarousel();
    });
  }

  window.addEventListener('resize', updateLiveCarousel);
  updateLiveCarousel();

  /* =========================================================
     4. Region Popover & Floating Customer Service Popover
     ========================================================= */
  const regionToggleBtn = document.getElementById('regionToggleBtn');
  const regionPopover = document.getElementById('regionPopover');
  const serviceFab = document.getElementById('serviceFab');
  const servicePopover = document.getElementById('servicePopover');

  function togglePopover(button, popover, forceState) {
    if (!button || !popover) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : popover.hidden;
    popover.hidden = !willOpen;
    button.setAttribute('aria-expanded', String(willOpen));
  }

  if (regionToggleBtn && regionPopover) {
    regionToggleBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      togglePopover(serviceFab, servicePopover, false);
      togglePopover(regionToggleBtn, regionPopover);
    });
  }

  if (serviceFab && servicePopover) {
    serviceFab.addEventListener('click', (event) => {
      event.stopPropagation();
      togglePopover(regionToggleBtn, regionPopover, false);
      togglePopover(serviceFab, servicePopover);
    });
  }

  document.addEventListener('click', (event) => {
    if (regionPopover && !regionPopover.hidden && !regionPopover.contains(event.target)) {
      togglePopover(regionToggleBtn, regionPopover, false);
    }
    if (servicePopover && !servicePopover.hidden && !servicePopover.contains(event.target)) {
      togglePopover(serviceFab, servicePopover, false);
    }
  });

  /* =========================================================
     5. Search Overlay
     ========================================================= */
  const searchOverlay = document.getElementById('searchOverlay');
  const openSearchBtn = document.getElementById('openSearchBtn');
  const closeSearchBtn = document.getElementById('closeSearchBtn');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const searchChips = Array.from(document.querySelectorAll('.search-chip'));

  const SEARCH_CATALOG = [
    { title: '第二代海豹07EV', tag: '海洋网车型', url: 'https://www.byd.com/cn/ocean-home/models/haibao/2-haibao-07-EV' },
    { title: '第三代唐EV', tag: '王朝网车型', url: 'https://www.byd.com/cn/dynasty-home' },
    { title: '第二代海豹07DM-i', tag: '海洋网车型', url: 'https://www.byd.com/cn/ocean-home' },
    { title: '第三代秦PLUS DM-i', tag: '王朝网车型', url: 'https://www.byd.com/cn/dynasty-home' },
    { title: '2027款海豹06EV', tag: '海洋网车型', url: 'https://www.byd.com/cn/ocean-home' },
    { title: '大汉EV', tag: '王朝网车型', url: 'https://www.byd.com/cn/dynasty-home' },
    { title: '海狮08', tag: '海洋网车型', url: 'https://www.byd.com/cn/ocean-home' },
    { title: '海洋重磅旗舰MPV全球首发亮相', tag: '直播回顾', url: 'https://www.byd.com/cn/live-list' },
    { title: '比亚迪第三代唐上市发布会', tag: '直播回顾', url: 'https://www.byd.com/cn/live-list' },
    { title: '比亚迪郑州赛车场', tag: '赛车场 · 河南省', url: 'https://www.byd.com/cn/race-track/race-zhengzhou' },
    { title: '比亚迪合肥赛车场', tag: '赛车场 · 安徽省', url: 'https://www.byd.com/cn/race-track/race-hefei' },
    { title: '比亚迪绍兴赛车场', tag: '赛车场 · 浙江省', url: 'https://www.byd.com/cn/race-track/race-shaoxing-new' },
    { title: '两个不只 / 四大领先', tag: '品牌中心', url: 'https://www.byd.com/cn/brand-center/industries-and-businesses' },
    { title: '预约试驾', tag: '车主服务', url: 'https://www.byd.com/cn/test-driver' },
  ];

  function renderSearchResults(query) {
    if (!searchResults) return;
    const keyword = query.trim().toLowerCase();
    const matched = keyword
      ? SEARCH_CATALOG.filter(
          (item) =>
            item.title.toLowerCase().includes(keyword) ||
            item.tag.toLowerCase().includes(keyword)
        )
      : SEARCH_CATALOG.slice(0, 6);

    if (matched.length === 0) {
      searchResults.innerHTML = '<div class="search-empty">未找到相关结果，请尝试搜索“海豹07EV”“唐EV”或“赛车场”。</div>';
      return;
    }

    searchResults.innerHTML = matched
      .map(
        (item) => `
          <a class="search-result-item" href="${item.url}" target="_blank" rel="noopener noreferrer">
            <span class="search-result-title">${item.title}</span>
            <span class="search-result-tag">${item.tag}</span>
          </a>
        `
      )
      .join('');
  }

  function openSearch() {
    if (!searchOverlay) return;
    closeMega(true);
    togglePopover(regionToggleBtn, regionPopover, false);
    togglePopover(serviceFab, servicePopover, false);
    searchOverlay.hidden = false;
    document.body.classList.add('modal-open');
    renderSearchResults(searchInput ? searchInput.value : '');
    window.setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 50);
  }

  function closeSearch() {
    if (!searchOverlay || searchOverlay.hidden) return;
    searchOverlay.hidden = true;
    document.body.classList.remove('modal-open');
  }

  if (openSearchBtn) openSearchBtn.addEventListener('click', openSearch);
  if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearch);

  if (searchOverlay) {
    searchOverlay.addEventListener('click', (event) => {
      if (event.target === searchOverlay) closeSearch();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
  }

  searchChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!searchInput) return;
      searchInput.value = chip.dataset.searchTerm || '';
      renderSearchResults(searchInput.value);
      searchInput.focus();
    });
  });

  /* =========================================================
     6. 预约试驾 Modal
     ========================================================= */
  const testDriveModal = document.getElementById('testDriveModal');
  const closeTestDriveBtn = document.getElementById('closeTestDriveBtn');
  const testDriveForm = document.getElementById('testDriveForm');
  const testDriveSuccess = document.getElementById('testDriveSuccess');
  const testDriveSuccessText = document.getElementById('testDriveSuccessText');
  const resetTestDriveBtn = document.getElementById('resetTestDriveBtn');
  const tdModelSelect = document.getElementById('tdModel');
  const openTestDriveBtns = Array.from(document.querySelectorAll('[data-open-testdrive]'));

  function openTestDriveModal(defaultModel) {
    if (!testDriveModal) return;
    closeMega(true);
    togglePopover(serviceFab, servicePopover, false);

    if (testDriveForm) testDriveForm.hidden = false;
    if (testDriveSuccess) testDriveSuccess.hidden = true;

    if (tdModelSelect && defaultModel) {
      const hasOption = Array.from(tdModelSelect.options).some((opt) => opt.value === defaultModel);
      if (hasOption) tdModelSelect.value = defaultModel;
    }

    testDriveModal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeTestDriveModal() {
    if (!testDriveModal || testDriveModal.hidden) return;
    testDriveModal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  openTestDriveBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const activeSlideTitle = heroSlides[currentSlide]?.dataset.title;
      const model = btn.dataset.openTestdrive || activeSlideTitle || '第二代海豹07EV';
      openTestDriveModal(model);
    });
  });

  if (closeTestDriveBtn) closeTestDriveBtn.addEventListener('click', closeTestDriveModal);

  if (testDriveModal) {
    testDriveModal.addEventListener('click', (event) => {
      if (event.target === testDriveModal) closeTestDriveModal();
    });
  }

  if (testDriveForm) {
    testDriveForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(testDriveForm);
      const model = String(formData.get('model') || '比亚迪新能源车型');
      const city = String(formData.get('city') || '');
      const name = String(formData.get('name') || '');

      if (testDriveSuccessText) {
        testDriveSuccessText.textContent = `${name} 您好，已为您登记 ${city}「${model}」试驾意向，专属顾问将尽快与您确认到店体验时间。`;
      }
      testDriveForm.hidden = true;
      if (testDriveSuccess) testDriveSuccess.hidden = false;
      testDriveForm.reset();
    });
  }

  if (resetTestDriveBtn) {
    resetTestDriveBtn.addEventListener('click', closeTestDriveModal);
  }

  /* =========================================================
     7. Back to Top & Global Keyboard Navigation
     ========================================================= */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSearch();
      closeTestDriveModal();
      closeMega(true);
      togglePopover(regionToggleBtn, regionPopover, false);
      togglePopover(serviceFab, servicePopover, false);
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'SELECT' || activeTag === 'TEXTAREA') return;
    if (document.body.classList.contains('modal-open')) return;

    if (event.key === 'ArrowLeft') {
      renderSlide(currentSlide - 1);
    } else if (event.key === 'ArrowRight') {
      renderSlide(currentSlide + 1);
    }
  });
})();
