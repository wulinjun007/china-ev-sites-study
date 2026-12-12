/* Tesla China homepage replica — carousels, mega menus, small UI glue */
(function () {
  "use strict";

  /* ---------- hero carousel ---------- */
  const hero = document.getElementById("hero");
  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  const dotsWrap = hero.querySelector(".hero-dots");
  const AUTOPLAY_MS = 6000;
  let index = 0;
  let timer = null;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hero-dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", "第 " + (i + 1) + " 屏");
    dot.addEventListener("click", () => goTo(i, true));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function syncVideo(slide, active) {
    const video = slide.querySelector("video");
    if (!video) return;
    if (active) {
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      video.pause();
    }
  }

  function goTo(next, user) {
    index = (next + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle("is-active", active);
      dots[i].classList.toggle("is-active", active);
      syncVideo(s, active);
    });
    if (user) restart();
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), AUTOPLAY_MS);
  }

  hero.querySelector(".hero-arrow--prev").addEventListener("click", () => goTo(index - 1, true));
  hero.querySelector(".hero-arrow--next").addEventListener("click", () => goTo(index + 1, true));
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", restart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(index - 1, true);
    if (e.key === "ArrowRight") goTo(index + 1, true);
  });
  syncVideo(slides[0], true);
  restart();

  /* ---------- card carousels (scroll snap + arrows) ---------- */
  document.querySelectorAll(".card-carousel").forEach((track) => {
    const section = track.parentElement;
    const prev = document.createElement("button");
    const next = document.createElement("button");
    prev.type = "button";
    next.type = "button";
    prev.className = "hero-arrow card-arrow card-arrow--prev";
    next.className = "hero-arrow card-arrow card-arrow--next";
    prev.setAttribute("aria-label", "上一张");
    next.setAttribute("aria-label", "下一张");
    prev.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    next.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    section.appendChild(prev);
    section.appendChild(next);

    const step = () => {
      const card = track.querySelector(".promo-card");
      return card ? card.getBoundingClientRect().width + 24 : track.clientWidth;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  });

  /* ---------- mega menus ---------- */
  const header = document.getElementById("siteHeader");
  const overlay = document.getElementById("pageOverlay");
  const triggers = Array.from(document.querySelectorAll(".has-menu"));
  let closeTimer = null;

  function openMenu(item) {
    clearTimeout(closeTimer);
    triggers.forEach((t) => {
      const panel = document.getElementById("mega-" + t.dataset.menu);
      const on = t === item;
      t.querySelector(".nav-link").setAttribute("aria-expanded", String(on));
      panel.classList.toggle("is-open", on);
    });
    overlay.classList.add("is-open");
  }

  function closeMenus() {
    triggers.forEach((t) => {
      t.querySelector(".nav-link").setAttribute("aria-expanded", "false");
      document.getElementById("mega-" + t.dataset.menu).classList.remove("is-open");
    });
    overlay.classList.remove("is-open");
  }

  triggers.forEach((item) => {
    item.addEventListener("mouseenter", () => openMenu(item));
    item.addEventListener("mouseleave", () => {
      closeTimer = setTimeout(closeMenus, 180);
    });
    item.querySelector(".nav-link").addEventListener("click", () => {
      const isOpen = item.querySelector(".nav-link").getAttribute("aria-expanded") === "true";
      if (isOpen) closeMenus();
      else openMenu(item);
    });
  });
  header.querySelectorAll(".mega").forEach((panel) => {
    panel.addEventListener("mouseenter", () => clearTimeout(closeTimer));
    panel.addEventListener("mouseleave", () => {
      closeTimer = setTimeout(closeMenus, 180);
    });
  });
  overlay.addEventListener("click", closeMenus);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenus();
  });
})();
