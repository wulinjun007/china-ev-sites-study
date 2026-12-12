#!/usr/bin/env node
// Build the static pages of 汽车官网图鉴 from the JSON files in data/.
//
//   node tools/build.mjs
//
// Writes index.html and view/<slug>.html (one per published replica). No dependencies.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://wulinjun007.github.io/china-ev-sites-study/";
const REPO_URL = "https://github.com/wulinjun007/china-ev-sites-study";

const read = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", name), "utf8"));
const brandsDoc = read("brands.json");
const projectsDoc = read("projects.json");
const globalDoc = read("global.json");
const specsDoc = read("specs.json");
const heroes = read("hero.json");

const globalSites = (slug) =>
  globalDoc.brandGlobal.filter((g) => g.brand === slug).map((g) => ({ title: g.title, url: g.url }));
const brands = brandsDoc.brands.map((b) => ({
  ...b,
  heroImg: (heroes[b.slug] || {}).url || null,
  globalSites: globalSites(b.slug),
}));
const live = brands.filter((b) => b.replica.status === "live");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ext = (url, text, cls = "") =>
  `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const host = (url) => new URL(url).host.replace(/^www\./, "");
const chevron = '<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.4 1.6 6.6 7l-5.2 5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const arrow = '<svg class="arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 10.8 10.8 3.2M4.6 3.2h6.2v6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const star = '<svg class="star" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6l1.9 4 4.4.6-3.2 3.1.8 4.4L8 11.6l-3.9 2.1.8-4.4L1.7 6.2l4.4-.6z" fill="currentColor"/></svg>';
const compact = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n));

/* ---------- derived numbers (always computed from the data, never typed by hand) ---------- */
const heroTypes = { carousel: "轮播", video: "视频", image: "单图" };
const heroCount = (t) => brands.filter((b) => b.hero.type === t).length;
const moving = heroCount("carousel") + heroCount("video");
const fixedKnown = brands.filter((b) => b.fixedHeader !== null);
const fixedYes = fixedKnown.filter((b) => b.fixedHeader).length;
const testDrive = brands.filter((b) => b.testDrive).length;
const hotline = brands.filter((b) => b.hotline).length;
const verifiedLinks = globalDoc.brandGlobal.length + globalDoc.references.length + globalDoc.reading.length;

const STATUS = {
  live: { label: "1:1 复刻", cls: "pill--blue" },
  building: { label: "复刻制作中", cls: "pill--gray" },
  limited: { label: "仅本地预览", cls: "pill--gray" },
};

/* ---------- design specs ---------- */
const specBrand = (slug) => brands.find((b) => b.slug === slug);
const heroText = (b) =>
  b.hero.type === "carousel" ? "轮播" + (b.hero.slides ? " · " + b.hero.slides + " 张" : "")
  : b.hero.type === "video" ? "视频" : "单图";
const cssBlock = (vars) =>
  ":root {\n" + Object.entries(vars).map(([k, v]) => "  --" + k + ": " + v + ";").join("\n") + "\n}";
const specList = specsDoc.brands.filter((s) => s.tokens);
const specMissing = specsDoc.brands.filter((s) => !s.tokens);
const specCss = Object.fromEntries(specList.map((s) => [s.slug, { name: s.name, css: cssBlock(s.tokens.variables) }]));

const specCards = specList
  .map((s) => {
    const b = specBrand(s.slug) || {};
    const t = s.tokens;
    const swatches = t.colors
      .map(
        (c) =>
          `<button type="button" class="spec-swatch" data-copy="${esc(c.value)}" title="--${esc(c.name)} · 点击复制"><i style="--sw:${esc(c.value)}"></i><span>${esc(c.value)}</span></button>`
      )
      .join("");
    const grid = [t.gutter ? "边距 " + t.gutter : "", t.container ? "容器 " + t.container : ""].filter(Boolean).join(" · ") || "—";
    return `<article class="spec-card">
        <div class="spec-head"><h3 class="spec-name">${esc(s.name)}<small>${esc(s.en)}</small></h3><span class="pill pill--gray">${Object.keys(t.variables).length} 个变量</span></div>
        <p class="spec-feel">${esc(s.feel)}</p>
        <div class="spec-swatches">${swatches || '<span class="spec-empty">样式表中没有独立颜色变量</span>'}</div>
        <dl class="spec-meta">
          <div><dt>字体</dt><dd title="${esc(t.font)}">${esc(t.font || "—")}</dd></div>
          <div><dt>页头</dt><dd>${esc(t.header || "—")}</dd></div>
          <div><dt>圆角</dt><dd>${esc(t.radii.join(" · ") || "—")}</dd></div>
          <div><dt>字号</dt><dd title="${esc(t.sizes.join(" / "))}">${esc(t.sizes.join(" / ") || "—")}</dd></div>
          <div><dt>栅格</dt><dd title="${esc(grid)}">${esc(grid)}</dd></div>
          <div><dt>首屏</dt><dd>${esc(b.hero ? heroText(b) : "—")}</dd></div>
        </dl>
        <div class="spec-card-actions"><button type="button" class="spec-copy" data-spec="${s.slug}">复制 CSS 变量</button><a class="spec-link" href="#brand-${s.slug}">查看档案${chevron}</a></div>
      </article>`;
  })
  .join("\n      ");

const specMissingText = specMissing.length
  ? "尚未提取：" + specMissing.map((s) => s.name).join("、") + "（复刻未完成，样式表还未落地）。"
  : "";

/* ---------- brand grid ---------- */
const groups = [...new Set(brands.map((b) => b.group))];
const chips = [
  `<button type="button" class="chip is-on" data-filter="all" aria-pressed="true">全部 <span>${brands.length}</span></button>`,
  `<button type="button" class="chip" data-filter="status:live" aria-pressed="false">已上线复刻 <span>${live.length}</span></button>`,
  ...groups.map((g) => {
    const n = brands.filter((b) => b.group === g).length;
    return `<button type="button" class="chip" data-filter="group:${esc(g)}" aria-pressed="false">${esc(g)} <span>${n}</span></button>`;
  }),
];

const brandCards = brands
  .map((b) => {
    const st = STATUS[b.replica.status];
    const img = b.heroImg
      ? `<img class="brand-card-img" src="${esc(b.heroImg)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
      : "";
    return `<button type="button" class="brand-card${b.heroImg ? "" : " brand-card--plain"}" data-slug="${b.slug}" data-group="${esc(b.group)}" data-status="${b.replica.status}" aria-haspopup="dialog" aria-label="${esc(b.name)}官网设计档案" style="--tint:${esc(b.tint)}">
        ${img}<span class="brand-card-mark" aria-hidden="true">${esc(b.en)}</span><span class="brand-card-shade"></span>
        <span class="brand-card-badges"><span class="pill ${st.cls}">${st.label}</span></span>
        <span class="brand-card-hint" aria-hidden="true">查看档案${chevron}</span>
        <span class="brand-card-text"><span class="brand-card-name">${esc(b.name)}<small>${esc(b.en)}</small></span><span class="brand-card-tag">${esc(b.tagline)}</span></span>
      </button>`;
  })
  .join("\n      ");

