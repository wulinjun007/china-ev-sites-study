(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Fixed Header Scroll Transition (Frosted Glass <-> Solid White)
     ------------------------------------------------------------------------ */
  function initHeaderTheme() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
      var scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
      if (scrollTop > 40) {
        header.classList.remove('is-glass');
        header.classList.add('is-solid');
      } else {
        header.classList.remove('is-solid');
        header.classList.add('is-glass');
      }
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. HarmonyOS 3.0 Interactive 3-Tab Split Showcase (with 5s Auto-Cycle)
     ------------------------------------------------------------------------ */
  function initCockpitShowcase() {
    var section = document.getElementById('section-cockpit');
    if (!section) return;

    var tabs = Array.prototype.slice.call(section.querySelectorAll('.cockpit-tab'));
    var slides = Array.prototype.slice.call(section.querySelectorAll('.cockpit-slide'));
    var detailLink = document.getElementById('cockpit-detail-link');
    var detailUrls = [
      'https://aito.auto/model/m5-ads/#section-maglink',
      'https://aito.auto/model/m5-ads/#section-super-desktop',
      'https://aito.auto/model/m5-ads/#section-touch-nav'
    ];

    var currentIndex = 0;
    var intervalMs = 5000;
    var timerId = null;
    var isPaused = false;

    function activateTab(index) {
      currentIndex = (index + tabs.length) % tabs.length;

      tabs.forEach(function (tab, i) {
        var active = i === currentIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');

        // Restart CSS progress animation cleanly on the newly active tab
        var fill = tab.querySelector('.cockpit-tab-progress-fill');
        if (fill) {
          fill.style.animation = 'none';
          if (active) {
            void fill.offsetWidth;
            fill.style.animation = '';
          }
        }
      });

      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === currentIndex);
      });

      if (detailLink && detailUrls[currentIndex]) {
        detailLink.href = detailUrls[currentIndex];
      }
    }

    function startAutoCycle() {
      stopAutoCycle();
      timerId = window.setInterval(function () {
        if (!isPaused) {
          activateTab(currentIndex + 1);
        }
      }, intervalMs);
    }

    function stopAutoCycle() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(index);
        startAutoCycle();
      });
    });

    section.addEventListener('mouseenter', function () {
      isPaused = true;
      section.classList.add('is-paused');
    });

    section.addEventListener('mouseleave', function () {
      isPaused = false;
      section.classList.remove('is-paused');
      startAutoCycle();
    });

    activateTab(0);
    startAutoCycle();
  }

  /* ------------------------------------------------------------------------
     3. ADS 4 Video Lightbox Modal
     ------------------------------------------------------------------------ */
  function initVideoModal() {
    var modal = document.getElementById('video-modal');
    var player = document.getElementById('ads-video-player');
    var closeBtn = document.getElementById('video-modal-close');
    var triggers = document.querySelectorAll('.js-open-video');

    if (!modal || !player) return;

    function openVideo(src) {
      if (src) {
        var source = player.querySelector('source');
        if (source && source.getAttribute('src') !== src) {
          source.setAttribute('src', src);
          player.load();
        }
      }
      modal.hidden = false;
      document.body.classList.add('modal-open');
      var playPromise = player.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          // Autoplay may be blocked by browser policy; native controls remain active
        });
      }
    }

    function closeVideo() {
      player.pause();
      player.currentTime = 0;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openVideo(btn.getAttribute('data-video-src'));
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeVideo);
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeVideo();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) {
        closeVideo();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Interactive Test-Drive Reservation Modal
     ------------------------------------------------------------------------ */
  function initTestDriveModal() {
    var modal = document.getElementById('test-drive-modal');
    var closeBtn = document.getElementById('td-modal-close');
    var formView = document.getElementById('td-form-view');
    var successView = document.getElementById('td-success-view');
    var form = document.getElementById('test-drive-form');
    var modelSelect = document.getElementById('td-model');
    var citySelect = document.getElementById('td-city');
    var nameInput = document.getElementById('td-name');
    var phoneInput = document.getElementById('td-phone');
    var agreeInput = document.getElementById('td-agree');
    var nameError = document.getElementById('td-name-error');
    var phoneError = document.getElementById('td-phone-error');
    var agreeError = document.getElementById('td-agree-error');
    var summaryEl = document.getElementById('td-success-summary');
    var doneBtn = document.getElementById('td-success-done');
    var triggers = document.querySelectorAll('.js-open-test-drive');

    if (!modal || !form) return;

    function clearErrors() {
      nameError.textContent = '';
      phoneError.textContent = '';
      agreeError.textContent = '';
      nameInput.classList.remove('is-invalid');
      phoneInput.classList.remove('is-invalid');
    }

    function openModal(modelName) {
      clearErrors();
      formView.hidden = false;
      successView.hidden = true;

      if (modelName && modelSelect) {
        for (var i = 0; i < modelSelect.options.length; i++) {
          if (modelSelect.options[i].value === modelName) {
            modelSelect.selectedIndex = i;
            break;
          }
        }
      }

      modal.hidden = false;
      document.body.classList.add('modal-open');
      window.setTimeout(function () {
        if (nameInput) nameInput.focus();
      }, 60);
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(trigger.getAttribute('data-model') || '问界 新M8');
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        form.reset();
        closeModal();
      });
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });

    nameInput.addEventListener('input', function () {
      if (nameInput.value.trim()) {
        nameError.textContent = '';
        nameInput.classList.remove('is-invalid');
      }
    });

    phoneInput.addEventListener('input', function () {
      phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 11);
      if (/^1[3-9]\d{9}$/.test(phoneInput.value)) {
        phoneError.textContent = '';
        phoneInput.classList.remove('is-invalid');
      }
    });

    agreeInput.addEventListener('change', function () {
      if (agreeInput.checked) {
        agreeError.textContent = '';
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      var nameVal = nameInput.value.trim();
      var phoneVal = phoneInput.value.trim();
      var isValid = true;

      if (!nameVal) {
        nameError.textContent = '请输入您的姓名';
        nameInput.classList.add('is-invalid');
        isValid = false;
      }

      if (!/^1[3-9]\d{9}$/.test(phoneVal)) {
        phoneError.textContent = '请输入有效的 11 位手机号码';
        phoneInput.classList.add('is-invalid');
        isValid = false;
      }

      if (!agreeInput.checked) {
        agreeError.textContent = '请先阅读并同意《隐私政策》';
        isValid = false;
      }

      if (!isValid) return;

      var maskedPhone = phoneVal.slice(0, 3) + '****' + phoneVal.slice(7);
      summaryEl.textContent =
        nameVal + '，您已成功预约 ' + citySelect.value + '「' + modelSelect.value + '」试驾（预留手机：' + maskedPhone + '）。';

      formView.hidden = true;
      successView.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     5. Follow-Us WeChat Popover Toggle
     ------------------------------------------------------------------------ */
  function initFollowPopover() {
    var toggleBtn = document.getElementById('wechat-toggle-btn');
    if (!toggleBtn) return;

    var wrapper = toggleBtn.closest('.follow-wechat-wrap');
    if (!wrapper) return;

    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = wrapper.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', function (e) {
      if (!wrapper.contains(e.target) && wrapper.classList.contains('is-open')) {
        wrapper.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Dismissible Cookie Banner
     ------------------------------------------------------------------------ */
  function initCookieBanner() {
    var banner = document.getElementById('cookie-banner');
    var closeBtn = document.getElementById('cookie-close');
    if (!banner || !closeBtn) return;

    closeBtn.addEventListener('click', function () {
      banner.classList.add('is-dismissed');
      window.setTimeout(function () {
        banner.hidden = true;
      }, 360);
    });
  }

  /* ------------------------------------------------------------------------
     7. Smooth Footnote Reference Jump
     ------------------------------------------------------------------------ */
  function initFootnoteJump() {
    var refs = document.querySelectorAll('.js-note-ref');
    if (!refs.length) return;

    function jumpToNote(noteNum) {
      var target = document.getElementById('note-' + noteNum);
      if (!target) return;

      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('is-highlighted');
      window.setTimeout(function () {
        target.classList.remove('is-highlighted');
      }, 2200);
    }

    refs.forEach(function (ref) {
      ref.addEventListener('click', function (e) {
        e.stopPropagation();
        jumpToNote(ref.getAttribute('data-note'));
      });
      ref.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          jumpToNote(ref.getAttribute('data-note'));
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeaderTheme();
    initCockpitShowcase();
    initVideoModal();
    initTestDriveModal();
    initFollowPopover();
    initCookieBanner();
    initFootnoteJump();
  });
})();
