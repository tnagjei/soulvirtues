# data
- 用途：测验题库、灵魂维度属性与多维度计分算法
- 关键入口：questions.ts, souls.ts, scoring.ts, soulDetails.ts, soulDetailsI18n.ts, soulDetailsLocalizedContent.ts, soulComparisonSample.ts, soulComparisons.ts, soulsHub.ts, compareHub.ts
- 边界/依赖：纯 TypeScript 原生实现，无外部依赖
> 一旦本目录内容变化，请更新本文件

## Files
- scoringExample.ts：公开合成回答与当前 computeScores 同源的计分演示、中立参考及五语言说明，不读取用户数据
- paidReport.ts：读取服务器核验的私有报告；testMode 仅来自服务器响应，用于测试报告提示。
- fieldGuide.ts：英文/西语个人手册；复用V2题库/计分/定义，输出真实回答依据、情境演练和七日练习；样例仅供开发预览
- reportDelivery.ts：统一真实分数到报告字段的映射与请求输入校验
- contentEvidence.ts：已核验的社区资料链接、事实/解释边界与五语言35条独立反思示例
- quizSession.ts：题库版本、稳定题号保存/恢复与答案值校验；不把旧数组或无效记录算入新题
- assessmentContent.ts：五语言V2定义、实际情境、反思问题、本特质题目/分数阅读提示、来源方法和FAQ；复用于结果、方法页与详情页；英西语FAQ说明Jaden原版和Deltarune访问边界
- questions.ts：V2 66题五语言文字、56条IPIP官方来源与10条自拟题、稳定题号及每题单一维度
- souls.ts：七种灵魂特质名称、颜色、十六进制色值、代表金句与深度说明
- scoring.ts：网页与验证共用的V2正反向平均分、有效答案校验、中立/缺失/并列/接近结果和本地回答贡献
- soulDetails.ts：七大灵魂特质英文原作证据边界、专属装备、战斗机制、SEO 描述与 deepDive 记录练习（旧人格分析字段不公开渲染）
- soulDetailsI18n.ts：日、西、葡、俄多语言灵魂特质设定、证据边界与标签
- soulDetailsLocalizedContent.ts：四种非英语语言的 28 组物品与性格分析完整正文，含各特质审稿后的 deepDive 记录练习
- soulComparisonSample.ts：决心 vs 毅力样板页五语言对比文案、日文本站名称与原作证据边界、证据等级与复合特质解释
- soulComparisons.ts：6组已审核双特质组合与新增5组五语言对比文案
- soulsHub.ts：/souls/ 汇总页的五语言页面级文案（TDH、导语、小节正文、FAQ、证据边界说明与导航锚文本），与FAQ结构化数据同源且不推断稀有度或人格
- compareHub.ts：/compare/ 汇总页的五语言页面级文案（TDH、导语、使用说明与 CTA）
- paidReport.ts：已购报告的私有访问凭证存取与校验、结账重试保护，以及付款接口响应的边界解析；访问令牌仅存本地并用于向服务端换取订单真实状态
- aiReport.ts：AI结构、七维度、实际最强/最弱题号校验、可见正文提取和按下次重试时间安排阅读页刷新；PDF使用同一份缓存正文。
- soulColorsCopy.ts：英文版 /soul-colors/ 落地页文案与 FAQ 数据源
- soulColorsCopyMeta.ts：灵魂代码到七色 slug 的映射工具
- soulColorsCopyJa.ts：日文版 /ja/soul-colors/ 落地页文案、7色译名与 5 条单源 FAQ 数据
- loveLanguageQuiz.ts：英文版 /love-language-test/ 30 题五点量表题库、独立 0–100 计分函数、本地存档编解码与同源页面/FAQ 文案