/* ---------- design facts (bento) ---------- */
const factTiles = [
  { big: `${moving}/${brands.length}`, text: "首屏采用<b>轮播或视频</b>主视觉", sub: `轮播 ${heroCount("carousel")} · 视频 ${heroCount("video")} · 单图 ${heroCount("image")}`, wide: true },
  { big: `${fixedYes}/${fixedKnown.length}`, text: "使用<b>固定吸顶</b>导航", sub: `另有 ${brands.length - fixedKnown.length} 个未确认` },
  { big: `${testDrive}/${brands.length}`, text: "首页设有<b>预约试驾</b>入口", sub: "按钮或胶囊入口" },
  { big: `${hotline}/${brands.length}`, text: "在首页公示<b>客服热线</b>", sub: "多为 400 / 95 开头号码" },
];
const bento = factTiles
  .map(
    (t) => `<div class="fact${t.wide ? " fact--wide" : ""}"><p class="fact-big">${t.big}</p><p class="fact-text">${t.text}</p><p class="fact-sub">${t.sub}</p></div>`
  )
  .join("\n        ");

const heroLegend = Object.entries(heroTypes)
  .map(([type, label]) => {
    const names = brands.filter((b) => b.hero.type === type).map((b) => b.name);
    return `<div class="legend-row"><span class="legend-label">${label}主视觉<span>${names.length}</span></span><span class="legend-names">${names.map(esc).join("、")}</span></div>`;
  })
  .join("\n          ");

