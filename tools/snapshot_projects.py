#!/usr/bin/env python3
"""Snapshot the curated GitHub projects into data/projects.json.

Usage:
  python3 -I tools/snapshot_projects.py <gh_search.json> <out.json>

`gh_search.json` is the raw result of the repository searches (gh api search/repositories);
repos missing there are looked up one by one with `gh api repos/<full_name>`. Stars and the
"last push" month are a point-in-time snapshot — re-run this script to refresh them.
"""
import json
import subprocess
import sys

# (full_name, category, Chinese note written for this study, is it the site author's own repo?)
CURATED = [
    ("VadimNotJustDev/TeslaClone", "replica", "特斯拉官网首页复刻", False),
    ("rocketseat-content/youtube-clone-tesla-homepage", "replica", "特斯拉首页 UI 复刻教学项目", False),
    ("ksowah/TESLA-CLONE", "replica", "React 实现的特斯拉官网复刻", False),
    ("FryTiger01/Tesla-Website-Clone", "replica", "原生 HTML / CSS / JS 复刻特斯拉官网", False),
    ("KaygNas/su7-webgpu", "replica", "尝试复刻小米 SU7 官网，基于 WebGPU", False),
    ("yutianyaonb-66/Xpeng-Automotive", "replica", "模仿小鹏官网的练习型 Web 应用", False),
    ("Luscion/Zeekr-Project-", "replica", "极氪官网的实验性设计", False),
    ("Eslamraafat1/Car", "replica", "Next.js + Three.js 的滚动驱动汽车展示站", False),
    ("bedimcode/landing-page-lamborghini", "replica", "响应式汽车落地页（HTML / CSS / JS）", False),
    ("wulinjun007/zeekr-9x-showroom", "replica", "极氪 9X 交互式 Three.js 展厅（本站作者的项目）", True),
    ("rendercodeninja/automotive-configurator", "3d", "WebGL 外观配置演示", False),
    ("Prajyot-Desai/AutoVerse", "3d", "React + TypeScript 的 3D 展厅与配置器", False),
    ("AlterClassIO/react-car-configurator", "3d", "React 课程项目：车辆配置器起始代码", False),
    ("longtv2222/3D-Car-Viewer", "3d", "React 3D 看车与换色", False),
    ("droduit/react-audi-configurator", "3d", "React 奥迪车型配置器", False),
    ("Yechuanjie/xiaomi-su7", "3d", "小米 SU7 3D 模型演示", False),
    ("carcutter/cars-webplayer-js", "3d", "可嵌入网页的沉浸式看车 WebPlayer（厂商 SDK）", False),
    ("rdev/liquid-glass-react", "apple", "Apple Liquid Glass 效果的 React 实现", False),
    ("bilalgursen/liquid-glass", "apple", "React 玻璃质感控件集", False),
    ("VII-Cae/hyalite--liquid-glass", "apple", "Web 端折射式液态玻璃：SDF 镜片贴图 + SVG 位移", False),
    ("zakisheriff/Liquid-Glass", "apple", "面向网站的 Liquid Glass（React / Next.js）", False),
    ("kubai087/glasswork", "apple", "可拆解、可复制的 Liquid Glass CSS 材质", False),
    ("nikdelvin/liquid-glass", "apple", "Apple Liquid Glass 效果复现", False),
    ("adrianhajdin/gsap_macbook_landing", "apple", "苹果风落地页：React + Three.js + GSAP", False),
    ("sanidhyy/apple-clone", "apple", "iPhone 风格的 Three.js + GSAP 动效网站", False),
    ("bisrat-lab/apple-website-replica-with-React", "apple", "React 复刻 Apple 官网", False),
    ("this-ezzy/apple-clone-typescript", "apple", "TypeScript 复刻 Apple 网站页面", False),
    ("timdorr/tesla-api", "community", "非官方的特斯拉车主 API 文档（Ruby gem）", False),
    ("shihabal3amri/DiAuto", "community", "比亚迪 DiLink 的无线 / USB Android Auto 接收端", False),
    ("AndyShaman/BYDMate", "community", "比亚迪 DiLink 车机应用", False),
    ("jkaberg/hass-byd-vehicle", "community", "比亚迪车辆 Home Assistant 集成", False),
    ("C3H3-AI/ha-lixiang", "community", "理想汽车 Home Assistant 集成", False),
    ("egordanilenko/ha-voyah-ru", "community", "岚图车辆 Home Assistant 集成（俄语社区）", False),
    ("xor777/denza-lab", "community", "腾势车机 companion 应用", False),
    ("qwec01/ARCFOX_dbc", "community", "极狐汽车 CAN 总线 DBC 文件", False),
    ("borconi/openzeekr", "community", "极氪（欧盟）Android companion 应用", False),
    ("Fryyyyy/zeekr_ev_api", "community", "极氪车辆 API（社区）", False),
    ("andreadegiovine/homeassistant-stellantis-vehicles", "community", "Stellantis 车型 Home Assistant 集成（含零跑）", False),
    ("ProtossBlaster/leapmotor-mate", "community", "零跑行程记录、充电日志与远程控制", False),
    ("kerniger/leapmotor-ha", "community", "零跑车辆非官方 Home Assistant 集成", False),
    ("markoceri/leapconnect", "community", "零跑车辆控制 Web 应用", False),
    ("Ponyix/xiaomiev-mate", "community", "小米汽车车主的私有化数据管理工具", False),
    ("suyunkai/geely-galaxy-assistant", "community", "吉利银河 App 自动签到脚本，可接入 Home Assistant", False),
]


def clean(d):
    d = d or ""
    return "".join(ch if ch.isprintable() else " " for ch in d).strip()


def main():
    found = {}
    for r in json.load(open(sys.argv[1], encoding="utf-8")):
        if isinstance(r, dict) and "full_name" in r:
            found.setdefault(r["full_name"], r)
    out = []
    for full, cat, note, own in CURATED:
        r = found.get(full)
        if not r:
            res = subprocess.run(["gh", "api", f"repos/{full}"], capture_output=True, text=True)
            if res.returncode != 0:
                print("MISSING", full, file=sys.stderr)
                continue
            j = json.loads(res.stdout)
            r = {"html_url": j["html_url"], "stars": j["stargazers_count"], "language": j["language"],
                 "pushed_at": j["pushed_at"], "description": j["description"], "topics": j.get("topics")}
        out.append({
            "category": cat, "repo": full, "url": r["html_url"], "name": full.split("/", 1)[1],
            "desc": clean(r.get("description"))[:170], "note": note, "stars": r["stars"],
            "language": r.get("language") or "", "pushed": (r.get("pushed_at") or "")[:7],
            "topics": [t for t in (r.get("topics") or []) if len(t) < 20][:6], "own": own,
        })
    json.dump({"fetched": "2026-12-13", "projects": out}, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    from collections import Counter
    print("projects:", len(out), dict(Counter(p["category"] for p in out)))
    for p in out:
        if not p["desc"]:
            print("  (no description)", p["repo"])


if __name__ == "__main__":
    main()
