/* IM Motors LS9 detail page replica — swipers, nav dropdowns, floating tools */
(function () {
  "use strict";

  /* ---------- nav dropdowns (hover on desktop, tap to toggle) ---------- */
  const moreItems = Array.from(document.querySelectorAll(".nav-item--more"));
  moreItems.forEach((item) => {
    const btn = item.querySelector(".nav-link");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      moreItems.forEach((o) => {
        if (o !== item) {
          o.classList.remove("is-open");
          o.querySelector(".nav-link").setAttribute("aria-expanded", "false");
        }
      });
    });
  });
  document.addEventListener("click", () => {
    moreItems.forEach((item) => {
      item.classList.remove("is-open");
      item.querySelector(".nav-link").setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      moreItems.forEach((item) => item.classList.remove("is-open"));
    }
  });

  /* ---------- swipers: one visible slide, dots + autoplay when there is more than one ---------- */
  document.querySelectorAll(".swiper").forEach((root) => {
    const slides = Array.from(root.querySelectorAll(".swiper-slide"));
    if (slides.length < 2) return;
    const autoplay = Number(root.dataset.autoplay) || 5000;
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "swiper-dots";
    let index = 0;
    let timer = null;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "swiper-dot" + (i === 0 ? " is-active" : "");
      dot.setAttribute("aria-label", "第 " + (i + 1) + " 张");
      dot.addEventListener("click", () => go(i));
      dotsWrap.appendChild(dot);
    });
    root.appendChild(dotsWrap);
    const dots = Array.from(dotsWrap.children);

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === index));
      restart();
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => go(index + 1), autoplay);
    }
    root.addEventListener("mouseenter", () => clearInterval(timer));
    root.addEventListener("mouseleave", restart);
    slides[0].classList.add("is-active");
    restart();
  });

  /* ---------- floating toolbar: back-to-top appears once the page is scrolled ---------- */
  const tools = document.querySelector(".side-tools");
  const onScroll = () => tools.classList.toggle("is-scrolled", window.scrollY > 600);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.getElementById("backTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- buttons that open flows which need an account on the real site ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2000);
  }
  document.querySelector(".js-login").addEventListener("click", () => {
    showToast("演示页面：登录 / 注册请前往智己汽车官网或 App");
  });
  document.querySelectorAll(".js-lang").forEach((b) =>
    b.addEventListener("click", () => showToast("当前语言：中文"))
  );
  document.querySelectorAll(".js-agree").forEach((b) =>
    b.addEventListener("click", () => showToast("演示页面：“" + b.dataset.name + "” 对应官网协议页面"))
  );
  document.querySelectorAll(".tool-item").forEach((b) => {
    if (!b.classList.contains("tool-item") || b.closest(".tool-row--top") || b.tagName === "A") return;
    b.addEventListener("click", () => showToast("演示页面：“" + b.textContent.trim() + "”"));
  });
})();