/* ---------- projects ---------- */
const CATEGORY = { all: "全部", replica: "汽车官网复刻与展厅", "3d": "3D 看车与配置器", apple: "苹果风与 Liquid Glass", community: "品牌社区开源生态" };
const projects = projectsDoc.projects;
const count = (c) => (c === "all" ? projects.length : projects.filter((p) => p.category === c).length);
const projectTabs = Object.entries(CATEGORY)
  .map(([key, label], i) => `<button type="button" class="seg${i === 0 ? " is-on" : ""}" data-cat="${key}" aria-pressed="${i === 0}">${label}<span>${count(key)}</span></button>`)
  .join("");
const projectCards = projects
  .map(
    (p) => `<a class="proj reveal" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" data-category="${p.category}">
        <span class="proj-top"><span class="proj-name">${esc(p.name)}</span><span class="proj-stars" title="${p.stars} stars">${star}${compact(p.stars)}</span></span>
        <span class="proj-owner">${esc(p.repo.split("/")[0])}${p.own ? ' · <em>本站作者</em>' : ""}</span>
        <span class="proj-note">${esc(p.note)}</span>
        ${p.desc ? `<span class="proj-desc">${esc(p.desc)}</span>` : ""}
        <span class="proj-meta"><span>${esc(p.language || "—")}</span><span>最近推送 ${esc(p.pushed)}</span></span>
      </a>`
  )
  .join("\n        ");

/* ---------- global ---------- */
const brandOf = (slug) => brands.find((b) => b.slug === slug);
const globalRows = globalDoc.brandGlobal
  .map(
    (g) => `<a class="row" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">
        <span class="row-main"><span class="row-title">${esc(g.title)}${brandOf(g.brand) ? `<small>${esc(brandOf(g.brand).name)}</small>` : ""}</span><span class="row-sub">${esc(g.observed)}</span></span>
        <span class="row-side"><span>${esc(g.region)}</span><span class="row-host">${esc(host(g.url))}</span></span>${chevron}
      </a>`
  )
  .join("\n        ");
const refCards = globalDoc.references
  .map((r) => ext(r.url, `<span class="ref-name">${esc(r.title)}</span><span class="ref-host">${esc(host(r.url))}</span><span class="ref-title">${esc(r.observed)}</span>`, "ref"))
  .join("\n        ");
const readingRows = globalDoc.reading
  .map(
    (r) => `<a class="row" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
        <span class="row-main"><span class="row-title">${esc(r.title)}</span><span class="row-sub">${esc(r.observed)}</span></span>
        <span class="row-side"><span class="row-host">${esc(host(r.url))}</span></span>${chevron}
      </a>`
  )
  .join("\n        ");
const unverified = globalDoc.unverified.map((u) => `<li>${esc(u)}</li>`).join("");

/* ---------- replica status table ---------- */
const statusRows = brands
  .map((b) => {
    const st = STATUS[b.replica.status];
    const link = b.replica.status === "live" ? `<a href="view/${b.slug}.html">打开预览</a>` : "<span class=\"table-dim\">—</span>";
    return `<tr><th scope="row">${esc(b.name)}<small>${esc(b.en)}</small></th><td><span class="pill ${st.cls}">${st.label}</span></td><td>${link}</td><td class="table-note">${esc(b.replica.note)}</td><td>${ext(b.url, host(b.url), "table-link")}</td></tr>`;
  })
  .join("\n          ");

