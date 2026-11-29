# styles
- 用途：全局样式表、像素字体定义与 Tailwind CSS 主题配置
- 关键入口：global.css
- 边界/依赖：依赖 @tailwindcss/vite
> 一旦本目录内容变化，请更新本文件

## Files
- home-redesign.css：英文首页的灵魂光谱、答题入口和内容样式，仅由英文首页导入。
- report.css：个人手册的暗色阅读布局、375/430px响应式与浅色A4打印分页；打印时小标题与后续正文一起分页；已移除未渲染的 .ai-result 样式
- global.css：Tailwind 导入、七灵魂色与像素字体主题变量（--font-mono 已覆盖为像素字体）、.pixel-box/.pixel-card/.pixel-card-sub 像素边框体系、打字机与像素滑杆样式、.bg-fx 纯 CSS 动效背景（已替代旧背景视频）
- fonts.css：3 款内嵌 base64 像素字体（Determination Mono / Determination Sans / Skeleton Sans），由 global.css 引入
- report.css：已完成AI手册的打印正文使用纸张全宽，七日练习压缩垂直留白以减少孤立尾页；网页仍沿用原阅读布局。

- 报告打印时反思问题与其笔记区域一起分页，避免笔记提示单独占页。

- 付费PDF不打印特质页的空笔记占位，已填写笔记照常打印；末尾专用笔记页保留。

- 封面不强制另起一页，避免导出仅有页脚的空白首页。
