# Soul Virtues Extractor (soulvirtues.org)

- 用途：围绕“Soul Virtues Extractor”核心词及 Undertale/Deltarune 灵魂测验搜索需求构建的高性能 5 语种多语言静态工具站
- 关键入口：src/pages/index.astro, src/pages/ja/index.astro, src/pages/es/index.astro, src/pages/pt/index.astro, src/pages/ru/index.astro, src/pages/es/souls/index.astro, src/components/Quiz.astro, src/components/SoulsHubPage.astro, src/data/soulsHub.ts, src/i18n/index.ts
- 边界/依赖：Node.js, Astro 5, Tailwind CSS 4, Cloudflare Pages 部署

## 项目简介
本项目采用可追溯的 V2 66 题五档自我反思题库（56 题 IPIP 公共领域素材改编＋10 题自行拟定），计算用户在七种灵魂美德（Determination 决心、Bravery 勇气、Justice 正义、Kindness 善良、Patience 耐心、Integrity 正直、Perseverance 毅力）上的独立 0–100 回答刻度（不是人群百分位或已验证心理量表），支持英语、日语、西班牙语、葡萄牙语、俄语 5 种语言版本，并提供纯前端 Canvas 高清分享海报生成功能。

## 评分与结果解释
- 网页与验证共用 src/data/scoring.ts；每题仅对应一维；反向题按6减回答值计分；各维度平均值按100×（均值−1）÷4呈现，去除旧权重与0.6幂曲线。
- 题库版本：2.0-2026-10-02；保存格式以稳定题号和版本校验，五语言共用同浏览器进度，旧题答案不自动迁入。
- 结果区分无明显偏向、缺失、并列与接近；次项需高于中点且无并列才单独显示，百分比不是人群百分位；回答贡献只在浏览器显示。
- Analytics不发送题目、答案、分数、特质结果或建议正文；五个测验首页不加载Clarity，自定义建议走独立反馈入口。
- 单特质和比较页使用可查证社区来源及明确标注的站点反思示例。
- 回归检查：node scripts/verify_scoring.cjs。

## 多语言支持
- 英文（默认）：`/ (https://soulvirtues.org/)`
- 日文（Undertale 官方术语对齐）：`/ja/ (https://soulvirtues.org/ja/)`
- 西文（Undertale 西语术语对齐）：`/es/ (https://soulvirtues.org/es/)`
- 葡文（Undertale 巴西社区术语对齐）：`/pt/ (https://soulvirtues.org/pt/)`
- 俄文（Undertale 俄语社区术语对齐）：`/ru/ (https://soulvirtues.org/ru/)`
- 对比页：6组已审核双特质组合，共30个五语言页面。
- 对比汇总页：/compare/、/ja/compare/、/es/compare/、/pt/compare/、/ru/compare/，共5个页面，列出全部6组对比并附使用说明。
- 七灵魂汇总页：`/souls/`、`/ja/souls/`、`/es/souls/`、`/pt/souls/`、`/ru/souls/`，共5个五语言页面，含七色清单对比表与证据边界说明。
- SEO 关联：5 个语种版本具备自动 `hreflang` 互相指向与 `x-default`，共 89 个可索引页面，另有独立 404 页面。

- 结果展示：免费七分数、答案依据、PNG 与答案回顾先于可选工作簿；购买授权、状态和错误提示覆盖五语言，报告仍只提供英语/西语。
- 内容说明：35 个特质详情页区分游戏事实、社区红魂解释与本站定义，并提供可记录/可复查的两段练习，不渲染旧人格优势清单。
- 方法页：`/method/` 与四个语言版本；逐题列出官方编号、原文、本站改编与方向，说明公开来源、计算和局限；`#worked-example` 使用真实评分函数展示两条合成回答怎样得到七分数及全中立参考。

## 运行与构建命令
- 本地开发：`npm run dev`
- 生产构建：`npm run build`
- 本地预览：`npm run preview`
- V2回归：`node scripts/verify_scoring.cjs`
- 路由/站点地图核验：`npm run audit:seo`
- 本轮内容/结果专项检查：`node scripts/check_adsense_remediation.mjs`
- 交付边界：源码、检查脚本和公开验收记录进入 Git；本轮截图、GSC 原始报错压缩包与构建证据保存在本机 `reports/local-evidence/`，由 `.gitignore` 排除，不再进入 `public/` 或部署产物。
- 报告交付回归：`node scripts/check_report_delivery.cjs`（无需外部 API）
- 比较与题目渲染核验：`node scripts/check_comparison_sample.mjs`、`node scripts/check_quiz_question_loading.mjs`
- SEO Day 15 门禁：`node scripts/seo_day15_review.mjs`（由 LaunchAgent 于 2026-09-01 09:00 运行；额度耗尽时保留 7 天重试窗口）
- SEO Day 30 机会报告：`node scripts/seo_day30_review.mjs`（由 LaunchAgent 于 2026-09-16 09:00 运行；额度耗尽时保留 7 天重试窗口）
- SEO 每周巡检：`node scripts/seo_weekly_watch.mjs`（上线第 60 天后每周一 09:00 运行）

