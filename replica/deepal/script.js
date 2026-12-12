(function () {
  "use strict";

  const header = document.getElementById("siteHeader");
  const themedSections = Array.from(document.querySelectorAll("[data-theme]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-nav]"));
  const navSections = Array.from(document.querySelectorAll("[data-nav-section]"));
  const videos = Array.from(document.querySelectorAll(".section-video"));
  const revealBlocks = Array.from(document.querySelectorAll(".reveal-block"));

  /* ------------------------------------------------------------------------
     1. Section-Aware Adaptive Header & Active Nav Tracking
     ------------------------------------------------------------------------ */
  let scrollTicking = false;

  function updateHeaderAndNav() {
    const scrollY = window.scrollY || window.pageYOffset;
    const probeY = 25; // Vertical midpoint of the 50px fixed header

    let activeTheme = "dark";
    for (const section of themedSections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeTheme = section.getAttribute("data-theme") || "dark";
        break;
      }
    }

    if (header) {
      const isLight = activeTheme === "light";
      header.classList.toggle("is-light", isLight);
      header.classList.toggle("is-scrolled", !isLight && scrollY > 40);
    }

    let currentNavKey = "series";
    const navProbe = window.innerHeight * 0.35;
    for (const section of navSections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= navProbe && rect.bottom > navProbe) {
        currentNavKey = section.getAttribute("data-nav-section") || currentNavKey;
        break;
      }
    }

    for (const link of navLinks) {
      const isMatch = link.getAttribute("data-nav") === currentNavKey;
      link.classList.toggle("is-active", isMatch);
    }

    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateHeaderAndNav);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateHeaderAndNav();

  /* ------------------------------------------------------------------------
     2. Text Reveal on Enter (IntersectionObserver)
     ------------------------------------------------------------------------ */
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.12
      }
    );

    for (const block of revealBlocks) {
      if (!block.classList.contains("is-visible")) {
        revealObserver.observe(block);
      }
    }
  } else {
    for (const block of revealBlocks) {
      block.classList.add("is-visible");
    }
  }

  /* ------------------------------------------------------------------------
     3. Off-Screen Video Pause / Play Management
     ------------------------------------------------------------------------ */
  function safePlay(video) {
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(function () {
        // Autoplay may be deferred by browser policy; poster remains visible
      });
    }
  }

  if ("IntersectionObserver" in window && videos.length > 0) {
    const videoObserver = new IntersectionObserver(
      function (entries) {
        for (const entry of entries) {
          const video = entry.target;
          if (entry.isIntersecting) {
            safePlay(video);
          } else {
            if (!video.paused) {
              video.pause();
            }
          }
        }
      },
      {
        rootMargin: "160px 0px 160px 0px",
        threshold: 0.05
      }
    );

    for (const video of videos) {
      video.pause();
      videoObserver.observe(video);
    }
  }

  /* ------------------------------------------------------------------------
     4. Series Dropdown Interaction
     ------------------------------------------------------------------------ */
  const seriesDropdown = document.getElementById("seriesDropdown");
  if (seriesDropdown) {
    const seriesTrigger = seriesDropdown.querySelector(".nav-link");
    const menuLinks = Array.from(seriesDropdown.querySelectorAll(".series-menu-link"));

    seriesDropdown.addEventListener("mouseenter", function () {
      if (seriesTrigger) {
        seriesTrigger.setAttribute("aria-expanded", "true");
      }
    });

    seriesDropdown.addEventListener("mouseleave", function () {
      seriesDropdown.classList.remove("is-open");
      if (seriesTrigger) {
        seriesTrigger.setAttribute("aria-expanded", "false");
      }
    });

    for (const link of menuLinks) {
      link.addEventListener("click", function () {
        seriesDropdown.classList.remove("is-open");
        if (seriesTrigger) {
          seriesTrigger.setAttribute("aria-expanded", "false");
        }
        link.blur();
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Booking Modal (预约体验)
     ------------------------------------------------------------------------ */
  const modalOverlay = document.getElementById("bookingModal");
  const modalCloseBtn = document.getElementById("bookingModalClose");
  const bookingFormView = document.getElementById("bookingFormView");
  const bookingSuccessView = document.getElementById("bookingSuccessView");
  const bookingForm = document.getElementById("bookingForm");
  const bookingModelSelect = document.getElementById("bookingModel");
  const bookingCitySelect = document.getElementById("bookingCity");
  const bookingNameInput = document.getElementById("bookingName");
  const bookingPhoneInput = document.getElementById("bookingPhone");
  const bookingConsent = document.getElementById("bookingConsent");
  const bookingError = document.getElementById("bookingError");
  const bookingSuccessDetail = document.getElementById("bookingSuccessDetail");
  const bookingDoneBtn = document.getElementById("bookingDoneBtn");
  const bookingTriggers = Array.from(document.querySelectorAll("[data-open-booking]"));

  let lastFocusedTrigger = null;

  function openBookingModal(modelName, triggerEl) {
    if (!modalOverlay) return;

    lastFocusedTrigger = triggerEl || document.activeElement;

    if (bookingModelSelect && modelName) {
      const hasOption = Array.from(bookingModelSelect.options).some(function (opt) {
        return opt.value === modelName;
      });
      if (hasOption) {
        bookingModelSelect.value = modelName;
      }
    }

    if (bookingError) bookingError.textContent = "";
    if (bookingFormView) bookingFormView.hidden = false;
    if (bookingSuccessView) bookingSuccessView.hidden = true;

    modalOverlay.hidden = false;
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(function () {
      modalOverlay.classList.add("is-open");
      if (bookingNameInput) {
        bookingNameInput.focus();
      }
    });
  }

  function closeBookingModal() {
    if (!modalOverlay || modalOverlay.hidden) return;

    modalOverlay.classList.remove("is-open");
    document.body.classList.remove("modal-open");

    window.setTimeout(function () {
      modalOverlay.hidden = true;
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus();
      }
    }, 220);
  }

  for (const trigger of bookingTriggers) {
    trigger.addEventListener("click", function () {
      const model = trigger.getAttribute("data-open-booking") || "全新深蓝L07";
      openBookingModal(model, trigger);
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeBookingModal);
  }

  if (bookingDoneBtn) {
    bookingDoneBtn.addEventListener("click", closeBookingModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener("click", function (event) {
      if (event.target === modalOverlay) {
        closeBookingModal();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modalOverlay && !modalOverlay.hidden) {
      closeBookingModal();
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (bookingError) bookingError.textContent = "";

      const model = bookingModelSelect ? bookingModelSelect.value : "";
      const city = bookingCitySelect ? bookingCitySelect.value : "";
      const name = bookingNameInput ? bookingNameInput.value.trim() : "";
      const phone = bookingPhoneInput ? bookingPhoneInput.value.trim() : "";
      const consented = bookingConsent ? bookingConsent.checked : false;

      if (!name) {
        if (bookingError) bookingError.textContent = "请输入您的姓名。";
        if (bookingNameInput) bookingNameInput.focus();
        return;
      }

      if (!/^1[3-9]\d{9}$/.test(phone)) {
        if (bookingError) bookingError.textContent = "请输入有效的11位手机号码。";
        if (bookingPhoneInput) bookingPhoneInput.focus();
        return;
      }

      if (!consented) {
        if (bookingError) bookingError.textContent = "请先阅读并同意《深蓝官网隐私政策》。";
        return;
      }

      if (bookingSuccessDetail) {
        bookingSuccessDetail.textContent =
          "尊敬的 " +
          name +
          "，您预约的 " +
          model +
          "（" +
          city +
          "）试驾需求已登记，专属顾问将尽快致电 " +
          phone +
          " 与您确认体验时间。";
      }

      if (bookingFormView) bookingFormView.hidden = true;
      if (bookingSuccessView) bookingSuccessView.hidden = false;
      bookingForm.reset();
    });
  }
})();
