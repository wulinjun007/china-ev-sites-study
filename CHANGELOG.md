# CHANGELOG

## [1.0.0] — 2026-12-13

### Added
- 主站：首屏、19 个品牌的设计档案与筛选、设计事实统计、43 个 GitHub 项目、全球参考、研究方法与状态表
- 14 个品牌的 1:1 前端复刻（`replica/<slug>/`）与对应的预览页（`view/<slug>.html`）
- `data/brands.json`、`data/projects.json`、`data/global.json`、`data/hero.json` 四个数据文件
- `tools/build.mjs` 生成器，`tools/snapshot_projects.py` 项目快照脚本
- Apple 风格设计系统：系统字体、通栏区块、毛玻璃吸顶导航、28px 瓷片、胶囊按钮
- `README.md`、`CREDITS.md`、`robots.txt`、`sitemap.xml`、`.nojekyll`

### Changed
- 品牌图鉴改为 12 列混排瓷片，每行按数量自动填满；筛选后重新计算
- 品牌瓷片、首屏瓷片与档案弹层的图层顺序改为显式正向 z-index，修复部分内核下图不出现在渐变之上

### Fixed
- 蔚来复刻首屏在视频就绪前为纯黑：补 ES9 主视觉海报与深色渐变底
- 比亚迪复刻页 `<title>` 与官网不一致

### Known Issues
- 小米汽车、小鹏汽车、极狐、岚图 4 个复刻尚未完成，仅提供设计档案
- 上汽通用五菱因图床禁止外链，未发布复刻页
- 复刻以首屏与版块结构为准，非逐像素一致