## 部署说明 (Cloudflare Pages)
- 构建命令 (Build Command)：`npm run build`
- 构建输出目录 (Build output directory)：`dist`
- 生产域名：`https://soulvirtues.org`
- 报告交付页 `/success/` 使用编译后的浏览器脚本；`WAFFO_PRIVATE_KEY` 与 AI 密钥保留在 Cloudflare Secrets。生产优先使用 `KIE_API_KEY`（KIE 的 OpenAI 兼容接口），未配置时回退 `DEEPSEEK_API_KEY`。正式密钥决定付款环境；`wrangler.jsonc` 声明专用 `REPORTS_DB` 和验签公钥，Pages 配置不能包含 `account_id`。
- 数据表上线前执行 `wrangler d1 migrations apply soulvirtues-reports --remote`。Waffo 生产回调为 `https://soulvirtues.org/api/waffo-webhook`，事件 `order.completed`、`refund.succeeded`。回调配置与真实扣款验收需分别确认。
- 付款相关回归：`node scripts/check_paid_delivery.cjs`；仅使用临时 SQLite 和签名夹具，不发起真实付款或 AI 请求。

## 个人手册
- 回归：node scripts/check_field_guide.cjs。开发预览 /success/?preview=1（明确标注样例，生产构建不启用），西语加 &lang=es。
- 跳转付款前保存原始回答对应的英文/西语手册快照；确认订单后交付七项解读、14条回答依据、情境演练、七日清单与笔记。私有链接跨设备读取原报告，在线有效期为付款后 30 天。笔记只存本浏览器；原生打印另存为带笔记的 PDF。AI 在已同意的付款确认后由后台队列调用 DeepSeek 解读全部66题；完整PDF使用同一缓存正文，生成前不可标为最终AI交付。旧订单需另行同意。
- Waffo 交易邮件与报告链接分开；用户须在付款后点击 Done 返回并保存 PDF/私有链接。丢失链接后由支持人员核实购买邮箱和订单号，通过 `scripts/recover_paid_report.py` 轮换凭证；支持恢复由人工处理，符合下述邮件条件的新购买可另收报告就绪链接。


## 后台 AI 任务
- workers/report-jobs/ 消费 Cloudflare 原生队列；内部令牌 AI_JOB_TOKEN 分别保存在 Pages 与 Worker Secrets。
- process-ai 复用正式 Pages 的 KIE_API_KEY（回退 DEEPSEEK_API_KEY）；测试数据仅允许指定演示订单，不读取或复制正式密钥。
- HTTP408/429/5xx或网络超时最多6次，重试间隔1/5/15/60/240分钟，由队列按服务器时间恢复；正文不完整最多3次。余额不足、密钥或请求被拒绝时立即停止并提示联系支持。
- 使用0002迁移保存同意与任务状态；旧订单不自动处理原始答案。

新购买在启动付款前检查后台配置和 AI 额度（KIE 调用 `/api/v1/chat/credit`，DeepSeek 调用 `/user/balance`），缺配置或余额不足时不创建新付款。模型任务有限重试，明确显示失败，不使用模板冒充 AI。确认付款后自动生成；网页和 PDF 复用同一份正文。


## 自动对账与报告就绪邮件
- 上线顺序：先给正式/测试D1执行0003迁移，再部署Pages两个项目，最后部署report-jobs。迁移只增加字段/表；回退代码无需删除表。
- report-jobs每5分钟检查新订单，旧待付款/已付款订单每小时复查，最多20单/轮；支付查询失败保留下次重试，无法确认的订单不会被伪造为paid。
- 报告ready后可由Cloudflare Email Sending发送领取链接，正文不含答案/分数，不附PDF；用户打开链接后保存PDF。需要验证发送域名、send_email绑定和MAIL_LINK_KEY。REPORT_EMAIL_START_AT只允许新付款，避免历史订单群发；测试邮件仅给MAIL_TEST_RECIPIENT且只处理批准的测试订单。
- report_emails.sent表示发送服务已接受，不保证入箱；uncertain表示服务可能接受但本地未确认，不能自动重发。运营需查看Cloudflare邮件活动日志。回调退款或支持轮换凭证后旧邮件链接失效。
- 验证：node scripts/check_delivery_maintenance.cjs；仅本地夹具，不付款、不发送真实邮件。
