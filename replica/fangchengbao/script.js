/* Fangchengbao homepage replica — hero carousel, model switcher, feedback for CTA buttons */
(function () {
  "use strict";

  /* ---------- hero carousel (9 slides) ---------- */
  const hero = document.getElementById("hero");
  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  const track = document.getElementById("heroTrack");
  const counter = document.getElementById("heroCounter");
  const AUTOPLAY_MS = 5000;
  let index = 0;
  let timer = null;

  slides.forEach((_, i) => {
    const seg = document.createElement("button");
    seg.type = "button";
    seg.className = "hero-segment" + (i === 0 ? " is-active" : "");
    seg.setAttribute("aria-label", "第 " + (i + 1) + " 张");
    seg.addEventListener("click", () => goTo(i));
    track.appendChild(seg);
  });
  const segments = Array.from(track.children);

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
    segments.forEach((s, k) => s.classList.toggle("is-active", k === index));
    counter.textContent = index + 1 + " / " + slides.length;
    restart();
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), AUTOPLAY_MS);
  }
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", restart);
  restart();

  /* ---------- header state ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.7);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 全系车型 switcher ---------- */
  const M = "https://www.fangchengbao.com/material/";
  const MODELS = [
    {
      name: "方程豹S",
      logo: M + "__CN/fangchengbao/product-detail/fangchengs/S-hei.svg",
      car: M + "__CN/fangchengbao/product-detail/allmodel-0916/2018X994-s.png",
      tag: "全场景个性运动轿车",
      specs: { length: "5060", width: "1967", height: "1483", heightLow: "1458" },
    },
    {
      name: "方程豹S GT",
      logo: M + "__CN/fangchengbao/product-detail/fangchengsgt/SGT-hei.svg",
      car: M + "__CN/fangchengbao/product-detail/allmodel-0916/2018X994-sgt.png",
    },
    {
      name: "钛9",
      logo: M + "__CN/fangchengbao/product-detail/tai9/shangshi/tai9-hei.svg",
      car: M + "__CN/fangchengbao/product-detail/tai9/shangshi/allmodel-pc.png",
    },
    {
      name: "钛7EV闪充版",
      logo: M + "fangchengbao/product-detail/tai7evsc/%E9%92%9B7EV%E9%97%AA%E5%85%85%E7%89%88hei.svg",
      car: M + "fangchengbao/product-detail/tai7evsc/png/xin/allmodel-pc.png",
    },
    {
      name: "钛7",
      logo: M + "fangchengbao-cn1/home/allmodel/pc/tai7-0916xin.svg",
      car: M + "fangchengbao/product-detail/tai7chexiangye/1kv/shouye/che-pc.png",
    },
    {
      name: "钛3",
      logo: M + "__CN/fangchengbao-cn1/home/allmodel/tai3sc-260724/%E9%92%9B3-%E9%97%AA%E5%85%85.svg",
      car: M + "fangchengbao/product-detail/tai3-0313/tai3-allmodel-pc.png",
    },
    {
      name: "SHARK",
      logo: M + "__CN/fangchengbao/product-detail/shayu/shark-hei.svg",
      car: M + "__CN/fangchengbao/product-detail/shayu/png/2018x994.png",
    },
  ];

  const tabsWrap = document.getElementById("modelTabs");
  const stage = document.getElementById("modelImage");
  const tag = document.getElementById("modelTag");
  const specEls = {
    length: document.querySelector('[data-spec="length"]'),
    width: document.querySelector('[data-spec="width"]'),
    height: document.querySelector('[data-spec="height"]'),
    heightLow: document.querySelector('[data-spec="heightLow"]'),
  };

  const tabs = MODELS.map((model, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "model-tab" + (i === 0 ? " is-active" : "");
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(i === 0));
    btn.title = model.name;
    btn.innerHTML = '<img src="' + model.logo + '" alt="' + model.name + '">';
    btn.addEventListener("click", () => select(i));
    tabsWrap.appendChild(btn);
    // warm the cache for the car render
    const warm = new Image();
    warm.src = model.car;
    return btn;
  });

  function select(i) {
    const model = MODELS[i];
    tabs.forEach((t, k) => {
      t.classList.toggle("is-active", k === i);
      t.setAttribute("aria-selected", String(k === i));
    });
    stage.classList.add("is-switching");
    setTimeout(() => {
      stage.src = model.car;
      stage.alt = model.name;
      stage.onload = () => stage.classList.remove("is-switching");
    }, 200);
    tag.textContent = model.tag || "";
    Object.keys(specEls).forEach((key) => {
      // only the figures published for the captured model are known; show a dash otherwise
      specEls[key].textContent = (model.specs && model.specs[key]) || "—";
    });
  }

  /* ---------- CTA buttons that lead to purchase / test-drive flows on the real site ---------- */
  let toast = null;
  let toastTimer = null;
  document.querySelectorAll(".js-order").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
      }
      toast.textContent = "演示页面：\"" + btn.textContent.trim() + "\" 在官网上打开购车/试驾流程";
      toast.classList.add("is-show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-show"), 1800);
    })
  );
})();
