# Abel Chen · Selected Films

陈泽熙的电影作品集，收录《半生》《最后一英里》和《交接》。首页使用《半生》成片中 20:49.60 至 21:05.60 的连续实拍镜头。滚动可推进镜头，人物页可切换林佑宁和彭维铎的小传，作品目录可查看三部短片。

[打开作品集预览](https://raw.githack.com/cmh214233sudo/abel-chen-film-portfolio/main/index.html)

## 本地预览

直接打开 `index.html`，或在仓库根目录运行 `python -m http.server 8000` 后访问 `http://localhost:8000/`。页面使用原生 HTML、CSS 和 JavaScript，字体与剧照随项目提供。

## 首页镜头与人物

`media/acquainted-take.mp4` 是成片中的 16 秒节选。背景静音，滚动对应原片的连续时间；“播放原片节选”可观看带原声的版本。海报 `media/take-opening.webp` 对应片段首帧。人物照片也取自成片，小传依据《Project Acquainted 相关设定》。

替换镜头时，同步修改 `films.js` 里的视频路径、起止点和时长，更新静帧、播放按钮时间及片段标题。影片简介和片长在 `films.js` 中编辑，人物小传在 `index.html`。

## 随附资源

项目级 UI UX Pro Max 位于 `.agents/skills/ui-ux-pro-max/`，该目录内附上游许可证。Barlow Condensed 字体的许可证位于 `media/Barlow-OFL.txt`。

