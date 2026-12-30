const projects = [
 {
  "title": "AXIOM",
  "slug": "axiom-local",
  "cn": "让分支失败两次，观察重试和断点恢复。",
  "en": "Fail a branch twice, then recover from a SQLite checkpoint.",
  "cat": "flow",
  "tags": [
   "workflow-engine",
   "dag",
   "nodejs",
   "sqlite",
   "task-scheduler",
   "javascript"
  ],
  "live": false,
  "rank": 2
 },
 {
  "title": "Swarm OS",
  "slug": "swarm-os",
  "cn": "React 和 Tailwind CSS 多智能体可视化控制台，提供模拟任务、拓扑与实时活动面板。",
  "en": "Follow simulated agent tasks through a React dashboard with a live topology view.",
  "cat": "flow",
  "tags": [
   "react",
   "vite",
   "tailwindcss",
   "dashboard",
   "agent-simulation"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Your North",
  "slug": "your-north",
  "cn": "职业探索与中英文简历工作台原型，通过五轮访谈梳理经历并尝试调整简历。",
  "en": "Explore career paths with a five-step interview and a bilingual résumé editor prototype.",
  "cat": "career",
  "tags": [
   "career-development",
   "resume-builder",
   "react",
   "vite",
   "bilingual"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "CatalogLink",
  "slug": "cataloglink",
  "cn": "从一份商品表走完目录发布、多商品询价与跟进。",
  "en": "Take a CSV product list through publishing, inquiry and follow-up.",
  "cat": "trade",
  "tags": [
   "nextjs",
   "typescript",
   "sqlite",
   "b2b",
   "product-catalog"
  ],
  "live": false,
  "rank": 5
 },
 {
  "title": "Xunmao",
  "slug": "xunmao",
  "cn": "在 Mac 上整理外贸线索，生成英文报价。",
  "en": "Turn export leads into English PDF quotes on macOS.",
  "cat": "trade",
  "tags": [
   "macos",
   "swift",
   "react",
   "typescript",
   "crm",
   "international-trade"
  ],
  "live": false,
  "rank": 4
 },
 {
  "title": "Order Checkup",
  "slug": "order-checkup",
  "cn": "本地 CSV 订单分析工具，生成离线月报、异常行清单和 JSON 摘要。",
  "en": "Audit CSV orders and generate offline HTML reports and JSON summaries with Python.",
  "cat": "trade",
  "tags": [
   "csv",
   "python",
   "data-validation",
   "reporting",
   "ecommerce"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "WeChat Follow-up",
  "slug": "wechat-followup",
  "cn": "浏览器离线客户跟进助手，支持表格导入、去重、状态跟踪和 Excel 备份。",
  "en": "Deduplicate contacts, track follow-ups and back up spreadsheets in a local browser workspace.",
  "cat": "trade",
  "tags": [
   "javascript",
   "offline-first",
   "spreadsheet",
   "crm",
   "contact-management"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Battery Line Twin",
  "slug": "battery-line-twin",
  "cn": "在浏览器里沿着储能电池生产线，查看设备、工艺流程和电芯内部结构。",
  "en": "Inspect a 3D battery line, take a cell apart and compare LFP and NCM materials in a browser.",
  "cat": "world",
  "tags": [
   "threejs",
   "webgl",
   "digital-twin",
   "battery",
   "manufacturing"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "GENESIS",
  "slug": "genesis-globe",
  "cn": "在三维地球上对比历史指标与未来情景。",
  "en": "Compare historical indicators and simulated futures on a 3D globe.",
  "cat": "world",
  "tags": [
   "webgl",
   "data-visualization",
   "simulation",
   "globe",
   "python",
   "javascript"
  ],
  "live": false,
  "rank": 1
 },
 {
  "title": "Timeline 2030",
  "slug": "timeline-2030",
  "cn": "一条可以滚动、播放和回看的未来叙事时间轴，按十二个领域整理情景假设和个人行动建议。",
  "en": "Scroll or play through twelve speculative scenarios and their implications for daily life.",
  "cat": "world",
  "tags": [
   "timeline",
   "storytelling",
   "data-visualization",
   "javascript"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Bilingual Caption Player",
  "slug": "bilingual-caption-player",
  "cn": "把中英文字幕生成为本地视频对照播放器，支持逐句跳转与 macOS 打包。",
  "en": "Compile paired Chinese and English subtitles into a local video player with line-by-line seeking.",
  "cat": "create",
  "tags": [
   "subtitles",
   "language-learning",
   "python",
   "html5-video",
   "offline"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "LivePair",
  "slug": "livepair",
  "cn": "把一段视频与一张封面配成 JPG 和 MOV，并核对实况照片所需的配对标记。",
  "en": "Pair a video and cover image as JPG and MOV files and check their Live Photo metadata on macOS.",
  "cat": "create",
  "tags": [
   "swift",
   "macos",
   "avfoundation",
   "live-photos",
   "imageio"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Vela",
  "slug": "vela-pine-strategies",
  "cn": "三份独立的 Pine Script v6 历史模拟脚本，可在相同参数下比较趋势、均值回归和区间突破。",
  "en": "Compare trend, mean-reversion and breakout rules in three Pine Script v6 strategy examples.",
  "cat": "world",
  "tags": [
   "pine-script",
   "tradingview",
   "backtesting",
   "time-series"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "BuildLens",
  "slug": "buildlens-research",
  "cn": "用 650 条带出处的案例检验一个产品想法。",
  "en": "Test a product idea against 650 examples with sources.",
  "cat": "flow",
  "tags": [
   "product-research",
   "typescript",
   "nodejs",
   "sqlite",
   "local-first"
  ],
  "live": false,
  "rank": 3
 },
 {
  "title": "BuildLens New Tab",
  "slug": "buildlens-new-tab",
  "cn": "BuildLens 浏览器新标签页，用专注计时、案例拆解和可选的首页提醒接续上次任务。",
  "en": "Keep one task in focus in a Chrome new tab with a timer, case notes and optional reminders.",
  "cat": "flow",
  "tags": [
   "chrome-extension",
   "productivity",
   "focus-timer",
   "new-tab",
   "javascript"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "SOMEDAY",
  "slug": "someday-winter-post",
  "cn": "SOMEDAY 冬日来信，用文字和可选录音生成独特的雪花，支持本地拆信、回信、壁纸与静态信件导出。",
  "en": "Turn a letter and an optional voice recording into a snowflake, a wallpaper or an offline letter.",
  "cat": "create",
  "tags": [
   "generative-art",
   "canvas",
   "creative-coding",
   "web-audio",
   "javascript"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "LOOP 08",
  "slug": "loop08-sampler",
  "cn": "八键浏览器采样器，支持自备音视频、十六步编排、本地叠录和 WAV 导出。",
  "en": "Load your own clips into an eight-pad browser sampler, sequence sixteen steps and export WAV.",
  "cat": "create",
  "tags": [
   "web-audio",
   "sampler",
   "sequencer",
   "javascript",
   "audio"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Resume Tailor",
  "slug": "resume-tailor-macos",
  "cn": "SwiftUI 原生的本地简历工作台，提供岗位关键词比对、逐条优化建议与多格式导出。",
  "en": "Compare a résumé with a job description, review suggested edits and export drafts in SwiftUI.",
  "cat": "career",
  "tags": [
   "swiftui",
   "macos",
   "resume-builder",
   "keyword-extraction"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Zhixuan",
  "slug": "zhixuan-job-fit",
  "cn": "职选浏览器侧栏与离线网页，比较岗位方向，标出薪资和职责冲突，管理求职草稿与跟进。",
  "en": "Compare job requirements with three career paths and flag potential conflicts in a browser sidebar.",
  "cat": "career",
  "tags": [
   "chrome-extension",
   "job-search",
   "keyword-matching",
   "javascript"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Job Review Kit",
  "slug": "job-review-kit",
  "cn": "岗位筛选、公司研究、招呼语与投递账本工具，附离线示例。",
  "en": "Build a local job shortlist, draft introductions and check an application ledger with sample data.",
  "cat": "career",
  "tags": [
   "job-search",
   "python",
   "nodejs",
   "workflow",
   "offline-first"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Service Catalog",
  "slug": "service-catalog-demo",
  "cn": "可离线使用的服务站演示，含双栏比较、月年预算、主题切换与本地导出。",
  "en": "Compare fictional service plans side by side and export monthly or annual estimates.",
  "cat": "trade",
  "tags": [
   "javascript",
   "pricing",
   "calculator",
   "service-catalog"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Team Tool Costs",
  "slug": "team-tool-costs",
  "cn": "对比试用前后的工时与成本，提供不发送消息的需求演练。",
  "en": "Compare time and cost before and after a tool trial using fictional team scenarios.",
  "cat": "trade",
  "tags": [
   "cost-analysis",
   "calculator",
   "productivity",
   "javascript"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Business Scenario Lab",
  "slug": "business-scenario-lab",
  "cn": "用虚构数据交互比较四种经营情景的成本、利润和权益。",
  "en": "Adjust four fictional business scenarios and see how costs, profit and ownership change.",
  "cat": "trade",
  "tags": [
   "scenario-analysis",
   "business-modeling",
   "javascript",
   "education"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Speaking Lab",
  "slug": "speaking-lab",
  "cn": "离线英语口语课堂和个人自测，支持计时、双语提示、词卡与测验。",
  "en": "Practice English with timed prompts, vocabulary cards and a bilingual classroom quiz.",
  "cat": "create",
  "tags": [
   "language-learning",
   "flashcards",
   "quiz",
   "offline-first",
   "html"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Offline Note Reader",
  "slug": "offline-note-reader",
  "cn": "由 JSON 生成离线笔记阅读器，支持分组目录和全文检索。",
  "en": "Build a searchable offline notebook from grouped JSON entries with a small Python script.",
  "cat": "create",
  "tags": [
   "python",
   "javascript",
   "offline-first",
   "notes",
   "full-text-search"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "Jobhunt CLI",
  "slug": "jobhunt-local-cli",
  "cn": "Career Ops 的命令行扩展，支持本地简历整理、职位评估和面试准备。",
  "en": "Extend Career Ops with local résumé import, job evaluation and interview drafts using Ollama.",
  "cat": "career",
  "tags": [
   "cli",
   "nodejs",
   "ollama",
   "career-ops",
   "job-search"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Career Ops Local Web",
  "slug": "career-ops-local-web",
  "cn": "为 Career Ops 增加本地 AI 求职工作台、简历解析和岗位跟进功能。",
  "en": "Add local résumé parsing, a job tracker and Ollama-assisted interview preparation to Career Ops.",
  "cat": "career",
  "tags": [
   "typescript",
   "nextjs",
   "ollama",
   "career-ops",
   "job-search"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Contact Sheet Review",
  "slug": "contact-sheet-review",
  "cn": "本地 Excel 联系人去重、授权冲突检查及安全导出。",
  "en": "Find duplicate Excel contacts and conflicting consent records before exporting a review sheet.",
  "cat": "trade",
  "tags": [
   "python",
   "excel",
   "openpyxl",
   "data-quality",
   "deduplication"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Greeting Check",
  "slug": "jitou-greeting-fix",
  "cn": "为本地已有的即投浏览器扩展补上招呼语校验，防止把未生成、生成失败或保存失败误判为成功。",
  "en": "A focused patch for the Jitou browser extension that catches missing or unsaved greeting drafts.",
  "cat": "career",
  "tags": [
   "browser-extension",
   "patch",
   "javascript",
   "validation"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "GoodJob CRM Tools",
  "slug": "goodjob-crm-tools",
  "cn": "为已有 CRM 提供询盘分析、企业信息摘要和报价计算模块，可单独测试报价公式。",
  "en": "Extend GoodJob with inquiry summaries, company research and testable quote calculations.",
  "cat": "trade",
  "tags": [
   "nodejs",
   "express",
   "mysql",
   "crm",
   "quotation"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Learn by Building",
  "slug": "learn-by-building",
  "cn": "在本地工作台上把一个想法拆成需求、架构、可执行任务和验收证据，边实现边学习软件工程。",
  "en": "Turn an idea into requirements, design decisions, tasks and evidence in a local Python workbench.",
  "cat": "flow",
  "tags": [
   "python",
   "sqlite",
   "software-engineering",
   "project-based-learning",
   "local-first"
  ],
  "live": false,
  "rank": 0
 },
 {
  "title": "Nexus Energy",
  "slug": "nexus-energy",
  "cn": "从一条产线走进一颗电芯的内部。",
  "en": "Move from a factory floor to the layers inside a battery cell.",
  "cat": "world",
  "tags": [
   "threejs",
   "webgl",
   "digital-twin",
   "manufacturing",
   "battery"
  ],
  "live": true,
  "rank": 6
 },
 {
  "title": "Stellar Steel",
  "slug": "stellar-steel",
  "cn": "用三维场景浏览炼铁、炼钢的设备布局与工艺节点。",
  "en": "Trace ironmaking and steelmaking equipment through an interactive Three.js plant layout.",
  "cat": "world",
  "tags": [
   "threejs",
   "webgl",
   "digital-twin",
   "steel",
   "manufacturing"
  ],
  "live": true,
  "rank": 0
 },
 {
  "title": "GENESIS Lab",
  "slug": "genesis-lab",
  "cn": "同一主题的三个独立实现，用于比较原生 JavaScript、单页离线版和 TypeScript 工作台的建模与可视化方式。",
  "en": "Compare three implementations of a global simulation across vanilla JavaScript, offline HTML and TypeScript.",
  "cat": "world",
  "tags": [
   "simulation",
   "typescript",
   "javascript",
   "world-bank",
   "data-visualization"
  ],
  "live": false,
  "rank": 0
 }
];
const groups = {"flow": ["本地 AI 与开发工具", "Local AI & development"], "trade": ["外贸与业务工具", "Trade & operations"], "world": ["工业与数据可视化", "Industry & data"], "career": ["求职与职业探索", "Career tools"], "create": ["创作与学习", "Creative tools & learning"]};
