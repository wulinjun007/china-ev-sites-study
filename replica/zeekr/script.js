/* ZEEKR homepage replica — header state, model tabs, service slider, demo form, cookie bar */
(function () {
  "use strict";

  /* ---------- header: transparent over hero, solid afterwards ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 760);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 全系车型 tabs ---------- */
  const tabs = Array.from(document.querySelectorAll(".model-tabs .tab"));
  const stage = document.getElementById("modelImage");
  const preloaded = new Set([stage.src]);
  tabs.forEach((tab) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = tab.dataset.img;
    preloaded.add(tab.dataset.img);
    document.head.appendChild(link);
    tab.addEventListener("click", () => {
      if (tab.classList.contains("is-active")) return;
      tabs.forEach((t) => {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      stage.classList.add("is-switching");
      setTimeout(() => {
        stage.src = tab.dataset.img;
        stage.alt = "极氪" + tab.textContent.trim();
        stage.onload = () => stage.classList.remove("is-switching");
      }, 180);
    });
  });

  /* ---------- 一站式服务 slider ---------- */
  const serviceImgs = Array.from(document.querySelectorAll(".service-img"));
  const serviceTabs = Array.from(document.querySelectorAll(".service-tab"));
  let serviceIndex = 0;
  let serviceTimer = null;

  function showService(i) {
    serviceIndex = i % serviceImgs.length;
    serviceImgs.forEach((img, k) => img.classList.toggle("is-active", k === serviceIndex));
    serviceTabs.forEach((t, k) => t.classList.toggle("is-active", k === serviceIndex));
  }
  function restartService() {
    clearInterval(serviceTimer);
    serviceTimer = setInterval(() => showService(serviceIndex + 1), 5000);
  }
  serviceTabs.forEach((t) =>
    t.addEventListener("click", () => {
      showService(Number(t.dataset.index));
      restartService();
    })
  );
  restartService();

  /* ---------- 预约试驾 demo form (client-side only, nothing is sent) ---------- */
  const form = document.getElementById("driveForm");
  const phone = document.getElementById("drivePhone");
  const code = document.getElementById("driveCode");
  const city = document.getElementById("driveCity");
  const agree = document.getElementById("driveAgree");
  const submit = document.getElementById("driveSubmit");
  const tip = document.getElementById("driveTip");
  const codeBtn = document.getElementById("codeBtn");

  function validate() {
    const ok = /^1\d{10}$/.test(phone.value.trim()) && code.value.trim().length >= 4 && city.value && agree.checked;
    submit.disabled = !ok;
    return ok;
  }
  [phone, code, city, agree].forEach((el) => el.addEventListener("input", validate));
  [phone, code, city, agree].forEach((el) => el.addEventListener("change", validate));

  let countdown = null;
  codeBtn.addEventListener("click", () => {
    if (!/^1\d{10}$/.test(phone.value.trim())) {
      tip.style.color = "#ff5841";
      tip.textContent = "请先填写正确的联系方式";
      return;
    }
    let left = 60;
    codeBtn.disabled = true;
    clearInterval(countdown);
    countdown = setInterval(() => {
      codeBtn.textContent = left + "s 后重试";
      if (left-- <= 0) {
        clearInterval(countdown);
        codeBtn.disabled = false;
        codeBtn.textContent = "获取验证码";
      }
    }, 1000);
    tip.style.color = "#2c8a3e";
    tip.textContent = "演示页面：验证码不会真实发送，可任意填写";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    tip.style.color = "#2c8a3e";
    tip.textContent = "预约信息已记录（本地演示，未提交到任何服务器）";
    form.reset();
    validate();
  });
  document.querySelectorAll(".js-testdrive").forEach((btn) =>
    btn.addEventListener("click", () => document.getElementById("drive").scrollIntoView({ behavior: "smooth" }))
  );

  /* ---------- cookie bar ---------- */
  const bar = document.getElementById("cookieBar");
  document.getElementById("cookieAccept").addEventListener("click", () => bar.classList.add("is-hidden"));
})();