/* ---------- pages ---------- */
const NAV = [
  ["brands", "品牌"],
  ["patterns", "设计档案"],
  ["specs", "规范"],
  ["projects", "GitHub 项目"],
  ["global", "全球参考"],
  ["about", "关于"],
];
const navLinks = NAV.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");
const favicon =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0071e3"/><path d="M14 40l8-16 8 16M38 40l8-16 8 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');

const index = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>汽车官网图鉴 · 19 个品牌官网的设计研究与 1:1 复刻</title>
  <meta name="description" content="对比亚迪、特斯拉、蔚来、小米等 19 个汽车品牌官网做前端结构提取与 1:1 复刻，整理首屏形态、导航与配色等设计档案，并收录相关 GitHub 开源项目与全球官网参考。非官方设计研究。">
  <meta name="referrer" content="no-referrer">
  <link rel="canonical" href="${SITE_URL}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="汽车官网图鉴">
  <meta property="og:title" content="汽车官网图鉴 · 19 个品牌官网的设计研究与 1:1 复刻">
  <meta property="og:description" content="19 个汽车品牌官网的前端结构研究、14 个 1:1 复刻、43 个 GitHub 开源项目与已核验的全球站点。">
  <meta property="og:url" content="${SITE_URL}">
  <meta property="og:image" content="${SITE_URL}assets/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="汽车官网图鉴 · 19 个品牌官网的设计研究">
  <meta name="twitter:description" content="14 个官网 1:1 复刻、43 个 GitHub 项目、已核验的全球站点。">
  <meta name="twitter:image" content="${SITE_URL}assets/og.png">
  <meta name="theme-color" content="#fbfbfd">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="${favicon}">
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
  <link rel="preconnect" href="https://digitalassets.tesla.com" crossorigin>
  <link rel="stylesheet" href="assets/style.css">
  <script>document.documentElement.classList.add("js");</script>
