/* Avatr homepage replica — carousels, color configurator, mega menus, form */
(function () {
  "use strict";

  const BASE = "https://static.avatr.com/pc-website/images/";

  /* ---------- header scroll & mega menus ---------- */
  const header = document.getElementById("siteHeader");
  const triggers = Array.from(document.querySelectorAll(".nav-trigger"));
  const panels = {
    models: document.getElementById("mega-models"),
    tech: document.getElementById("mega-tech"),
    beyond: document.getElementById("mega-beyond"),
  };

  function closeMega() {
    Object.values(panels).forEach((p) => { p.hidden = true; });
    triggers.forEach((t) => {
      t.classList.remove("is-open");
      t.setAttribute("aria-expanded", "false");
    });
    header.classList.remove("is-mega-open");
  }

  triggers.forEach((btn) => {
    const key = btn.dataset.mega;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = !panels[key].hidden;
      closeMega();
      if (!wasOpen) {
        panels[key].hidden = false;
        btn.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        header.classList.add("is-mega-open");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) closeMega();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMega();
  });

  /* hover swap inside models mega menu */
  document.querySelectorAll(".mega-car-media").forEach((el) => {
    const rest = el.style.backgroundImage;
    const active = 'url("' + el.dataset.hover + '")';
    el.parentElement.addEventListener("mouseenter", () => { el.style.backgroundImage = active; });
    el.parentElement.addEventListener("mouseleave", () => { el.style.backgroundImage = rest; });
  });

  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.65);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- hero carousel ---------- */
  const hero = document.getElementById("hero");
  const heroSlides = Array.from(document.querySelectorAll("#heroSlides .hero-slide"));
  const heroInd = document.getElementById("heroIndicators");
  let heroIdx = 0;
  let heroTimer = null;

  heroSlides.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "hero-bar" + (i === 0 ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "第 " + (i + 1) + " 张");
    b.addEventListener("click", () => goHero(i));
    heroInd.appendChild(b);
  });
  const heroBars = Array.from(heroInd.children);

  function goHero(i) {
    heroIdx = (i + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((s, k) => s.classList.toggle("is-active", k === heroIdx));
    heroBars.forEach((b, k) => b.classList.toggle("is-active", k === heroIdx));
    restartHero();
  }
  function restartHero() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => goHero(heroIdx + 1), 5000);
  }
  hero.addEventListener("mouseenter", () => clearInterval(heroTimer));
  hero.addEventListener("mouseleave", restartHero);
  restartHero();

  /* ---------- explore models + color swatches ---------- */
  const MODELS = [
    {
      name: "阿维塔 06",
      cta: "了解阿维塔 06",
      colors: [
        { name: "曜黑", hex: "#1b1d21", img: BASE + "home3.0/e06-color/v2/car-color_01.jpg" },
        { name: "皓白", hex: "#f1f2f4", img: BASE + "home3.0/e06-color/v2/car-color_02.jpg" },
        { name: "烟紫", hex: "#6f6277", img: BASE + "home3.0/e06-color/v2/car-color_03.jpg" },
        { name: "云紫", hex: "#9b8fa6", img: BASE + "home3.0/e06-color/v2/car-color_04.jpg" },
        { name: "丹红", hex: "#9f362d", img: BASE + "home3.0/e06-color/v2/car-color_05.jpg" },
        { name: "砾黑灰", hex: "#50555c", img: BASE + "home3.0/e06-color/v2/car-color_06.jpg" },
      ],
    },
    {
      name: "阿维塔 06T",
      cta: "了解阿维塔 06T",
      colors: [
        { name: "曜黑", hex: "#181a1e", img: BASE + "home3.0/e06T-color/v1/Glossy-Black.jpg" },
        { name: "岩灰", hex: "#62676e", img: BASE + "home3.0/e06T-color/v1/Glossy-Grey.jpg" },
        { name: "皓白", hex: "#f2f3f5", img: BASE + "home3.0/e06T-color/v1/Glossy-White.jpg" },
        { name: "烟紫", hex: "#685c75", img: BASE + "home3.0/e06T-color/v1/Misty-Purple.jpg" },
        { name: "天光绸", hex: "#c7ced4", img: BASE + "home3.0/e06T-color/v1/Skylight-Silk.jpg" },
      ],
    },
    {
      name: "阿维塔 07",
      cta: "了解阿维塔 07",
      colors: [
        { name: "岩灰", hex: "#5c6268", img: BASE + "car07/v1/pc/Gray.jpg" },
        { name: "皓白", hex: "#f0f2f4", img: BASE + "car07/v1/pc/White.jpg" },
        { name: "曜黑", hex: "#1a1c20", img: BASE + "car07/v1/pc/Black.jpg" },
        { name: "苍绿蓝", hex: "#3e5568", img: BASE + "car07/v1/pc/Blue.jpg" },
        { name: "星紫", hex: "#695b76", img: BASE + "car07/v1/pc/Purple.jpg" },
      ],
    },
    {
      name: "阿维塔 07L",
      cta: "了解阿维塔 07L",
      colors: [
        { name: "弦月银", hex: "#c8cdd2", img: BASE + "home3.0/e07L-color/v2/Silver.jpg" },
        { name: "岩灰", hex: "#61666d", img: BASE + "home3.0/e07L-color/v2/Grey.jpg" },
        { name: "皓白", hex: "#f2f3f5", img: BASE + "home3.0/e07L-color/v2/White.jpg" },
        { name: "曜黑", hex: "#191b1f", img: BASE + "home3.0/e07L-color/v2/Black.jpg" },
        { name: "星紫", hex: "#6b5f7a", img: BASE + "home3.0/e07L-color/v2/Purple.jpg" },
      ],
    },
    {
      name: "阿维塔 11",
      cta: "了解阿维塔 11",
      colors: [
        { name: "晖金", hex: "#a99278", img: BASE + "home3.0/e11-color/car11_01.jpg" },
        { name: "皓白", hex: "#f0f1f3", img: BASE + "home3.0/e11-color/car11_03.jpg" },
        { name: "雾绿", hex: "#586b66", img: BASE + "home3.0/e11-color/car11_04.jpg" },
        { name: "素白灰", hex: "#b8bec4", img: BASE + "home3.0/e11-color/car11_05.jpg" },
        { name: "曜灰", hex: "#4a4f55", img: BASE + "home3.0/e11-color/car11_07.jpg" },
        { name: "曜黑", hex: "#181a1f", img: BASE + "home3.0/e11-color/car11_08.jpg" },
      ],
    },
    {
      name: "阿维塔 12",
      cta: "了解阿维塔 12",
      colors: [
        { name: "皓白", hex: "#f3f4f6", img: BASE + "home3.0/e12-color/v5/color-white.jpg" },
        { name: "曜灰", hex: "#595e65", img: BASE + "home3.0/e12-color/v5/color-grey.jpg" },
        { name: "曜黑", hex: "#181a1e", img: BASE + "home3.0/e12-color/v5/color-black.jpg" },
        { name: "星紫", hex: "#6c5f7b", img: BASE + "home3.0/e12-color/v5/color-purple.jpg" },
        { name: "云银灰", hex: "#aeb4bb", img: BASE + "home3.0/e12-color/v5/color-light-grey.jpg" },
        { name: "双拼灰黑", hex: "#353940", img: BASE + "home3.0/e12-color/v5/color-grey-black.jpg" },
      ],
    },
    {
      name: "阿维塔 011",
      cta: "了解阿维塔 011",
      colors: [{ name: "光影黑", hex: "#15171b", img: BASE + "e11ica1.0/car011_01.jpg" }],
    },
    {
      name: "阿维塔 012",
      cta: "了解阿维塔 012",
      colors: [{ name: "液态银", hex: "#b8bec6", img: BASE + "home3.0/pc/car012_01.jpg" }],
    },
  ];

  const tabsWrap = document.getElementById("modelTabs");
  const stageImg = document.getElementById("modelStageImg");
  const swatchWrap = document.getElementById("colorSwatches");
  const colorLabel = document.getElementById("colorLabel");
  const detailBtn = document.getElementById("modelDetailBtn");
  let activeModel = 0;

  const tabEls = MODELS.map((m, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "model-tab" + (i === 0 ? " is-active" : "");
    btn.setAttribute("role", "tab");
    btn.textContent = m.name;
    btn.addEventListener("click", () => selectModel(i));
    li.appendChild(btn);
    tabsWrap.appendChild(li);
    return btn;
  });

  function showColor(model, colorIdx) {
    const c = model.colors[colorIdx] || model.colors[0];
    stageImg.classList.add("is-fading");
    setTimeout(() => {
      stageImg.src = c.img;
      stageImg.alt = model.name + " " + c.name;
      stageImg.onload = () => stageImg.classList.remove("is-fading");
    }, 120);
    colorLabel.textContent = c.name;
    Array.from(swatchWrap.children).forEach((b, k) => b.classList.toggle("is-active", k === colorIdx));
  }

  function selectModel(i) {
    activeModel = i;
    const m = MODELS[i];
    tabEls.forEach((b, k) => b.classList.toggle("is-active", k === i));
    detailBtn.textContent = m.cta;
    swatchWrap.innerHTML = "";
    m.colors.forEach((c, ci) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn" + (ci === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", c.name);
      btn.innerHTML = '<span style="background:' + c.hex + '"></span>';
      btn.addEventListener("click", () => showColor(m, ci));
      swatchWrap.appendChild(btn);
    });
    showColor(m, 0);
  }
  selectModel(0);

  document.querySelectorAll("[data-pick-model]").forEach((link) => {
    link.addEventListener("click", () => {
      const idx = Number(link.dataset.pickModel);
      if (!Number.isNaN(idx)) selectModel(idx);
      closeMega();
    });
  });

  /* ---------- CHN slider ---------- */
  const chnSlides = Array.from(document.querySelectorAll("#chnSlides .chn-slide"));
  const chnDotsWrap = document.getElementById("chnDots");
  let chnIdx = 0;

  chnSlides.forEach((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "chn-dot" + (i === 0 ? " is-active" : "");
    d.setAttribute("aria-label", "技术展示 " + (i + 1));
    d.addEventListener("click", () => goChn(i));
    chnDotsWrap.appendChild(d);
  });
  const chnDots = Array.from(chnDotsWrap.children);

  function goChn(i) {
    chnIdx = (i + chnSlides.length) % chnSlides.length;
    chnSlides.forEach((s, k) => s.classList.toggle("is-active", k === chnIdx));
    chnDots.forEach((d, k) => d.classList.toggle("is-active", k === chnIdx));
  }
  document.getElementById("chnPrev").addEventListener("click", () => goChn(chnIdx - 1));
  document.getElementById("chnNext").addEventListener("click", () => goChn(chnIdx + 1));

  /* ---------- drive gallery ---------- */
  const driveImgs = Array.from(document.querySelectorAll("#driveGallery .drive-img"));
  const driveDotsWrap = document.getElementById("driveDots");
  let driveIdx = 0;

  driveImgs.forEach((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "drive-dot" + (i === 0 ? " is-active" : "");
    d.setAttribute("aria-label", "试驾展示 " + (i + 1));
    d.addEventListener("click", () => goDrive(i));
    driveDotsWrap.appendChild(d);
  });
  const driveDots = Array.from(driveDotsWrap.children);

  function goDrive(i) {
    driveIdx = (i + driveImgs.length) % driveImgs.length;
    driveImgs.forEach((img, k) => img.classList.toggle("is-active", k === driveIdx));
    driveDots.forEach((d, k) => d.classList.toggle("is-active", k === driveIdx));
  }
  setInterval(() => goDrive(driveIdx + 1), 4500);

  /* ---------- test-drive form (client-side demo) ---------- */
  const cityInput = document.getElementById("driveCity");
  const phoneInput = document.getElementById("drivePhone");
  const codeInput = document.getElementById("driveCode");
  const agreeInput = document.getElementById("driveAgree");
  const codeBtn = document.getElementById("codeBtn");
  const formMsg = document.getElementById("formMsg");

  document.getElementById("locateBtn").addEventListener("click", () => {
    cityInput.value = "重庆市 · 渝北区阿维塔体验中心";
    showToast("已填充示例试驾门店位置");
  });

  codeBtn.addEventListener("click", () => {
    if (!/^1\d{10}$/.test(phoneInput.value.trim())) {
      formMsg.className = "form-msg is-err";
      formMsg.textContent = "请输入有效的 11 位手机号码";
      return;
    }
    let left = 60;
    codeBtn.disabled = true;
    codeBtn.textContent = left + "s";
    formMsg.className = "form-msg";
    formMsg.textContent = "演示模式：验证码已发送（可输入任意 6 位数字）";
    const t = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(t);
        codeBtn.disabled = false;
        codeBtn.textContent = "获取验证码";
      } else {
        codeBtn.textContent = left + "s";
      }
    }, 1000);
  });

  document.getElementById("driveForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cityInput.value.trim()) {
      formMsg.className = "form-msg is-err";
      formMsg.textContent = "请选择试驾地点";
      return;
    }
    if (!/^1\d{10}$/.test(phoneInput.value.trim())) {
      formMsg.className = "form-msg is-err";
      formMsg.textContent = "请输入有效的手机号码";
      return;
    }
    if (!agreeInput.checked) {
      formMsg.className = "form-msg is-err";
      formMsg.textContent = "请先勾选同意隐私政策";
      return;
    }
    formMsg.className = "form-msg";
    formMsg.textContent = "演示提交成功：已登记 " + document.getElementById("driveModel").value + " 试驾意向（未发送至外部服务器）";
  });

  /* ---------- toast ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2000);
  }

  document.querySelectorAll(".js-demo-link, .js-model-cta").forEach((b) => {
    b.addEventListener("click", () => {
      showToast("演示页面：“" + b.textContent.trim() + "” 对应阿维塔官网详情页");
    });
  });
  document.querySelector(".js-lang").addEventListener("click", () => {
    showToast("当前语言：中文");
  });
})();
