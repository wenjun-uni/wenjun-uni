# AI Feedback Lab · 汇总失败后，还能看到什么？

[**在线体验 / Live case**](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/cases/feedback/)

[研究页 / Case study](index.html) · [双语交互原型 / Prototype](prototype.html) · [分类数据 / Issue labels](issues.csv) · [Portfolio](https://github.com/wenjun-uni/ops-portfolio)

**70 条公开问题帖，8 条包含同一报错，2 种补救路径。** LLM Council 先让多个模型作答、互评，再输出汇总。若最后一步出错，用户需要知道哪些内容仍可查看、哪些结论尚未生成。

## 产品决策

| 现场状态 | 建议动作 | 验收方式 |
|---|---|---|
| 已有回答和互评 | 保留查看入口，明确缺少最终结论 | 30 秒内找到已有结果，并能说出还缺什么 |
| 没有可用回答 | 给出服务状态、模型可用性和错误记录检查项 | 能选择一项合理检查，避免盲目重试 |

原型中可切换两种状态、现有流程的简化模拟和候选设计。试用模式会隐藏解释和验收标准。所有回答都是为演示编写的虚构内容。尚未进行真人测试，也没有改动上游应用。

## 样本与核查

从 [LLM Council 公开记录](https://github.com/karpathy/llm-council/issues)按创建时间升序读取前两页，每页 100 条。排除 130 条拉取请求，保留 2025 年 11 月 23 日至 2026 年 4 月 7 日的 70 个问题帖。标题或正文含 `Unable to generate final synthesis` 的帖子归入汇总报错，匹配忽略大小写。其他主题由 AI 辅助分类，每帖一个主类。

| API 分页 | 问题帖数 | 报错命中 | 可回查的例子 |
|---|---:|---:|---|
| A | 40 | 6 | [#62](https://github.com/karpathy/llm-council/issues/62) 指出通用提示掩盖底层问题 |
| B | 30 | 2 | [#113](https://github.com/karpathy/llm-council/issues/113) 与 [#156](https://github.com/karpathy/llm-council/issues/156) 出现同一提示 |

这组记录缺乏总请求量、独立用户数和故障日志。重复报告可能来自同一人，关闭状态也不保证问题已修复。无法从样本估计使用者的失败概率或认定共同根因。参照[汇总逻辑](https://github.com/karpathy/llm-council/blob/main/backend/council.py)和[分阶段界面](https://github.com/karpathy/llm-council/blob/main/frontend/src/components/ChatInterface.jsx)。

## 打开与复核

下载仓库后直接用浏览器打开 `index.html`。页面离线可操作，无需密钥或安装依赖。另可运行以下只读脚本，对照公开接口的当前结果与本地快照。它会连接 GitHub，只输出编号和差异。公开内容可能更新，也可能遇到未登录访问频率限制。

```sh
python3 recheck.py
```

## English

**What can a user recover after the final synthesis fails?** Eight of 70 public issue reports contained the same message. The data supports investigating recovery, while the underlying causes and actual failure rate remain unknown.

1. Open `index.html` locally to filter both batches. The [CSV](issues.csv) contains identifiers, source links, labels and short notes. It excludes raw posts, usernames and credentials.
2. Choose **English prototype**. Switch between partial and empty results, then compare the simplified original flow with the proposal. Earlier results are already accessible in the upstream interface. This study tests a clearer route back to them.
3. In a future test, show each person one condition. Measure whether they can identify a valid next action in 30 seconds and whether they mistake intermediate answers for a final decision.

The optional Python 3 script compares the snapshot with public GitHub data. This is an independent AI-assisted case study. No live model calls, measured UX improvements or affiliation with the project are implied.

## License

Original code and original documentation use the [MIT License](LICENSE). Source materials, names and third-party data retain their own terms.
