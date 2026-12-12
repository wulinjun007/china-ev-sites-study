/* 汽车官网图鉴 — navigation, brand filter + detail sheet, project tabs, image fallbacks */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const chevron =
    '<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.4 1.6 6.6 7l-5.2 5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const arrow =
    '<svg class="arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 10.8 10.8 3.2M4.6 3.2h6.2v6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // design tokens embedded by tools/build.mjs (keyed by brand slug)
  let specCss = {};
  try {
    specCss = JSON.parse(document.getElementById("spec-data").textContent);
  } catch (e) {
    specCss = {};
  }

  /* ---------- global nav: burger + scroll spy ---------- */
  const nav = $(".globalnav");
  const burger = $("#navBurger");
  const navLinks = $$("#navLinks a");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    document.body.classList.toggle("is-locked", open && sheetHidden());
  };
  const sheetHidden = () => !document.getElementById("brandSheet") || document.getElementById("brandSheet").hidden;
  burger.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenu(!nav.classList.contains("is-open"));
  });
  navLinks.forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !nav.contains(e.target)) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 733) setMenu(false);
  });

  const spied = navLinks
    .map((a) => ({ a, sec: document.getElementById(a.getAttribute("href").slice(1)) }))
    .filter((x) => x.sec);
  if ("IntersectionObserver" in window && spied.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          navLinks.forEach((a) => {
            const on = a.getAttribute("href") === "#" + e.target.id;
            a.classList.toggle("is-active", on);
            if (on) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    spied.forEach((x) => spy.observe(x.sec));
  }

  /* ---------- reveal on scroll ---------- */
  const revealables = $$(".reveal").concat($$(".brand-card"));
  revealables.forEach((el, i) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.style.transitionDelay = ((e.target.dataset.stagger || 0) * 55) + "ms";
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -4% 0px" }
    );
    revealables.forEach((el, i) => {
      el.dataset.stagger = String(i % 3);
      io.observe(el);
    });
    // safety net: if the observer never reports (background tab, embedded view), show what is on screen
    setTimeout(() => {
      const vh = window.innerHeight;
      revealables.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!el.classList.contains("is-in") && r.top < vh && r.bottom > 0) el.classList.add("is-in");
      });
    }, 2500);
  } else {
    revealables.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- hot-linked brand imagery: fall back to the tinted tile when a CDN refuses ---------- */
  $$(".brand-card-img, .tile--photo img, .sheet-hero img").forEach((img) => {
    const owner = img.closest(".brand-card, .tile, .sheet-hero");
    const fail = () => owner && owner.classList.add("is-noimg");
    const loaded = () => img.classList.add("is-loaded");
    img.addEventListener("load", loaded);
    img.addEventListener("error", fail);
    // a lazy image that has not been requested yet is also "complete" with size 0 — only treat
    // a completed request (currentSrc set) as broken
    if (img.complete && img.naturalWidth > 0) loaded();
    else if (img.complete && img.currentSrc && img.naturalWidth === 0) fail();
  });

  /* ---------- brand filter chips ---------- */
  const cards = $$(".brand-card");
  const chips = $$(".chip");
  const result = $("#chipsResult");
  /* 12-column tile spans so that every row of the gallery is filled: 2 feature tiles, then rows of 4 / 3 */
  function spansFor(n) {
    if (n <= 1) return [12];
    if (n === 2) return [6, 6];
    if (n === 3) return [4, 4, 4];
    const out = [];
    let left = n;
    if (n >= 13) {
      out.push(6, 6);
      left -= 2;
    }
    while (left > 0) {
      let perRow = Math.min(4, left);
      if (left - perRow === 1) perRow -= 1; // never leave a single tile on the last row
      for (let i = 0; i < perRow; i++) out.push(12 / perRow);
      left -= perRow;
    }
    return out;
  }
  function layoutCards() {
    const visible = cards.filter((card) => !card.hidden);
    const spans = spansFor(visible.length);
    visible.forEach((card, i) => {
      card.dataset.span = String(spans[i]);
    });
  }
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
      const [key, value] = chip.dataset.filter.split(":");
      let shown = 0;
      cards.forEach((card) => {
        const match = key === "all" || card.dataset[key] === value;
        card.hidden = !match;
        if (match) shown += 1;
      });
      layoutCards();
      result.textContent =
        key === "all" ? "共 " + shown + " 个品牌" : chip.textContent.replace(/\s*\d+$/, "").trim() + " · " + shown + " 个品牌";
    })
  );
  layoutCards();

  /* ---------- brand detail sheet ---------- */
  const brands = JSON.parse($("#brand-data").textContent);
  const bySlug = Object.fromEntries(brands.map((b) => [b.slug, b]));
  const sheet = $("#brandSheet");
  const dialog = $(".sheet-dialog", sheet);
  const body = $("#sheetBody");
  let opener = null;
  let hashSetInPage = false;
  let current = null;
  const order = brands.map((b) => b.slug);
  const main = document.querySelector("main");
  const footer = document.querySelector("footer");
  const prevBtn = $("#sheetPrev");
  const nextBtn = $("#sheetNext");

  const STATUS = {
    live: { label: "1:1 复刻", cls: "pill--blue" },
    building: { label: "复刻制作中", cls: "pill--gray" },
    limited: { label: "仅本地预览", cls: "pill--gray" },
  };
  const heroLabel = (b) => {
    if (b.hero.type === "carousel") return "轮播主视觉" + (b.hero.slides ? " · " + b.hero.slides + " 张" : "") + (b.hero.video ? "（含视频）" : "");
    if (b.hero.type === "video") return b.hero.label || "视频主视觉";
    return b.hero.label || "单图主视觉";
  };
  const yesNo = (v, yes, no) => (v === null || v === undefined ? "未确认" : v ? yes : no);

  function render(b) {
    const st = STATUS[b.replica.status];
    const blk = (title, inner, wide) => (inner ? `<div class="blk${wide ? " blk--wide" : ""}"><h4>${title}</h4>${inner}</div>` : "");
    return `<div class="sheet-hero${b.heroImg ? "" : " is-noimg"}" style="--tint:${esc(b.tint)}">
        ${b.heroImg ? `<img src="${esc(b.heroImg)}" alt="" referrerpolicy="no-referrer">` : ""}
        <span class="sheet-hero-mark" aria-hidden="true">${esc(b.en)}</span>
      </div>
      <div class="sheet-main">
        <div class="sheet-kicker"><span class="pill pill--gray">${esc(b.group)}</span><span class="pill ${st.cls}">${st.label}</span></div>
        <h2 class="sheet-title" id="sheetTitle">${esc(b.name)}<small>${esc(b.en)}</small></h2>
        <p class="sheet-tag">${esc(b.tagline)}</p>
        <div class="sheet-actions">
          ${b.replica.status === "live" ? `<a class="btn" href="view/${esc(b.slug)}.html">打开 1:1 复刻预览</a>` : ""}
          <a class="btn btn--ghost" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">访问官网${arrow}</a>
        </div>
        <div class="sheet-facts">
          <div class="sheet-fact"><span>首屏形态</span><b>${esc(heroLabel(b))}</b></div>
          <div class="sheet-fact"><span>固定吸顶导航</span><b>${yesNo(b.fixedHeader, "是", "否")}</b></div>
          <div class="sheet-fact"><span>首页试驾入口</span><b>${b.testDrive ? "有" : "无"}</b></div>
          <div class="sheet-fact"><span>首页公示热线</span><b>${esc(b.hotline || "未公示")}</b></div>
        </div>
        <div class="sheet-grid">
          ${blk("首页主打", b.headline ? `<p>${esc(b.headline)}</p>` : "")}
          ${blk("首页版块", b.sections.length ? `<ol class="sec-list">${b.sections.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : "", !b.headline)}
          ${blk("车型与系列", b.models.length ? `<div class="tagset">${b.models.map((m) => `<span class="tag">${esc(m)}</span>`).join("")}</div>` : "", true)}
          ${blk(
            "配色（官网样式表颜色）",
            b.palette.length
              ? `<div class="swatches">${b.palette.map((c) => `<span class="swatch"><i style="--sw:${esc(c)}"></i>${esc(c)}</span>`).join("")}</div>`
              : ""
          )}
          ${blk("字体", b.font ? `<p>${esc(b.font)}</p>` : "")}
          ${blk(
            "全球站点",
            (b.globalSites || []).length
              ? `<div class="sheet-out">${b.globalSites
                  .map((g) => `<a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">${esc(g.title)}${arrow}</a>`)
                  .join("")}</div>`
              : "",
            true
          )}
        </div>
        <p class="sheet-note">复刻说明：${esc(b.replica.note)} 档案字段抓取于官网，为页面快照；配色取自官网样式表中的颜色变量。${specCss[b.slug] ? '<br><a href="#specs" class="sheet-spec-link">在「规范」区复制这个品牌的 CSS 变量 →</a>' : ""}</p>
      </div>`;
  }

  function show(slug, viaPage, focusEl) {
    const b = bySlug[slug];
    if (!b) return;
    current = slug;
    body.innerHTML = render(b);
    body.scrollTop = 0;
    sheet.hidden = false;
    document.body.classList.add("is-locked");
    if (main) main.inert = true;
    if (footer) footer.inert = true;
    if (viaPage) hashSetInPage = true;
    (focusEl || $(".sheet-close", sheet)).focus();
  }
  function step(dir, focusEl) {
    const i = order.indexOf(current);
    if (i < 0) return;
    const next = order[(i + dir + order.length) % order.length];
    history.replaceState(null, "", "#brand-" + next);
    show(next, true, focusEl);
  }
  prevBtn.addEventListener("click", (e) => step(-1, e.currentTarget));
  nextBtn.addEventListener("click", (e) => step(1, e.currentTarget));
  function hide() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    if (!nav.classList.contains("is-open")) document.body.classList.remove("is-locked");
    if (main) main.inert = false;
    if (footer) footer.inert = false;
    current = null;
    hashSetInPage = false;
    if (opener) {
      opener.focus();
      opener = null;
    }
  }
  function syncFromHash() {
    const m = location.hash.match(/^#brand-([a-z0-9-]+)$/);
    if (m && bySlug[m[1]]) {
      if (current !== m[1]) show(m[1], false);
    } else {
      hide();
    }
  }
  function close() {
    if (hashSetInPage && location.hash.indexOf("#brand-") === 0) history.back();
    else {
      if (location.hash.indexOf("#brand-") === 0) history.replaceState(null, "", location.pathname + location.search);
      hide();
    }
  }

  cards.forEach((card) =>
    card.addEventListener("click", () => {
      opener = card;
      const slug = card.dataset.slug;
      if (location.hash === "#brand-" + slug) show(slug, true);
      else {
        hashSetInPage = true;
        location.hash = "brand-" + slug; // hashchange opens the sheet, so Back also closes it
      }
    })
  );
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (sheet.hidden) {
      if (e.key === "Escape") setMenu(false);
      return;
    }
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1, e.key === "ArrowLeft" ? prevBtn : nextBtn);
    } else if (e.key === "Tab") {
      const focusable = $$("a[href], button", dialog).filter((el) => !el.hidden);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  /* ---------- GitHub project tabs ---------- */
  const segs = $$(".seg");
  const projects = $$(".proj");
  segs.forEach((seg) =>
    seg.addEventListener("click", () => {
      segs.forEach((s) => {
        const on = s === seg;
        s.classList.toggle("is-on", on);
        s.setAttribute("aria-pressed", String(on));
      });
      const cat = seg.dataset.cat;
      projects.forEach((p) => (p.hidden = cat !== "all" && p.dataset.category !== cat));
    })
  );
  /* ---------- design specs: copy swatches / variables ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 1800);
  }
  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(okMsg);
      } catch (err) {
        showToast("复制失败，请手动选择");
      }
      ta.remove();
    }
  }
  document.querySelectorAll(".spec-swatch").forEach((btn) =>
    btn.addEventListener("click", () => copyText(btn.dataset.copy, "已复制色值 " + btn.dataset.copy))
  );
  document.querySelectorAll(".spec-copy").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = specCss[btn.dataset.spec];
      if (item) copyText(item.css, "已复制「" + item.name + "」的 CSS 变量");
    })
  );
  const copyAll = document.getElementById("copyAllSpecs");
  if (copyAll) {
    copyAll.addEventListener("click", () => {
      const all = Object.keys(specCss)
        .map((k) => "/* " + specCss[k].name + " */\n" + specCss[k].css)
        .join("\n\n");
      copyText(all, "已复制 " + Object.keys(specCss).length + " 个品牌的 CSS 变量");
    });
  }
})();
