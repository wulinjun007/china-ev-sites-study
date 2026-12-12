# CREDITS / 素材来源与免责声明

## 定位

本站是一个**非官方、非营利的前端设计研究项目（design study）**，用于学习汽车品牌官网的
信息架构、首屏形态与视觉系统，与所列汽车品牌及其母公司（比亚迪、特斯拉、赛力斯、小米、
理想、零跑、蔚来、小鹏、吉利、长安、上汽、东风、北汽等）不存在任何隶属、背书或赞助关系。

各品牌名称、标识、车型名称、图片与视频均为其权利方的商标与版权财产。

## 素材使用方式

- 复刻页与主站中的品牌图片、视频一律以**原地址外链（hotlink）** 自各品牌官网 CDN，
  本仓库**不存储、不分发**任何品牌素材文件。`data/hero.json` 中只有地址。
- 外链请求带 `no-referrer`；若某 CDN 拒绝站外请求，页面自动回退为纯色渐变瓷片，不做任何绕过。
- 上汽通用五菱的图床禁止外链，线上无法显示素材，因此**没有发布**它的复刻页。
- 复刻页的 HTML / CSS / JS 为逐站手写重写，未拷贝原站代码；页面文案取自官网快照。

## 品牌官网（研究对象的抓取页面）

| 品牌 | 地址 |
|---|---|
| 比亚迪 | https://www.byd.com/cn |
| 特斯拉 | https://www.tesla.cn/ |
| 问界 | https://aito.auto/ |
| 小米汽车 | https://www.xiaomiev.com/ |
| 理想汽车 | https://www.lixiang.com/ |
| 零跑汽车 | https://cn.leapmotor.com/home.html |
| 蔚来 | https://www.nio.cn/ |
| 小鹏汽车 | https://www.xiaopeng.com/ |
| 吉利银河 | https://galaxy.geely.com/ |
| 深蓝汽车 | https://www.deepal.com.cn/ |
| 极氪 | https://www.zeekrlife.com/home |
| 上汽通用五菱 | https://www.sgmw.com.cn/ |
| 长安汽车 | https://www.changan.com.cn/ |
| 方程豹 | https://www.fangchengbao.com/ |
| 腾势 | https://www.denza.com/cn |
| 阿维塔 | https://www.avatr.com/ |
| 智己汽车 | https://www.immotors.com/website/ls9_detail |
| 极狐 | https://www.arcfox.com.cn/ |
| 岚图 | https://www.voyah.com.cn/ |

## 第三方内容

- **GitHub 项目**：名称、描述、语言与星标数来自 GitHub 公开 API 的检索快照（`tools/snapshot_projects.py`），
  各项目遵循其自身的开源许可；本站仅做链接与中文提要，未包含其代码。
- **全球参考链接**：均为各品牌或媒体的公开官网地址，逐个访问核验后列入，见 `data/global.json`。
- **设计语言参照**：Apple 官网的排版节奏与 [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)；
  本站未使用 Apple 的字体、图标或图片文件，仅使用系统字体栈。

## 联系

如某品牌权利方希望移除相关内容，请在 GitHub 仓库提交 Issue，确认后会及时处理。
