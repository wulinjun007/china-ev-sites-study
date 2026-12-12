(() => {
  "use strict";

  /* ========================================================================
     1. Vehicle Catalog (All 20 Verbatim Thumbnail URLs from Recon JSON)
     ======================================================================== */
  const MODELS = [
    {
      name: "吉利银河M7远航家",
      tag: "主流精品电混SUV引领者",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/M7/2026/0205/car1.png"
    },
    {
      name: "吉利银河M8",
      tag: "长续航旗舰大五座SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/M8/2026/1123/car2.png"
    },
    {
      name: "银河战舰700",
      tag: "AI全地形硬核SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/ZJ700/2026/0721/car2.png"
    },
    {
      name: "全新吉利星愿",
      tag: "新质感灵动纯电轿车",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/ANEW2/E22H/2026/0527/xiao1.png"
    },
    {
      name: "吉利银河星耀6 EF",
      tag: "新一代甲醇电混家轿",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/P162/EF/2026/1030/car.png"
    },
    {
      name: "全新吉利银河E5",
      tag: "全球AI智充SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/E5/newE5/2026/0922/car.png"
    },
    {
      name: "吉利银河TT",
      tag: "C级AI纯电运动轿车",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/TT/2026/0910/car.png"
    },
    {
      name: "吉利银河星舰7 EV 远航家",
      tag: "国民精品长续航SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/E145/2026/0424/car.png"
    },
    {
      name: "吉利银河星舰7 EM-i",
      tag: "雷神EM-i超级电混SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/P145/2025/1118/da.png"
    },
    {
      name: "吉利银河M9",
      tag: "AI科技大六座旗舰SUV",
      category: "suv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/M9/point/xiao.png"
    },
    {
      name: "吉利银河V900",
      tag: "豪华旗舰MPV",
      category: "mpv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/V900/2025/1117/xiao.png"
    },
    {
      name: "吉利银河翼真L380",
      tag: "陆地空客旗舰MPV",
      category: "mpv",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/car/L380.png"
    },
    {
      name: "吉利银河A7",
      tag: "电混家轿新标杆",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/A7/2025/0630/xiao1.png"
    },
    {
      name: "吉利银河A7 EV",
      tag: "智能纯电家轿",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/A7EV/2026/CARTU.png"
    },
    {
      name: "吉利银河星耀8",
      tag: "中大型豪华电混轿车",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/P171/2026/da1.png"
    },
    {
      name: "吉利银河星耀7",
      tag: "越级智能电混家轿",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/P182/2026/0305/car.png"
    },
    {
      name: "吉利银河星耀6",
      tag: "高效节能电混家轿",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/P162/2025/0826/xiao.png"
    },
    {
      name: "吉利银河E8",
      tag: "纯电旗舰轿车",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/car/2E8.png"
    },
    {
      name: "吉利银河L6 EM-i",
      tag: "智能电混家轿",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/AYINHE/car/16.0520.png"
    },
    {
      name: "吉利熊猫mini",
      tag: "灵动萌趣微型纯电车",
      category: "sedan",
      img: "https://dm30webimages.geely.com/GeelyPromotion/ANEW2/pa2a/2026/0904/xiao.png"
    }
  ];

  const CITY_DEALERS = {
    "杭州市": ["吉利银河杭州滨江体验中心", "吉利银河杭州西湖用户中心", "吉利银河杭州萧山银河空间"],
    "上海市": ["吉利银河上海浦东体验中心", "吉利银河上海闵行用户中心", "吉利银河上海静安银河空间"],
    "北京市": ["吉利银河北京朝阳体验中心", "吉利银河北京海淀用户中心", "吉利银河北京大兴银河空间"],
    "深圳市": ["吉利银河深圳南山体验中心", "吉利银河深圳福田用户中心", "吉利银河深圳宝安银河空间"],
    "广州市": ["吉利银河广州天河体验中心", "吉利银河广州番禺用户中心"],
    "成都市": ["吉利银河成都高新体验中心", "吉利银河成都武侯用户中心"],
    "武汉市": ["吉利银河武汉光谷体验中心", "吉利银河武汉汉口用户中心"],
    "南京市": ["吉利银河南京建邺体验中心", "吉利银河南京江宁用户中心"],
    "苏州市": ["吉利银河苏州工业园区体验中心", "吉利银河苏州相城用户中心"],
    "重庆市": ["吉利银河重庆渝北体验中心", "吉利银河重庆九龙坡用户中心"]
  };

  /* ========================================================================
     2. DOM References
     ======================================================================== */
  const siteHeader = document.getElementById("siteHeader");
  const heroSection = document.getElementById("hero");
  const modelsNavTrigger = document.getElementById("modelsNavTrigger");
  const modelsToggleBtn = document.getElementById("modelsToggleBtn");
  const modelsMegaMenu = document.getElementById("modelsMegaMenu");
  const megaBackdrop = document.getElementById("megaBackdrop");
  const megaCloseBtn = document.getElementById("megaCloseBtn");
  const megaModelGrid = document.getElementById("megaModelGrid");
  const megaTabs = Array.from(document.querySelectorAll(".mega-tab"));

  const businessDropdown = document.getElementById("businessDropdown");
  const businessToggleBtn = document.getElementById("businessToggleBtn");

  const heroViewport = document.getElementById("heroViewport");
  const heroTrack = document.getElementById("heroTrack");
  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroPrevBtn = document.getElementById("heroPrevBtn");
  const heroNextBtn = document.getElementById("heroNextBtn");
  const heroDotsContainer = document.getElementById("heroDots");

  const testDriveSection = document.getElementById("newTestDrive");
  const testDriveForm = document.getElementById("testDriveForm");
  const testDriveSuccess = document.getElementById("testDriveSuccess");
  const successSummary = document.getElementById("successSummary");
  const resetTestDriveBtn = document.getElementById("resetTestDriveBtn");
  const tdModel = document.getElementById("tdModel");
  const tdCity = document.getElementById("tdCity");
  const tdDealer = document.getElementById("tdDealer");
  const tdName = document.getElementById("tdName");
  const tdPhone = document.getElementById("tdPhone");
  const tdCode = document.getElementById("tdCode");
  const tdPrivacy = document.getElementById("tdPrivacy");
  const sendCodeBtn = document.getElementById("sendCodeBtn");
  const formFeedback = document.getElementById("formFeedback");

  const cookieBanner = document.getElementById("cookieBanner");
  const cookieCloseBtn = document.getElementById("cookieCloseBtn");
  const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");

  /* ========================================================================
     3. Header Auto-Hide & Light Mode Switching
     ======================================================================== */
  let lastScrollY = window.scrollY;
  let megaOpen = false;
  let businessOpen = false;
  let scrollTicking = false;

  function updateHeaderTheme() {
    const heroBottom = heroSection ? heroSection.offsetHeight : 900;
    const isOverLowerSections = window.scrollY >= heroBottom - 56;
    siteHeader.classList.toggle("is-light", megaOpen || isOverLowerSections);
  }

  function handleScroll() {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;

    updateHeaderTheme();

    if (megaOpen || businessOpen || currentY < 80) {
      siteHeader.classList.remove("is-hidden");
    } else if (delta > 6) {
      siteHeader.classList.add("is-hidden");
    } else if (delta < -6) {
      siteHeader.classList.remove("is-hidden");
    }

    lastScrollY = currentY;
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(handleScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateHeaderTheme);

  /* ========================================================================
     4. 车型 Mega-Menu & 商务合作 Dropdown
     ======================================================================== */
  let megaCloseTimer = null;

  function renderMegaModels(category) {
    const filtered =
      category === "all"
        ? MODELS
        : MODELS.filter((item) => item.category === category);

    megaModelGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    filtered.forEach((model) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mega-card";
      card.dataset.model = model.name;

      const thumb = document.createElement("div");
      thumb.className = "mega-thumb";

      const img = document.createElement("img");
      img.src = model.img;
      img.alt = model.name;
      img.loading = "lazy";
      thumb.appendChild(img);

      const title = document.createElement("div");
      title.className = "mega-model-name";
      title.textContent = model.name;

      const tag = document.createElement("div");
      tag.className = "mega-model-tag";
      tag.textContent = model.tag;

      card.appendChild(thumb);
      card.appendChild(title);
      card.appendChild(tag);

      card.addEventListener("click", () => {
        closeMegaMenu();
        scrollToTestDriveWithModel(model.name);
      });

      fragment.appendChild(card);
    });

    megaModelGrid.appendChild(fragment);
  }

  function openMegaMenu() {
    window.clearTimeout(megaCloseTimer);
    if (megaOpen) return;
    megaOpen = true;
    siteHeader.classList.remove("is-hidden");
    modelsNavTrigger.classList.add("is-open");
    modelsToggleBtn.setAttribute("aria-expanded", "true");
    modelsMegaMenu.classList.add("is-open");
    modelsMegaMenu.setAttribute("aria-hidden", "false");
    megaBackdrop.classList.add("is-open");
    megaBackdrop.setAttribute("aria-hidden", "false");
    updateHeaderTheme();
  }

  function closeMegaMenu() {
    window.clearTimeout(megaCloseTimer);
    if (!megaOpen) return;
    megaOpen = false;
    modelsNavTrigger.classList.remove("is-open");
    modelsToggleBtn.setAttribute("aria-expanded", "false");
    modelsMegaMenu.classList.remove("is-open");
    modelsMegaMenu.setAttribute("aria-hidden", "true");
    megaBackdrop.classList.remove("is-open");
    megaBackdrop.setAttribute("aria-hidden", "true");
    updateHeaderTheme();
  }

  function scheduleCloseMega() {
    window.clearTimeout(megaCloseTimer);
    megaCloseTimer = window.setTimeout(closeMegaMenu, 180);
  }

  modelsNavTrigger.addEventListener("mouseenter", openMegaMenu);
  modelsNavTrigger.addEventListener("mouseleave", scheduleCloseMega);
  modelsMegaMenu.addEventListener("mouseenter", () => {
    window.clearTimeout(megaCloseTimer);
  });
  modelsMegaMenu.addEventListener("mouseleave", scheduleCloseMega);

  modelsToggleBtn.addEventListener("click", (event) => {
    event.preventDefault();
    if (megaOpen) {
      closeMegaMenu();
    } else {
      openMegaMenu();
    }
  });

  megaCloseBtn.addEventListener("click", closeMegaMenu);
  megaBackdrop.addEventListener("click", closeMegaMenu);

  megaTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      megaTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderMegaModels(tab.dataset.category || "all");
    });
  });

  businessToggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    businessOpen = !businessOpen;
    businessDropdown.classList.toggle("is-open", businessOpen);
    businessToggleBtn.setAttribute("aria-expanded", businessOpen ? "true" : "false");
  });

  businessDropdown.addEventListener("mouseenter", () => {
    businessOpen = true;
    businessDropdown.classList.add("is-open");
    businessToggleBtn.setAttribute("aria-expanded", "true");
  });

  businessDropdown.addEventListener("mouseleave", () => {
    businessOpen = false;
    businessDropdown.classList.remove("is-open");
    businessToggleBtn.setAttribute("aria-expanded", "false");
  });

  document.addEventListener("click", (event) => {
    if (businessOpen && !businessDropdown.contains(event.target)) {
      businessOpen = false;
      businessDropdown.classList.remove("is-open");
      businessToggleBtn.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (megaOpen) closeMegaMenu();
      if (businessOpen) {
        businessOpen = false;
        businessDropdown.classList.remove("is-open");
        businessToggleBtn.setAttribute("aria-expanded", "false");
      }
    }
  });

  /* ========================================================================
     5. Full-Screen 8-Slide Hero Carousel
     ======================================================================== */
  let currentSlide = 0;
  const totalSlides = heroSlides.length;
  let autoplayTimer = null;
  let pointerStartX = null;
  let pointerActive = false;

  const heroDots = [];
  heroSlides.forEach((slide, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = index === 0 ? "hero-dot is-active" : "hero-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
    dot.setAttribute("aria-label", `切换到第${index + 1}张：${slide.dataset.model || ""}`);
    dot.addEventListener("click", () => {
      goToSlide(index);
      restartAutoplay();
    });
    heroDotsContainer.appendChild(dot);
    heroDots.push(dot);
  });

  function goToSlide(index) {
    const target = ((index % totalSlides) + totalSlides) % totalSlides;
    currentSlide = target;
    heroTrack.style.transform = `translate3d(-${target * 100}%, 0, 0)`;

    heroSlides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === target);
    });

    heroDots.forEach((dot, idx) => {
      const active = idx === target;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = window.setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 6000);
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function restartAutoplay() {
    startAutoplay();
  }

  heroPrevBtn.addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    restartAutoplay();
  });

  heroNextBtn.addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    restartAutoplay();
  });

  heroSection.addEventListener("mouseenter", stopAutoplay);
  heroSection.addEventListener("mouseleave", startAutoplay);

  heroViewport.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a, button")) return;
    pointerActive = true;
    pointerStartX = event.clientX;
    stopAutoplay();
  });

  window.addEventListener("pointerup", (event) => {
    if (!pointerActive || pointerStartX === null) return;
    const diff = event.clientX - pointerStartX;
    pointerActive = false;
    pointerStartX = null;

    if (Math.abs(diff) > 60) {
      goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
    }
    startAutoplay();
  });

  document.addEventListener("keydown", (event) => {
    if (document.activeElement && ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      return;
    }
    if (window.scrollY > heroSection.offsetHeight * 0.7) return;
    if (event.key === "ArrowLeft") {
      goToSlide(currentSlide - 1);
      restartAutoplay();
    } else if (event.key === "ArrowRight") {
      goToSlide(currentSlide + 1);
      restartAutoplay();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  /* ========================================================================
     6. Model Selection Jump (Hero CTAs, Showcase Cards, Mega-Menu)
     ======================================================================== */
  function scrollToTestDriveWithModel(modelName) {
    if (modelName && tdModel) {
      const exists = Array.from(tdModel.options).some((opt) => opt.value === modelName);
      if (exists) {
        tdModel.value = modelName;
      }
    }
    if (testDriveSuccess && !testDriveSuccess.hidden) {
      testDriveSuccess.hidden = true;
      testDriveForm.hidden = false;
    }
    if (testDriveSection) {
      testDriveSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.querySelectorAll(".js-select-model").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToTestDriveWithModel(el.dataset.model);
    });

    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          scrollToTestDriveWithModel(el.dataset.model);
        }
      });
    }
  });

  /* ========================================================================
     7. Client-Side 预约试驾 Form Logic (Zero External Transmission)
     ======================================================================== */
  let generatedCode = "";
  let countdownTimer = null;
  let countdownRemaining = 0;

  function populateFormSelects() {
    MODELS.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.name;
      option.textContent = model.name;
      tdModel.appendChild(option);
    });

    Object.keys(CITY_DEALERS).forEach((city) => {
      const option = document.createElement("option");
      option.value = city;
      option.textContent = city;
      tdCity.appendChild(option);
    });

    updateDealersForCity(tdCity.value);
  }

  function updateDealersForCity(city) {
    const dealers = CITY_DEALERS[city] || [];
    tdDealer.innerHTML = "";
    dealers.forEach((dealer) => {
      const option = document.createElement("option");
      option.value = dealer;
      option.textContent = dealer;
      tdDealer.appendChild(option);
    });
  }

  function setFeedback(message, isInfo) {
    formFeedback.textContent = message;
    formFeedback.classList.toggle("is-info", Boolean(isInfo));
  }

  function clearInvalidStates() {
    [tdName, tdPhone, tdCode].forEach((input) => input.classList.remove("is-invalid"));
  }

  tdCity.addEventListener("change", () => {
    updateDealersForCity(tdCity.value);
  });

  [tdName, tdPhone, tdCode].forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("is-invalid");
      if (input === tdPhone || input === tdCode) {
        input.value = input.value.replace(/\D/g, "");
      }
    });
  });

  sendCodeBtn.addEventListener("click", () => {
    clearInvalidStates();
    const phone = tdPhone.value.trim();
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      tdPhone.classList.add("is-invalid");
      tdPhone.focus();
      setFeedback("请输入正确的11位手机号码", false);
      return;
    }

    generatedCode = String(Math.floor(100000 + Math.random() * 900000));
    setFeedback(`演示验证码：${generatedCode}（本地演示，未发送短信）`, true);

    countdownRemaining = 60;
    sendCodeBtn.disabled = true;
    sendCodeBtn.textContent = `${countdownRemaining}s后重新获取`;

    window.clearInterval(countdownTimer);
    countdownTimer = window.setInterval(() => {
      countdownRemaining -= 1;
      if (countdownRemaining <= 0) {
        window.clearInterval(countdownTimer);
        countdownTimer = null;
        sendCodeBtn.disabled = false;
        sendCodeBtn.textContent = "获取验证码";
      } else {
        sendCodeBtn.textContent = `${countdownRemaining}s后重新获取`;
      }
    }, 1000);
  });

  testDriveForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearInvalidStates();

    const name = tdName.value.trim();
    const phone = tdPhone.value.trim();
    const code = tdCode.value.trim();

    if (name.length < 1) {
      tdName.classList.add("is-invalid");
      tdName.focus();
      setFeedback("请输入您的姓名", false);
      return;
    }

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      tdPhone.classList.add("is-invalid");
      tdPhone.focus();
      setFeedback("请输入正确的11位手机号码", false);
      return;
    }

    if (!/^\d{4,6}$/.test(code)) {
      tdCode.classList.add("is-invalid");
      tdCode.focus();
      setFeedback("请先获取并输入短信验证码", false);
      return;
    }

    if (generatedCode && code !== generatedCode) {
      tdCode.classList.add("is-invalid");
      tdCode.focus();
      setFeedback(`验证码不匹配，请输入演示验证码 ${generatedCode}`, false);
      return;
    }

    if (!tdPrivacy.checked) {
      setFeedback("请先阅读并勾选同意《隐私政策》", false);
      return;
    }

    setFeedback("", false);
    const maskedPhone = `${phone.slice(0, 3)}****${phone.slice(7)}`;
    const bookingNo = `GY${Date.now().toString().slice(-8)}`;

    const rows = [
      ["预约单号", bookingNo],
      ["意向车型", tdModel.value],
      ["体验门店", `${tdCity.value} · ${tdDealer.value}`],
      ["预约人", `${name}（${maskedPhone}）`]
    ];

    successSummary.innerHTML = "";
    rows.forEach(([label, val]) => {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = val;
      successSummary.appendChild(dt);
      successSummary.appendChild(dd);
    });

    testDriveForm.hidden = true;
    testDriveSuccess.hidden = false;
  });

  resetTestDriveBtn.addEventListener("click", () => {
    testDriveForm.reset();
    updateDealersForCity(tdCity.value);
    generatedCode = "";
    setFeedback("", false);
    clearInvalidStates();
    if (countdownTimer !== null) {
      window.clearInterval(countdownTimer);
      countdownTimer = null;
    }
    sendCodeBtn.disabled = false;
    sendCodeBtn.textContent = "获取验证码";
    testDriveSuccess.hidden = true;
    testDriveForm.hidden = false;
  });

  /* ========================================================================
     8. Cookie Banner Dismissal
     ======================================================================== */
  function dismissCookieBanner() {
    cookieBanner.classList.add("is-dismissed");
    try {
      window.sessionStorage.setItem("galaxy_cookie_dismissed", "1");
    } catch (_err) {
      // Ignore storage access errors in restricted modes
    }
    window.setTimeout(() => {
      cookieBanner.hidden = true;
    }, 320);
  }

  try {
    if (window.sessionStorage.getItem("galaxy_cookie_dismissed") === "1") {
      cookieBanner.hidden = true;
    }
  } catch (_err) {
    // Ignore storage access errors
  }

  cookieCloseBtn.addEventListener("click", dismissCookieBanner);
  cookieAcceptBtn.addEventListener("click", dismissCookieBanner);

  /* ========================================================================
     9. Scroll-Reveal Animations
     ======================================================================== */
  function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll(".reveal-up, .reveal-left"));
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     10. Bootstrap
     ======================================================================== */
  renderMegaModels("all");
  populateFormSelects();
  updateHeaderTheme();
  startAutoplay();
  initScrollReveal();
})();
