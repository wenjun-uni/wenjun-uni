# SWT Fieldbook · AI 输出质量评测 / AI quality review

[**在线案例 / Live case**](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/cases/swt/) · **Wenjun** · [项目主页 / Project](https://github.com/wenjun-uni/swt-fieldbook) · [作品集 / Portfolio](https://github.com/wenjun-uni/ops-portfolio) · [双语交互页 / Interactive case](index.html)

## 中文

**决定暂缓上线两种候选提问。** 16 段虚构英文岗位材料共生成 56 份回答。短提问在初始 12 段中每次都产生了英文问句形态，但一次复核发现它遗漏了相互冲突的信息。修订版引用了两处信息，结论仍只采信一方。保留现有入口，先复查冲突处理与结论一致性。

初始 12 段各运行直接提问、12.0 手机模板和短提问一次。随后用修订版补测相同的 12 段，并在 4 段追加材料上比较短版与修订版。基于本地 Ollama Qwen3 4B，每个组合只测一次。各提问的任务范围不同。指标在观察部分结果后拟定，仅用于核对输出格式。追加材料由同一流程编写，不构成独立验证。

## English

**Release decision — hold both candidate prompts.** One short response overlooked conflicting evidence. Its revision quoted both statements but still picked a side. Both passed the formatting checks. Keep the current entry point and review how each conclusion handles conflicts before expanding the rollout.

The study covers 56 outputs from 16 fictional excerpts, with one run per prompt and excerpt pair. The first 12 excerpts were tested with three prompts and revisited with the revision. Four additional excerpts were run with both candidates. The prompt scopes differ. These exploratory checks measure text structure only. The study did not measure student outcomes.

## 核对数值 / Recheck the numbers

| 批次 / Set | 提问 / Prompt | 连续重合 / Overlap ≥4 | 问句形态 / Question ≥4 | 长度中位数 / Median chars |
|---|---|---:|---:|---:|
| 初始 / Initial | 直接 / Plain | 10/12 | 1/12 | 991 |
| 初始 / Initial | 手机 / v12 | 0/12 | 0/12 | 455.5 |
| 初始 / Initial | 短版 / Short | 12/12 | 12/12 | 125.5 |
| 初始补测 / Revisit | 修订 / Revised | 12/12 | 12/12 | 219.5 |
| 追加 / Additional | 短版 / Short | 4/4 | 4/4 | 179 |
| 追加 / Additional | 修订 / Revised | 4/4 | 4/4 | 277 |

[features.json](features.json) 只含数值特征。每个三元组依次为与原文连续重合的最长英文词或数字串项数、以问号结尾的候选片段中最多的英文字母串数、去空白后的回答字符数。前两项分别以 4 为阈值。下载本目录后，在浏览器中打开 `index.html`，或用 Python 3 执行 [recheck.py](recheck.py)。

Each triple in the feature file gives the longest contiguous source match in lowercased ASCII word or digit runs, the largest ASCII word count in a question-shaped fragment and the non-whitespace character count. Use Python 3 to recompute all six rows offline.

```sh
python3 recheck.py
```

公开数据只支持重算汇总。未发布题面、原始输出或评分答案。The release supports aggregate checks only. Raw text is excluded, so the extraction process, qualitative findings and model generation cannot be independently replayed from these files.

The MIT license in this directory covers its original code and documentation only. The parent project and third-party sources keep their existing terms.
