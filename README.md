# 汽车官网图鉴 · China EV Sites Study

> 非官方、非营利的**前端设计研究站**：对比亚迪、特斯拉、蔚来、小米等 19 个汽车品牌官网做结构提取与 1:1 前端复刻，
> 整理成可横向对比的设计档案，并收录相关的 GitHub 开源项目与全球官网参考。
> 设计语言：Apple 风格（系统字体、大标题、通栏区块、半透明吸顶导航、产品瓷片式排布）。

纯静态，零依赖，零构建即可运行；`index.html` 与 `view/*.html` 由 `tools/build.mjs` 从 `data/*.json` 生成。

**线上地址**：https://wulinjun007.github.io/china-ev-sites-study/

## 版块

1. **首屏** — 研究概览 + 两张入口瓷片（复刻预览 / 设计档案）
2. **品牌官网图鉴** — 19 个品牌瓷片，按系别或「已上线复刻」筛选；点击打开档案弹层（首屏形态、首页版块、车型、配色、字体、全球站点）
3. **设计档案** — 首屏形态、固定吸顶导航、预约试驾入口、客服热线四项横向统计，数字由数据文件自动计算
4. **设计规范库** — 16 个品牌的 token（颜色 / 字体 / 字号 / 圆角 / 页头 / 栅格）+ 一句设计感受；点色值复制、复制整组 CSS 变量、下载 `specs.json`
5. **带源码的参考库** — 43 个 GitHub 项目，分汽车官网复刻与展厅 / 3D 看车与配置器 / 苹果风与 Liquid Glass / 品牌社区开源生态
6. **全球参考** — 16 个品牌的海外或全球站点、9 个全球汽车官网、3 篇延伸阅读，逐个访问核验
7. **关于** — 研究方法、已知边界、19 个品牌的复刻状态表
8. **复刻预览** — `view/<slug>.html` 以毛玻璃顶栏 + 内嵌框架打开 `replica/<slug>/`

## 设计系统

| Token | 值 |
|---|---|
| 背景 | `#ffffff` / `#f5f5f7` / `#000000` 通栏交替 |
| 文字 | `#1d1d1f`，次要 `#6e6e73`，辅助 `#86868b` |
| 链接 / 按钮 | `#06c` / `#0071e3`（深色背景上 `#2997ff`） |
| 字体 | SF 系统栈 → PingFang SC；代码类信息用 SF Mono 系统栈 |
| 字阶 | 首屏标题 44–96px / 区块标题 32–56px / 副文 17–21px / 正文 17px / 注释 12–14px，半粗、负字距 |
| 形状 | 瓷片圆角 28px、卡片 18px、胶囊按钮、48px 毛玻璃吸顶导航（`saturate(180%) blur(20px)`） |
| 动效 | 滚动显现 0.75s、瓷片悬停缩放；`prefers-reduced-motion` 下全部关闭 |

## 目录

```
index.html              主站（生成）
view/<slug>.html        复刻预览页（生成，仅已上线的复刻）
replica/<slug>/         各品牌官网的 1:1 复刻（原生 HTML / CSS / JS，素材外链）
assets/style.css        设计系统与全部组件样式
assets/app.js           导航、筛选、档案弹层、项目分类、图片兜底
data/brands.json        19 个品牌的设计档案
data/projects.json      GitHub 项目快照（星标数、语言、最近推送）
data/global.json        已核验的全球站点与参考
data/specs.json         16 个品牌的设计 token + 设计感受（可由脚本重建）
data/hero.json          各品牌主视觉地址（解析自复刻页并验证可站外加载）
tools/build.mjs         生成器
tools/snapshot_projects.py  重新抓取 GitHub 项目快照
tools/extract_specs.py      从复刻站样式表提取设计 token
CREDITS.md              素材来源与免责声明
RELEASE-REPORT.md       发布报告
CHANGELOG.md            变更记录
```

## 本地运行

```bash
python3 -m http.server 8080     # 或任意静态服务器
# 打开 http://localhost:8080
```

更新数据后重新生成页面：

```bash
node tools/build.mjs
```

## 无障碍

- `prefers-reduced-motion` 下关闭动效
- 品牌瓷片为 `<button aria-haspopup="dialog">`，弹层为 `role="dialog" aria-modal="true"`，支持 Esc、焦点循环，关闭后焦点回到原瓷片
- 弹层地址写入 `#brand-<slug>`，可直接分享，浏览器「后退」即可关闭
- 筛选与分类按钮带 `aria-pressed`
