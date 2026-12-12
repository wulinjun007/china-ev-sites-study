/* Changan homepage replica — hero carousel, header state, panel navigation */
(function () {
  "use strict";

  /* ---------- hero carousel ---------- */
  const hero = document.getElementById("hero");
  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  const progress = document.getElementById("heroProgress");
  const AUTOPLAY_MS = 5000;
  let index = 1; // the live site opens on the second slide
  let timer = null;

  slides.forEach((_, i) => {
    const seg = document.createElement("button");
    seg.type = "button";
    seg.className = "hero-segment";
    seg.setAttribute("role", "tab");
    seg.setAttribute("aria-label", "第 " + (i + 1) + " 张");
    seg.addEventListener("click", () => goTo(i));
    progress.appendChild(seg);
  });
  const segments = Array.from(progress.children);

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
    segments.forEach((s, k) => s.classList.toggle("is-active", k === index));
    restart();
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), AUTOPLAY_MS);
  }
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", restart);
  slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
  segments.forEach((s, k) => s.classList.toggle("is-active", k === index));
  restart();

  /* ---------- header: transparent over the hero, solid afterwards ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.6);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- chevron: scroll to the next panel ---------- */
  document.getElementById("nextPanel").addEventListener("click", () => {
    const next = hero.nextElementSibling;
    if (next) next.scrollIntoView({ behavior: "smooth" });
  });
})();
