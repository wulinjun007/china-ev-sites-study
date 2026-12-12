(() => {
  'use strict';

  /* =========================================================
     1. Scroll-Adaptive Header & Mega Dropdown Controller
     ========================================================= */
  const siteHeader = document.getElementById('siteHeader');
  const megaDrawer = document.getElementById('megaDrawer');
  const megaBackdrop = document.getElementById('megaBackdrop');
  const menuTriggers = Array.from(document.querySelectorAll('.nav-item[data-menu]'));
  const megaPanels = Array.from(document.querySelectorAll('.mega-panel[data-panel]'));

  let activeMenu = null;
  let closeTimer = null;

  function syncHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  }

  function openMegaMenu(menuKey) {
    clearTimeout(closeTimer);
    activeMenu = menuKey;
    siteHeader.classList.add('is-mega-open');
    megaDrawer.setAttribute('aria-hidden', 'false');
    megaBackdrop.classList.add('is-visible');

    menuTriggers.forEach((btn) => {
      const isMatch = btn.dataset.menu === menuKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-expanded', String(isMatch));
    });

    megaPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.panel === menuKey);
    });
  }

  function closeMegaMenu(immediate = false) {
    clearTimeout(closeTimer);
    const performClose = () => {
      activeMenu = null;
      siteHeader.classList.remove('is-mega-open');
      megaDrawer.setAttribute('aria-hidden', 'true');
      megaBackdrop.classList.remove('is-visible');
      menuTriggers.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-expanded', 'false');
      });
    };

    if (immediate) {
      performClose();
    } else {
      closeTimer = setTimeout(performClose, 160);
    }
  }

  menuTriggers.forEach((btn) => {
    btn.addEventListener('mouseenter', () => openMegaMenu(btn.dataset.menu));
    btn.addEventListener('click', () => {
      if (activeMenu === btn.dataset.menu) {
        closeMegaMenu(true);
      } else {
        openMegaMenu(btn.dataset.menu);
      }
    });
  });

  // Direct link nav items close open mega menu on hover
  document.querySelectorAll('.header-nav a.nav-item').forEach((link) => {
    link.addEventListener('mouseenter', () => closeMegaMenu(true));
  });

  if (siteHeader) {
    siteHeader.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    siteHeader.addEventListener('mouseleave', () => closeMegaMenu(false));
  }

  if (megaBackdrop) {
    megaBackdrop.addEventListener('click', () => closeMegaMenu(true));
  }

  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  /* =========================================================
     2. Language Selector Popover
     ========================================================= */
  const langWrap = document.getElementById('langWrap');
  const langToggleBtn = document.getElementById('langToggleBtn');

  if (langWrap && langToggleBtn) {
    langToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !langWrap.classList.contains('is-open');
      langWrap.classList.toggle('is-open', willOpen);
      langToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  /* =========================================================
     3. Section 2: Full-Width Featured Banner Carousel
     ========================================================= */
  const featuredBanner = document.getElementById('featuredBanner');
  const featuredTrack = document.getElementById('featuredTrack');
  const featuredPrev = document.getElementById('featuredPrev');
  const featuredNext = document.getElementById('featuredNext');
  const featuredDots = Array.from(document.querySelectorAll('#featuredDots .featured-dot'));

  if (featuredTrack && featuredDots.length > 0) {
    const totalSlides = featuredDots.length;
    let featuredIndex = 0;
    let autoPlayTimer = null;

    const goToFeatured = (index) => {
      featuredIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      featuredTrack.style.transform = `translate3d(-${featuredIndex * 100}%, 0, 0)`;
      featuredDots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === featuredIndex);
      });
    };

    const startFeaturedAuto = () => {
      clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(() => goToFeatured(featuredIndex + 1), 6000);
    };

    const stopFeaturedAuto = () => clearInterval(autoPlayTimer);

    if (featuredPrev) {
      featuredPrev.addEventListener('click', () => {
        goToFeatured(featuredIndex - 1);
        startFeaturedAuto();
      });
    }

    if (featuredNext) {
      featuredNext.addEventListener('click', () => {
        goToFeatured(featuredIndex + 1);
        startFeaturedAuto();
      });
    }

    featuredDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToFeatured(i);
        startFeaturedAuto();
      });
    });

    if (featuredBanner) {
      featuredBanner.addEventListener('mouseenter', stopFeaturedAuto);
      featuredBanner.addEventListener('mouseleave', startFeaturedAuto);
    }

    goToFeatured(0);
    startFeaturedAuto();
  }

  /* =========================================================
     4. Reusable Peek Carousel Controller (Sections 3 & 4)
     ========================================================= */
  function createPeekCarousel({
    shellId,
    trackId,
    prevId,
    nextId,
    indicatorSelector,
    onSlideChange,
  }) {
    const shell = document.getElementById(shellId);
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const indicators = Array.from(document.querySelectorAll(indicatorSelector));

    if (!shell || !track) return null;

    const viewport = shell.querySelector('.peek-carousel-viewport');
    const slides = Array.from(track.children);
    const total = slides.length;
    let current = 0;

    const layout = (animate = true) => {
      if (!viewport || !slides.length) return;
      const viewportW = viewport.clientWidth;
      const slideW = slides[0].getBoundingClientRect().width;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;

      const offset = (viewportW - slideW) / 2 - current * (slideW + gap);
      if (!animate) {
        track.style.transition = 'none';
      }
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      if (!animate) {
        // Trigger reflow before restoring smooth transitions
        void track.offsetHeight;
        track.style.transition = '';
      }

      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === current);
      });

      indicators.forEach((el, i) => {
        const active = i === current;
        el.classList.toggle('is-active', active);
        if (el.getAttribute('role') === 'tab') {
          el.setAttribute('aria-selected', String(active));
        }
      });

      if (typeof onSlideChange === 'function') {
        onSlideChange(current, slides);
      }
    };

    const goTo = (index) => {
      current = ((index % total) + total) % total;
      layout(true);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

    indicators.forEach((el, i) => {
      el.addEventListener('click', () => goTo(i));
    });

    // Clicking an inactive peeking slide centers it smoothly
    slides.forEach((slide, i) => {
      slide.addEventListener('click', (e) => {
        if (i !== current) {
          e.preventDefault();
          goTo(i);
        }
      });
    });

    window.addEventListener('resize', () => layout(false));
    // Defer initial layout to ensure fonts/styles settled
    requestAnimationFrame(() => layout(false));

    return { goTo, getCurrent: () => current };
  }

  // Section 3: Brand Mission Video Peek Carousel
  createPeekCarousel({
    shellId: 'missionCarousel',
    trackId: 'missionTrack',
    prevId: 'missionPrev',
    nextId: 'missionNext',
    indicatorSelector: '#missionDots .peek-dot',
    onSlideChange: (activeIdx, slides) => {
      slides.forEach((slide, i) => {
        const video = slide.querySelector('video');
        const toggleBtn = slide.querySelector('.video-play-toggle');
        if (!video) return;

        if (i === activeIdx) {
          if (toggleBtn && toggleBtn.dataset.userPaused === 'true') return;
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              if (toggleBtn) toggleBtn.classList.add('is-paused');
            });
          }
          if (toggleBtn) toggleBtn.classList.remove('is-paused');
        } else {
          video.pause();
        }
      });
    },
  });

  // Video play/pause toggle controls
  document.querySelectorAll('.video-play-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const stage = btn.closest('.video-stage');
      const video = stage ? stage.querySelector('video') : null;
      if (!video) return;

      if (video.paused) {
        btn.dataset.userPaused = 'false';
        btn.classList.remove('is-paused');
        video.play().catch(() => {});
      } else {
        btn.dataset.userPaused = 'true';
        btn.classList.add('is-paused');
        video.pause();
      }
    });
  });

  // Section 4: Tech 7-Slide Peek Carousel + Category Tabs
  createPeekCarousel({
    shellId: 'techCarousel',
    trackId: 'techTrack',
    prevId: 'techPrev',
    nextId: 'techNext',
    indicatorSelector: '#techTabs .tech-tab',
  });

  /* =========================================================
     5. Floating Customer Service Widget
     ========================================================= */
  const floatingWrap = document.getElementById('floatingServiceWrap');
  const floatingBtn = document.getElementById('floatingServiceBtn');
  const floatingMenu = document.getElementById('floatingMenu');

  function closeFloatingMenu() {
    if (!floatingWrap || !floatingBtn || !floatingMenu) return;
    floatingWrap.classList.remove('is-open');
    floatingBtn.setAttribute('aria-expanded', 'false');
    floatingMenu.setAttribute('aria-hidden', 'true');
  }

  if (floatingWrap && floatingBtn && floatingMenu) {
    floatingBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !floatingWrap.classList.contains('is-open');
      floatingWrap.classList.toggle('is-open', willOpen);
      floatingBtn.setAttribute('aria-expanded', String(willOpen));
      floatingMenu.setAttribute('aria-hidden', String(!willOpen));
    });
  }

  document.addEventListener('click', (e) => {
    if (langWrap && !langWrap.contains(e.target)) {
      langWrap.classList.remove('is-open');
      if (langToggleBtn) langToggleBtn.setAttribute('aria-expanded', 'false');
    }
    if (floatingWrap && !floatingWrap.contains(e.target)) {
      closeFloatingMenu();
    }
  });

  /* =========================================================
     6. Interactive Test-Drive / Consultation / Order Modal
     ========================================================= */
  const STORES_BY_CITY = {
    北京市: ['理想汽车北京合生汇零售中心', '理想汽车北京蓝色港湾零售中心', '理想汽车北京顺义交付中心', '理想汽车北京华熙LIVE中心'],
    上海市: ['理想汽车上海兴业太古汇零售中心', '理想汽车上海万象城零售中心', '理想汽车上海前滩太古里零售中心', '理想汽车上海嘉定交付中心'],
    深圳市: ['理想汽车深圳万象天地零售中心', '理想汽车深圳壹方城零售中心', '理想汽车深圳湾万象城零售中心'],
    广州市: ['理想汽车广州天环广场零售中心', '理想汽车广州正佳广场零售中心', '理想汽车广州番禺交付中心'],
    杭州市: ['理想汽车杭州湖滨银泰in77零售中心', '理想汽车杭州万象城零售中心', '理想汽车杭州城西银泰零售中心'],
    成都市: ['理想汽车成都太古里零售中心', '理想汽车成都万象城零售中心', '理想汽车成都环球中心零售中心'],
    南京市: ['理想汽车南京德基广场零售中心', '理想汽车南京江宁景枫零售中心'],
    武汉市: ['理想汽车武汉武商梦时代零售中心', '理想汽车武汉万象城零售中心'],
    苏州市: ['理想汽车苏州中心广场零售中心', '理想汽车苏州狮山龙湖天街零售中心'],
  };

  const MODAL_COPY = {
    drive: {
      title: '预约理想汽车试驾体验',
      subtitle: '选择您心仪的车型与就近零售中心，产品专家将第一时间与您联系确认行程。',
      submit: '确认预约试驾',
    },
    consult: {
      title: '专属产品专家在线咨询',
      subtitle: '留下您的联系方式与意向车型，获取购车政策、金融分期及充电方案一对一解答。',
      submit: '立即预约回电咨询',
    },
    order: {
      title: '提交定购意向锁定礼遇',
      subtitle: '意向提交后，专属交付顾问将为您核实选配周期、置换补贴与最新限时权益。',
      submit: '提交定购意向',
    },
  };

  const driveModal = document.getElementById('driveModal');
  const driveModalTitle = document.getElementById('driveModalTitle');
  const driveModalSubtitle = document.getElementById('driveModalSubtitle');
  const driveSubmitBtn = document.getElementById('driveSubmitBtn');
  const driveTabs = Array.from(document.querySelectorAll('[data-drive-tab]'));
  const modelPickItems = Array.from(document.querySelectorAll('#modelPickerGrid .model-pick-item'));
  const driveCity = document.getElementById('driveCity');
  const driveStore = document.getElementById('driveStore');
  const driveDate = document.getElementById('driveDate');
  const driveName = document.getElementById('driveName');
  const drivePhone = document.getElementById('drivePhone');
  const driveAgree = document.getElementById('driveAgree');
  const driveError = document.getElementById('driveError');
  const driveForm = document.getElementById('driveForm');
  const driveSuccess = document.getElementById('driveSuccess');
  const driveSummary = document.getElementById('driveSummary');
  const driveResetBtn = document.getElementById('driveResetBtn');

  let selectedModel = '全新理想L9';
  let currentMode = 'drive';

  function populateStores(city) {
    if (!driveStore) return;
    const stores = STORES_BY_CITY[city] || ['理想汽车直营零售中心'];
    driveStore.innerHTML = stores
      .map((name) => `<option value="${name}">${name}</option>`)
      .join('');
  }

  function initDefaultDate() {
    if (!driveDate) return;
    const now = new Date();
    const minStr = now.toISOString().split('T')[0];
    const tomorrow = new Date(now.getTime() + 86400000);
    const defaultStr = tomorrow.toISOString().split('T')[0];
    driveDate.min = minStr;
    if (!driveDate.value) {
      driveDate.value = defaultStr;
    }
  }

  function setDriveMode(mode) {
    currentMode = MODAL_COPY[mode] ? mode : 'drive';
    const copy = MODAL_COPY[currentMode];
    if (driveModalTitle) driveModalTitle.textContent = copy.title;
    if (driveModalSubtitle) driveModalSubtitle.textContent = copy.subtitle;
    if (driveSubmitBtn) driveSubmitBtn.textContent = copy.submit;

    driveTabs.forEach((tab) => {
      const isMatch = tab.dataset.driveTab === currentMode;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
  }

  function setSelectedModel(modelName) {
    if (!modelName) return;
    selectedModel = modelName;
    modelPickItems.forEach((item) => {
      item.classList.toggle('is-selected', item.dataset.model === modelName);
    });
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    closeMegaMenu(true);
    closeFloatingMenu();
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal-overlay.is-open')) {
      document.body.classList.remove('modal-open');
    }
  }

  function openDriveModal(modelName = '全新理想L9', mode = 'drive') {
    setSelectedModel(modelName);
    setDriveMode(mode);
    if (driveForm) driveForm.hidden = false;
    if (driveSuccess) driveSuccess.hidden = true;
    if (driveError) driveError.textContent = '';
    openModal(driveModal);
  }

  if (driveCity) {
    populateStores(driveCity.value);
    driveCity.addEventListener('change', () => populateStores(driveCity.value));
  }
  initDefaultDate();

  driveTabs.forEach((tab) => {
    tab.addEventListener('click', () => setDriveMode(tab.dataset.driveTab));
  });

  modelPickItems.forEach((item) => {
    item.addEventListener('click', () => setSelectedModel(item.dataset.model));
  });

  // Bind all triggers across the page
  document.querySelectorAll('[data-open-drive]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openDriveModal(trigger.dataset.openDrive, trigger.dataset.mode || 'drive');
    });
  });

  const headerConsultBtn = document.getElementById('headerConsultBtn');
  if (headerConsultBtn) {
    headerConsultBtn.addEventListener('click', () => openDriveModal('全新理想L9', 'consult'));
  }

  if (driveForm) {
    driveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = driveName ? driveName.value.trim() : '';
      const phoneVal = drivePhone ? drivePhone.value.trim() : '';
      const dateVal = driveDate ? driveDate.value : '';

      if (!nameVal) {
        driveError.textContent = '请填写您的称呼。';
        driveName.focus();
        return;
      }

      if (!/^1[3-9]\d{9}$/.test(phoneVal)) {
        driveError.textContent = '请输入正确的 11 位中国大陆手机号码。';
        drivePhone.focus();
        return;
      }

      if (!dateVal) {
        driveError.textContent = '请选择期望体验日期。';
        driveDate.focus();
        return;
      }

      if (driveAgree && !driveAgree.checked) {
        driveError.textContent = '请先阅读并勾选同意《隐私政策》与《用户协议》。';
        return;
      }

      driveError.textContent = '';
      const maskedPhone = `${phoneVal.slice(0, 3)}****${phoneVal.slice(7)}`;
      const bookingCode = `LI-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const modeLabel = currentMode === 'consult' ? '在线咨询' : currentMode === 'order' ? '定购意向' : '到店试驾';

      if (driveSummary) {
        driveSummary.innerHTML = `
          <div><strong>预约编号</strong>${bookingCode}</div>
          <div><strong>服务类型</strong>${modeLabel}</div>
          <div><strong>意向车型</strong>${selectedModel}</div>
          <div><strong>期望日期</strong>${dateVal}</div>
          <div><strong>体验门店</strong>${driveStore ? driveStore.value : ''}</div>
          <div><strong>联系方式</strong>${nameVal}（${maskedPhone}）</div>
        `;
      }

      driveForm.hidden = true;
      if (driveSuccess) driveSuccess.hidden = false;
    });
  }

  if (driveResetBtn) {
    driveResetBtn.addEventListener('click', () => {
      closeModal(driveModal);
      if (driveForm) {
        driveForm.reset();
        initDefaultDate();
        if (driveCity) populateStores(driveCity.value);
      }
    });
  }

  /* =========================================================
     7. Account Login Modal
     ========================================================= */
  const loginModal = document.getElementById('loginModal');
  const headerLoginBtn = document.getElementById('headerLoginBtn');
  const loginForm = document.getElementById('loginForm');
  const loginPhone = document.getElementById('loginPhone');
  const loginCode = document.getElementById('loginCode');
  const loginError = document.getElementById('loginError');
  const sendCodeBtn = document.getElementById('sendCodeBtn');
  let countdownTimer = null;

  if (headerLoginBtn && loginModal) {
    headerLoginBtn.addEventListener('click', () => {
      if (loginError) loginError.textContent = '';
      openModal(loginModal);
    });
  }

  if (sendCodeBtn && loginPhone) {
    sendCodeBtn.addEventListener('click', () => {
      const phone = loginPhone.value.trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) {
        loginError.textContent = '请输入有效的 11 位手机号码后再获取验证码。';
        loginPhone.focus();
        return;
      }
      loginError.textContent = '';
      let seconds = 60;
      sendCodeBtn.disabled = true;
      sendCodeBtn.textContent = `${seconds}s 后重发`;
      clearInterval(countdownTimer);
      countdownTimer = setInterval(() => {
        seconds -= 1;
        if (seconds <= 0) {
          clearInterval(countdownTimer);
          sendCodeBtn.disabled = false;
          sendCodeBtn.textContent = '获取验证码';
        } else {
          sendCodeBtn.textContent = `${seconds}s 后重发`;
        }
      }, 1000);
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = loginPhone ? loginPhone.value.trim() : '';
      const code = loginCode ? loginCode.value.trim() : '';

      if (!/^1[3-9]\d{9}$/.test(phone)) {
        loginError.textContent = '请输入正确的 11 位手机号码。';
        return;
      }
      if (!/^\d{6}$/.test(code)) {
        loginError.textContent = '请输入 6 位数字验证码。';
        return;
      }

      loginError.textContent = '';
      closeModal(loginModal);
      if (headerLoginBtn) {
        headerLoginBtn.textContent = `${phone.slice(0, 3)}****${phone.slice(7)}`;
      }
    });
  }

  // Universal Modal Close Triggers (button, backdrop, Escape key)
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.closeModal);
      closeModal(target);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMegaMenu(true);
      closeFloatingMenu();
      document.querySelectorAll('.modal-overlay.is-open').forEach((m) => closeModal(m));
    }
  });

  /* =========================================================
     8. Scroll-Reveal Polish
     ========================================================= */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