</head>
<body>
  <a class="skip" href="#main">跳到主要内容</a>
  <nav class="globalnav" aria-label="站点导航">
    <div class="globalnav-inner">
      <a class="globalnav-brand" href="#top"><span class="globalnav-mark" aria-hidden="true">EV</span>汽车官网图鉴</a>
      <div class="globalnav-links" id="navLinks">${navLinks}</div>
      <div class="globalnav-end">
        ${ext(REPO_URL, `GitHub${arrow}`, "globalnav-cta")}
        <button type="button" class="globalnav-burger" id="navBurger" aria-expanded="false" aria-controls="navLinks" aria-label="打开菜单"><span></span><span></span></button>
      </div>
    </div>
  </nav>

  <main id="main">
    <section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow">汽车官网 · 设计研究</p>
        <h1>19 个汽车品牌官网，<br>一屏纵览。</h1>
        <p class="hero-sub">提取每个官网的前端结构并逐一手写复刻，再把首屏形态、导航、配色与字体整理成可横向对比的设计档案。</p>
        <p class="hero-actions"><a class="btn" href="#brands">浏览品牌</a><a class="link link--ondark" href="#projects">查看 GitHub 项目${chevron}</a></p>
      </div>
      <div class="hero-tiles">
        <a class="tile tile--photo" href="#brands">
          <img src="${esc(heroes.tesla.url)}" alt="" decoding="async" referrerpolicy="no-referrer">
          <span class="tile-body"><span class="tile-eyebrow">1:1 复刻预览</span><span class="tile-title">已上线 ${live.length} 个品牌首页</span><span class="tile-sub">原站素材外链、代码逐站手写，在浏览器里直接打开对照。</span><span class="tile-link">打开复刻馆${chevron}</span></span>
        </a>
        <a class="tile tile--ink" href="#patterns">
          <span class="tile-body"><span class="tile-eyebrow">设计档案</span><span class="tile-title">${moving} 个官网用轮播或视频开场</span><span class="tile-sub">首屏形态、固定导航、试驾入口与客服热线的横向统计。</span><span class="tile-link">查看统计${chevron}</span></span>
        </a>
      </div>
    </section>

    <section class="stats" aria-label="数据概览">
      <div class="stat"><p class="stat-num">${brands.length}</p><p class="stat-label">品牌官网</p></div>
      <div class="stat"><p class="stat-num">${live.length}</p><p class="stat-label">已上线 1:1 复刻</p></div>
      <div class="stat"><p class="stat-num">${projects.length}</p><p class="stat-label">相关 GitHub 项目</p></div>
      <div class="stat"><p class="stat-num">${verifiedLinks}</p><p class="stat-label">已核验的全球链接</p></div>
    </section>

    <section class="section section--soft" id="brands">
      <div class="section-head">
        <h2>品牌官网图鉴。</h2>
        <p class="section-sub">点击任意品牌，查看它的首屏形态、首页版块、车型、配色与字体，并可在线打开复刻预览。</p>
      </div>
      <div class="chips" role="group" aria-label="按系别筛选">${chips.join("")}</div>
      <p class="chips-result" id="chipsResult" aria-live="polite">共 ${brands.length} 个品牌</p>
      <div class="brand-grid" id="brandGrid">
      ${brandCards}
      </div>
    </section>

    <section class="section section--dark" id="patterns">
      <div class="section-head">
        <h2>首屏，几乎都在动。</h2>
        <p class="section-sub">对 ${brands.length} 个官网逐项核对得到的四个事实。数字随数据文件自动计算。</p>
      </div>
      <div class="bento">
        ${bento}
        <div class="fact fact--legend">
          <div class="legend">
          ${heroLegend}
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="specs">
      <div class="section-head">
        <h2>把规范拿出来用。</h2>
        <p class="section-sub">从 ${specList.length} 个复刻站的样式表里机械提取的设计 token——颜色、字体、字号、圆角、页头高度与栅格，每张卡附一句设计感受。点任意色值复制，点「复制 CSS 变量」把整组变量拿去用。</p>
        <div class="spec-actions-bar">
          <button type="button" class="btn" id="copyAllSpecs">复制全部 CSS</button>
          <a class="btn btn--ghost" href="data/specs.json" download="ev-sites-specs.json">下载 specs.json${arrow}</a>
        </div>
      </div>
      <div class="spec-grid">
      ${specCards}
      </div>
      <p class="footnote">${esc(specMissingText)} 提取方式：读取各站的 <code>style.css</code>，取 <code>:root</code> 自定义属性、实际使用的字号与圆角、页头高度和页边距；设计感受为本站撰写的观察，不是官网文案。</p>
    </section>

    <section class="section" id="projects">
      <div class="section-head">
        <h2>带源码的参考库。</h2>
        <p class="section-sub">在 GitHub 检索并人工筛出的 ${projects.length} 个相关项目：官网复刻与展厅、3D 看车、苹果风与 Liquid Glass，以及围绕这些品牌的社区开源生态。星标数为 ${esc(projectsDoc.fetched)} 的快照。</p>
      </div>
      <div class="seg-control" role="group" aria-label="项目分类">${projectTabs}</div>
      <div class="proj-grid" id="projGrid">
        ${projectCards}
      </div>
      <p class="footnote">中文提要为本站整理；仓库描述为原文摘录。中文关键词在 GitHub 搜索中噪声很大，这里的条目全部人工逐个确认过用途。</p>
    </section>

    <section class="section section--soft" id="global">
      <div class="section-head">
        <h2>放眼全球。</h2>
        <p class="section-sub">${globalDoc.brandGlobal.length} 个品牌的海外或全球站点，以及 ${globalDoc.references.length} 个常被拿来对标的汽车官网。全部链接于 ${esc(globalDoc.verified)} 逐个访问核验。</p>
      </div>
      <h3 class="sub-head">这些品牌的全球站点</h3>
      <div class="rows">
        ${globalRows}
      </div>
      <h3 class="sub-head">全球汽车官网参考</h3>
      <div class="ref-grid">
        ${refCards}
      </div>
      <h3 class="sub-head">延伸阅读</h3>
      <div class="rows">
        ${readingRows}
      </div>
      <p class="footnote">未能自动核验、因此没有列入：<ul class="footnote-list">${unverified}</ul></p>
    </section>

    <section class="section" id="about">
      <div class="section-head">
        <h2>关于这份研究。</h2>
        <p class="section-sub">非官方、非营利的前端设计研究。所有品牌名称与官网素材归各自权利方所有。</p>
      </div>
      <div class="about-grid">
        <div class="about-col">
          <h3 class="sub-head">研究方法</h3>
          <ol class="steps">
            <li><b>结构提取</b><span>在 1440 × 900 视口逐页读取导航、首屏、版块顺序、字体、颜色变量与媒体地址。</span></li>
            <li><b>手写复刻</b><span>每个官网用原生 HTML / CSS / JS 重写，不拷贝原站代码，素材以原地址外链。</span></li>
            <li><b>横向归档</b><span>把首屏形态、吸顶导航、试驾入口、客服热线、配色与字体整理成同一张档案表。</span></li>
            <li><b>外部检索</b><span>在 GitHub 按主题与品牌名检索并人工筛选，再逐个访问核验全球站点。</span></li>
          </ol>
        </div>
        <div class="about-col">
          <h3 class="sub-head">已知边界</h3>
          <ul class="limits">
            <li>复刻以首屏与版块结构为准，并非逐像素一致；首屏以下的细节还原度因站而异。</li>
            <li>官网会更新，页面内容是 ${esc(brandsDoc.captured)} 前后的快照；外链素材可能失效。</li>
            <li>上汽通用五菱的图床禁止外链，线上只能显示占位图，因此没有发布它的复刻页。</li>
            <li>小米、小鹏、极狐、岚图与吉利银河的复刻尚未完成，品牌档案照常可查。</li>
          </ul>
        </div>
      </div>
      <h3 class="sub-head">复刻状态</h3>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th scope="col">品牌</th><th scope="col">状态</th><th scope="col">预览</th><th scope="col">说明</th><th scope="col">官网</th></tr></thead>
          <tbody>
          ${statusRows}
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer-cols">
      <div class="footer-col"><p class="footer-head">研究</p>${navLinks}</div>
      <div class="footer-col"><p class="footer-head">资源</p>${ext(REPO_URL, "GitHub 仓库")}${ext(REPO_URL + "/blob/main/CREDITS.md", "素材来源与免责声明")}${ext(REPO_URL + "/blob/main/RELEASE-REPORT.md", "发布报告")}</div>
      <div class="footer-col"><p class="footer-head">相关项目</p>${ext("https://github.com/wulinjun007/zeekr-9x-showroom", "极氪 9X Three.js 展厅")}${ext("https://github.com/wulinjun007/hmi-design-knowledge", "汽车 HMI 交互设计指南")}</div>
    </div>
    <p class="footer-note">本站是独立的设计研究项目，与所列汽车品牌及其母公司不存在隶属、背书或赞助关系。品牌官网的图片与视频均为外链，权利归各自权利方所有。</p>
    <p class="footer-legal"><span>Copyright © 2026 wulinjun007</span><a href="#top">回到顶部</a></p>
  </footer>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <div class="sheet" id="brandSheet" hidden>
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-dialog" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
      <button type="button" class="sheet-close" data-close aria-label="关闭">&#10005;</button>
      <button type="button" class="sheet-nav sheet-nav--prev" id="sheetPrev" aria-label="上一个品牌">${chevron}</button>
      <button type="button" class="sheet-nav sheet-nav--next" id="sheetNext" aria-label="下一个品牌">${chevron}</button>
      <div class="sheet-body" id="sheetBody"></div>
    </div>
  </div>

  <script type="application/json" id="spec-data">${JSON.stringify(specCss).replace(/</g, "\\u003c")}</script>
  <script type="application/json" id="brand-data">${JSON.stringify(brands).replace(/</g, "\\u003c")}</script>
  <script src="assets/app.js" defer></script>
