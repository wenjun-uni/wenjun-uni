# Olist Support Ops · 客服队列回放

[**在线体验 / Live case**](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/cases/olist/)

[交互分析 / Interactive replay](index.html) · [队列数据 / Queue aggregates](replay.csv) · [SQL](replay.sql) · [Portfolio](https://github.com/wenjun-uni/ops-portfolio)

**每天只有 3 个跟进名额，优先里约热内卢州还是圣保罗州？** 用 2018 年 5–6 月的历史记录演练时，里约热内卢州（RJ）入选队列中出现的低分单更多。每天能处理 10 单时，圣保罗州（SP）反超。7 月仅 3 个名额时，SP 也排在前面。

**Which state should get the next support slot?** Rio de Janeiro led the three-slot May–June replay. São Paulo led when capacity rose to ten, and again in July at three. Recheck recent queues before committing staff.

## 复核这个反转 / Reproduce the reversal

每个格子表示随后 30 天获 1–2 星的订单数 / 入选订单数。每州独立应用同一个每日上限，按低分单绝对数量排序。Each cell shows orders with a low rating in the next 30 days divided by selected orders. The ranking uses the count of low-rated orders.

| 触发期间 / Period | 每日名额 / Slots | RJ | SP |
|---|---:|---:|---:|
| May–June 2018 | 3 | **57 / 78** | 48 / 95 |
| May–June 2018 | 10 | 79 / 130 | **85 / 178** |
| July 2018 | 3 | 15 / 20 | **18 / 35** |
| May–June · 仅事后确认送达 / Delivered only | 3 | 40 / 62 | 40 / 79 |

最后一行仅在事后确认送达的订单中重新排队，低分单数量变为平手。现场决策不应依赖这一筛选。

Keeping just eventual deliveries creates a tie on the low-rating count. That check depends on future information and cannot drive a live queue.

## 方法与边界 / Method and limits

- **下单口径**。2018 年上半年有 40,270 单最终送达，3,477 单逾期，2,250 单同时逾期且低分。核对 [SQL](analysis.sql)、[按州汇总](purchases.csv)和[九种阈值组合](thresholds.csv)。
- **行动口径**。预计送达日次日 09:00，检查已交承运商、没有送达记录且还没有评价回复的订单。各州先取最早下单者，余单不转入次日。选完再查看其后 30 天的最后一次评价，缺评价仍留在分母。
- **解释限制**。未记录送达可能来自数据缺失。历史回放不能证明延误导致低分，也无法预测人工联系能挽回多少评价。不同日期窗口存在重叠，避免相加。

For purchase cohorts, keep the latest review in the archive. For the operational replay, check eligibility once at 09:00 on the day after promised delivery, using the timestamps in the source. Prioritize the oldest purchases, with order ID breaking ties. Apply each daily cap independently per state with no rollover. Only then label selected orders using the last review response within 30 days. Missing reviews stay in the denominator. See [queue SQL](replay.sql).

The replay is observational. Missing delivery scans, overlapping windows and the small July sample limit interpretation. No customer was contacted and no intervention effect was measured.

## 本地打开与复算 / Run locally

下载后直接用浏览器打开 `index.html`。交互页内置汇总数据，可离线切换 6 个时间段、5 个容量上限和 2 种口径。Open `index.html` directly for 60 combinations. No installation is needed to explore.

完整复算需要 Python 3.9+、SQLite 3.25+，以及另行取得的 [Olist 原始 ZIP](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)。将压缩包留在仓库外的个人目录。运行下方命令时将参数替换为压缩包路径。脚本会在内存中重算、验证并覆盖三张 CSV。网页显示的是固定快照。

To reproduce the three aggregate CSVs, supply the original Olist ZIP as the argument below. The [loader](load_data.py) uses the Python standard library. It validates the archive against expected counts, then overwrites the CSVs. The HTML embeds a fixed snapshot.

```sh
python3 load_data.py dataset.zip
```

## 数据署名 / Data attribution

Source · [Brazilian E-Commerce Public Dataset by Olist, v2](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). The CSVs and the embedded data are aggregations by state, period, threshold or queue capacity. These derived data retain [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Any software license in this repository applies only to original work. Raw order records, customer data and review text are excluded. This independent study has no affiliation with Olist.

CSV 和网页内嵌数据均为按州、时间、阈值或客服容量计算的衍生汇总，沿用源数据许可。原始订单、客户明细和评价正文未纳入仓库。

## License

Original code and original documentation use the [MIT License](LICENSE). Source materials, names and third-party data retain their own terms. The Olist data extracts and aggregates retain CC BY-NC-SA 4.0.
