#!/usr/bin/env python3
"""Extract design tokens from the hand-written replica stylesheets.

    python3 -I tools/extract_specs.py  ->  data/specs.json

Only tokens that can be read mechanically are emitted (CSS custom properties, font stack,
the type scale actually used, corner radii, header height, page gutter). The one-line
"design feel" copy and the component pattern labels are editorial and live in FEEL / below.
"""
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITES = os.path.abspath(os.path.join(ROOT, "..", "sites"))
BRANDS = json.load(open(os.path.join(ROOT, "data", "brands.json"), encoding="utf-8"))["brands"]

COLOR_RE = re.compile(r"^(#[0-9a-f]{3,8}|rgba?\([^)]*\)|oklch\([^)]*\))$", re.I)
VAR_RE = re.compile(r"--([\w-]+)\s*:\s*([^;{}]+);")
FONT_RE = re.compile(r"font-family\s*:\s*([^;{}]+);")
SIZE_RE = re.compile(r"font-size\s*:\s*([\d.]+)px")
RADIUS_RE = re.compile(r"border-radius\s*:\s*([^;{}]+);")

# One-line design impression written for this study (not brand copy).
FEEL = {
    "byd": "明亮通透的蓝白科技感：大面积天光产品图配轻量导航，信息密度高但节奏稳。",
    "tesla": "极简到近乎克制——黑白灰、几乎不写卖点，让车与影像自己说话。",
    "aito": "华为式的秩序感：克制的黑白、统一栅格，车型区块像一份产品说明书。",
    "xiaomiev": "高饱和主视觉配大字报排版，深色首屏先把性能和情绪推到你面前。",
    "lixiang": "家庭叙事驱动的暖调摄影，横滑车型墙把「家」排在参数之前。",
    "leapmotor": "深色视频开场加荧光点缀，想把性价比讲出科技感。",
    "nio": "影院式暗场与定制字体，留白多、文字少，强调品牌气质而非配置罗列。",
    "xiaopeng": "年轻化的荧光绿与卡片堆叠，信息流式首页，浏览节奏快。",
    "galaxy": "森林与露营场景铺生活方式叙事，半透明导航、图文压满首屏。",
    "deepal": "深色底配高对比产品图，车系轮播像发布会舞台的追光。",
    "zeekr": "奶油底色与橙红点缀，产品图精修、排版偏杂志感。",
    "sgmw": "白底务实、四宫格品牌矩阵，最接近传统企业官网的一版。",
    "changan": "全屏影像配橙色强调，面板式滚动像在翻一叠演示文稿。",
    "fangchengbao": "黑底硬派影像与金属字标，越野气质最重。",
    "denza": "几乎只有一条品牌片与一段品牌宣言，极简到有仪式感。",
    "avatr": "冷灰建筑场景加荧光绿细节点缀，克制的高级感。",
    "immotors": "长滚动详情页，白底按章节叙事，结构像一本产品手册。",
    "arcfox": "明亮的粉橙天空与白车，潮流感强，首屏直接把价格摆出来。",
    "voyah": "雪山实景与代言人，暖调画面讲家庭与远方。",
}


def read(path):
    return open(path, encoding="utf-8", errors="replace").read() if os.path.isfile(path) else ""


def root_vars(css):
    out = {}
    for block in re.findall(r":root\s*\{([^}]*)\}", css):
        for name, value in VAR_RE.findall(block):
            value = value.strip()
            if value:
                out.setdefault(name, value)
    return out


def pick_color(value):
    v = value.strip()
    if not COLOR_RE.match(v):
        return None
    return v


def main():
    specs = []
    for b in BRANDS:
        slug = b["slug"]
        css = read(os.path.join(SITES, slug, "style.css"))
        html = read(os.path.join(SITES, slug, "index.html"))
        status = b["replica"]["status"]
        entry = {
            "slug": slug, "name": b["name"], "en": b["en"], "group": b["group"],
            "feel": FEEL.get(slug, ""), "status": status, "tokens": None,
        }
        if css:
            varz = root_vars(css)
            colors = []
            for name, value in varz.items():
                hexv = pick_color(value)
                if hexv and not re.search(r"hover|ghost|dark$|line|border|hairline|white$|black$", name, re.I):
                    colors.append({"name": name, "value": value})
            # de-duplicate identical colour values, keep the first meaningful name
            seen, uniq = set(), []
            for c in colors:
                if c["value"] not in seen:
                    seen.add(c["value"])
                    uniq.append(c)
            font = ""
            m = re.search(r"font-family\s*:\s*var\(--font[\w-]*\)", css)
            if m:
                var = re.search(r"var\(--([\w-]+)\)", m.group(0)).group(1)
                font = varz.get(var, "")
            if not font:
                first = next((f for f in FONT_RE.findall(css) if "inherit" not in f), "")
                font = first
            font = re.sub(r"\s+", " ", font).strip()[:90]
            if not font:
                font = (b.get("font") or "")[:90]
            sizes = Counter()
            for v in SIZE_RE.findall(css):
                f = float(v)
                if 10 <= f <= 120:
                    sizes[f] += 1
            radii = Counter()
            for v in RADIUS_RE.findall(css):
                part = v.split()[0]
                if part.endswith("px") and part not in ("0", "0px"):
                    radii[part] += 1
                elif part == "50%":
                    radii["50%"] += 1
            header = varz.get("header-h") or varz.get("header-height") or ""
            gutter = varz.get("page-x") or varz.get("gutter") or varz.get("gutter-x") or ""
            container = varz.get("container-width") or varz.get("container-w") or varz.get("container-max") or ""
            css_vars = {k: v for k, v in varz.items() if len(v) < 90}
            entry["tokens"] = {
                "colors": uniq[:6],
                "font": font,
                "header": header,
                "gutter": gutter,
                "container": container,
                "radii": [r for r, _ in radii.most_common(3)],
                "sizes": [f"{s:g}px" for s, _ in sorted(sizes.items(), key=lambda kv: -kv[1])[:5]],
                "variables": dict(list(css_vars.items())[:18]),
            }
        specs.append(entry)

    doc = {
        "note": "设计 token 由各复刻站样式表机械提取（CSS 自定义属性、实际使用的字号/圆角、页头高度、栅格）；设计感受为本站撰写的观察，非官网文案。未完成复刻的品牌暂无 token。",
        "fetched": "2026-12-13",
        "source": "../sites/<slug>/style.css（复刻站样式表）",
        "brands": specs,
    }
    out = os.path.join(ROOT, "data", "specs.json")
    json.dump(doc, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    have = [s for s in specs if s["tokens"]]
    print(f"written {out}: {len(specs)} brands, {len(have)} with tokens")
    for s in specs:
        t = s["tokens"]
        if t:
            print(f"  {s['slug']:12s} colours={len(t['colors'])} font={t['font'][:34]:34s} header={t['header']:6s} radii={','.join(t['radii']):14s} sizes={','.join(t['sizes'])}")


if __name__ == "__main__":
    sys.exit(main())