</body>
</html>
`;

const viewer = (b) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(b.name)}官网 · 1:1 复刻预览 · 汽车官网图鉴</title>
  <meta name="description" content="${esc(b.name)}官网首页的前端复刻预览，非官方设计研究。">
  <meta name="referrer" content="no-referrer">
  <link rel="icon" href="${favicon}">
  <link rel="stylesheet" href="../assets/style.css">
</head>
<body class="viewer">
  <header class="viewer-bar">
    <a class="viewer-back" href="../index.html#brand-${b.slug}">${chevron}<span>图鉴</span></a>
    <p class="viewer-title"><strong>${esc(b.name)}</strong><span>1:1 复刻预览</span></p>
    <div class="viewer-actions">${ext(b.url, "官网" + arrow)}<a href="../replica/${b.slug}/index.html" target="_blank" rel="noopener noreferrer">新窗口打开${arrow}</a></div>
  </header>
  <div class="viewer-stage">
    <div class="viewer-skeleton" id="viewerSkeleton" aria-hidden="true">
      <span class="viewer-skeleton-bar"></span>
      <span class="viewer-skeleton-word">${esc(b.name)}</span>
    </div>
    <iframe class="viewer-frame" id="viewerFrame" src="../replica/${b.slug}/index.html" title="${esc(b.name)}官网首页复刻预览" allow="autoplay; fullscreen"></iframe>
  </div>
  <p class="viewer-note" id="viewerNote">非官方复刻，仅供设计研究；素材外链自品牌官网，归权利方所有。</p>
  <script>
    (function () {
      var f = document.getElementById("viewerFrame");
      var s = document.getElementById("viewerSkeleton");
      var done = function () {
        document.body.classList.add("is-ready");
        setTimeout(function () { s && s.remove(); }, 700);
      };
      f.addEventListener("load", done);
      setTimeout(done, 6000); // never keep the skeleton forever on a slow CDN
      var note = document.getElementById("viewerNote");
      setTimeout(function () { note && note.classList.add("is-hidden"); }, 9000);
    })();
  </script>
</body>
</html>
`;

