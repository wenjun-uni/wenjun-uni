# AI 任务实测 · AI Task Review

[打开实测报告](https://wenjun-uni.github.io/wenjun-uni/practice/02-ai/) · [使用本机任务日志](https://wenjun-uni.github.io/wenjun-uni/practice/02-ai/#log) · [查看输入](lab/testset.csv) · [核对原始回答](lab/observed.json)

**上次收到了 240 台，下一单就应该报 240 台吗？** 同一封虚构询盘，简短提示让模型留空。加上“先排除历史数字”等业务规则后，模型却填了 240。

This project pairs two prompts on 16 synthetic English emails. One prompt introduced an extra false fill on a past order. Keep human review until the behavior is better understood. The static review page includes an empty local task journal for measuring verification time, rework, cost and incomplete attempts.

## 用上这个项目

1. 下载并解压整个仓库。双击 `index.html`，保留旁边的 `cases.js`、`app.js` 和数据目录。网页只展示已经完成的实验，不会调用模型。打开“逐封核对”，选择“只看有错误的邮件”检查第 05、07、09 封。
2. 在“任务日志”选一件原本就要完成的工作。先约定验收条件，独立核对原文，再记录本次操作及等待、核对、返工的分钟数。未完成也登记。相同任务多次重试合为一条。
3. 做完几次后，按同一任务查看统计并复制匿名汇总。支出只合计已填的增量金额，未知时留空。工时差只比较有实测人工基线且通过验收的任务。失败成本单独体现在全部用时中。不要把不同难度、工具或操作者直接比较。
4. 数据在当前浏览器中，离线文件、不同域名、设备和浏览器可能各有一份。清理或迁移前先导出 JSON。导入只合并新编号，最多 1,000 条、单次 5 MB。导出文件含完整笔记，勿上传或公开。请勿填写私人资料、合同、客户原文、密码或密钥。

## 第一期 · 2026 年 12 月 31 日

**当前取舍**　暂缓采用补充规则的提示自动预填。两个版本都会在多商品和多档价格时误填。业务员先看原句、核对商品与单位，数量不唯一时向对方确认。

| 本地配对实验 | 应追问却填入数量 | 明确数量填对 | 合计答对 |
|---|---:|---:|---:|
| A 简短提示 | 2/8 | 8/8 | 14/16 |
| B 补充业务规则 | 3/8 | 8/8 | 13/16 |

- 8 个主题，各一封预期留空、一封有明确采购数量。只按当前单一询价数量评分，按箱报价取箱数。0 代表留空，无法解析或字段不符合预期算错且另列。每封在两种提示下各跑一次。每四封按 AB、BA、BA、AB 的顺序调用，避免把一组始终放在前面。
- 在运行前写下测试邮件、预期数值和提示。AI 辅助构造与评分，没有独立业务员标注。消息只包含提示与邮件。两版只差一题，不足以证明一般规律，也无法推算线上错误率、成交损失或节约工时。
- Ollama 0.40.26，qwen3:4b，Q4_K_M，温度 0，种子 17。每次 API 响应的内容、结束原因、耗时秒数和 token 计数见[原始记录](lab/observed.json)。请求耗时包含首个请求，不含用户复核时间。未调用付费接口，未计算设备及用电成本。

**下一轮**　优先补历史收货、阶梯比价及多品询价的未见样本。让业务员先标出可确定的数量与单位，再比较“填数字”和“给原文、由人确认”两种流程。误填增加时不自动填入。只有核对时间加返工时间确实下降，才考虑扩大试用。

## 复现

在仓库根目录运行以下命令。只核对保留的输出与输入，使用 Python 3.9+ 标准库，无需安装模型或联网。

```sh
python3 check.py
```

可选的新推理要求本机已经运行 Ollama 且已安装 qwen3:4b。代码仅向本机 127.0.0.1 发送随附虚构输入，不会下载模型或变更系统配置。新推理可能产生不同的结果，会消耗本机资源。将第二条命令中的文件名替换成第一条打印的文件名。

```sh
python3 lab/paired.py
python3 check.py lab/run-YYYYMMDD-HHMMSS.json
```

不带参数时，计分脚本会额外检查网页快照及两组旧实验。带参数时只替换本轮结果，不覆盖随附快照。

## 旧实验及来源

- [寻贸原始提取函数](https://github.com/wenjun-uni/xunmao/blob/bd286f3e1eb18c98f5ce8616f46002e07f3a4d34/ui/quote.tsx#L222-L263)与[随附片段](archive/inquiry/tested-snippet.txt)，见[原 MIT 许可](archive/inquiry/LICENSE)。旧实验用同一份模型输出比较原逻辑和额外的关键词拦截，未修改产品。首批 24 封与关键词设计相关，应空误填由 8/12 降至 2/12。冻结规则后，另一组由不同 AI 构造的 12 封里，误填仍为 4/6。按[逐题记录](archive/inquiry/results.csv)重新计分。[原实验脚本](archive/inquiry/evaluate.mjs)要求 Node.js 22.23.2 及本机模型，在该目录运行会将结果另存为 rerun.json。
- [六行订单的重复测量](archive/order/local_results.json)来自 Wenjun 的本地订单提取实验。一张合成订单换四种格式各运行三次，按行号、商品编号与数量核对，12 次均匹配。只有一张独立订单。若重跑，请在临时目录执行[原脚本](archive/order/local_orders.py)，它会在当前目录写入 local_results.json。
- 三项任务的规则、样本与调用方式不同，请分开解释。没有用户记录、真实买家或原始客户订单。

## License

[MIT](LICENSE) covers original code and original documentation. Third-party names, source materials and data retain their original terms.
