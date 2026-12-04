# Abel Chen · Selected Films

陈泽熙的电影作品集，收录《半生》《最后一英里》和《交接》。首页以剧照作为背景，滚动或选择底部片名即可切换作品。每部作品都可展开查看简介与时长。

[打开作品集预览](https://raw.githack.com/cmh214233sudo/abel-chen-film-portfolio/main/index.html)

## 本地预览

直接打开 `index.html`，或在仓库根目录运行 `python -m http.server 8000` 后访问 `http://localhost:8000/`。页面使用原生 HTML、CSS 和 JavaScript，字体与剧照随项目提供。

## 换入一镜到底视频

将可在浏览器中播放的 MP4 放入 `media/`，在 `films.js` 的 `portfolioTake.source` 填写相对路径。将 `cues` 设为三个章节各自的镜头时间，单位为秒，按影片顺序递增。留空时按视频时长等分。视频尚未加载或加载失败时显示剧照。系统启用减少动态效果时，按章节定位静帧。

影片资料、剧照路径和可选的放映链接 `watch` 均在 `films.js` 中编辑。版式、毛玻璃与移动端样式在 `screen.css`，滚动和键盘交互在 `screen.js`。

## 随附资源

项目级 UI UX Pro Max 位于 `.agents/skills/ui-ux-pro-max/`，该目录内附上游许可证。Barlow Condensed 字体的许可证位于 `media/Barlow-OFL.txt`。