const notFound = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>页面不存在 · 汽车官网图鉴</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#fbfbfd">
  <link rel="icon" href="${favicon}">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <nav class="globalnav" aria-label="站点导航">
    <div class="globalnav-inner">
      <a class="globalnav-brand" href="index.html"><span class="globalnav-mark" aria-hidden="true">EV</span>汽车官网图鉴</a>
      <div class="globalnav-end">${ext(REPO_URL, "GitHub" + arrow, "globalnav-cta")}</div>
    </div>
  </nav>
  <main class="section" style="text-align:center;padding:120px 22px 140px">
    <p class="eyebrow">404</p>
    <h1 style="font-size:clamp(40px,6vw,72px);font-weight:600;letter-spacing:-0.02em;line-height:1.08">这个页面不存在。</h1>
    <p class="section-sub" style="max-width:520px;margin:18px auto 0">链接可能已经失效，或者地址输错了。回到图鉴继续浏览 19 个品牌的官网档案。</p>
    <p style="margin-top:34px"><a class="btn" href="index.html">回到图鉴</a></p>
  </main>
  <footer class="footer"><p class="footer-note" style="text-align:center">非官方设计研究 · 品牌素材归权利方所有</p></footer>
</body>
</html>
`;

/* ---------- write ---------- */
fs.writeFileSync(path.join(ROOT, "index.html"), index);
fs.writeFileSync(path.join(ROOT, "404.html"), notFound);
fs.rmSync(path.join(ROOT, "view"), { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, "view"), { recursive: true });
const missing = [];
for (const b of live) {
  if (!fs.existsSync(path.join(ROOT, "replica", b.slug, "index.html"))) missing.push(b.slug);
  fs.writeFileSync(path.join(ROOT, "view", `${b.slug}.html`), viewer(b));
}
if (missing.length) {
  console.warn("replica files missing for brands marked live:", missing.join(", "));
}
console.log(
  `index.html + ${live.length} viewer pages | brands ${brands.length} | live ${live.length} | projects ${projects.length} | verified links ${verifiedLinks}`
);
