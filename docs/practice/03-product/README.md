# Product Copy Audit · 小家电选型与英文稿核对

[打开选型工作台](https://wenjun-uni.github.io/wenjun-uni/practice/03-product/) · [直接检查英文稿](https://wenjun-uni.github.io/wenjun-uni/practice/03-product/#audit) · [虚构练习数据](sample.json)

**A 2 L jug may only have 1.25 L of usable volume.** This independent UK blender study separates working volume from total capacity, and accessory compatibility from box contents. It includes a buyer response generator and a local tool for comparing two sets of structured product fields.

## 英国市场选型案例

**模拟买家需求**　玻璃主杯，功率至少 800 W，总容量至少 1.8 L，每次处理量至少 1.25 L。下表为 2026 年 12 月 31 日查阅的英国厂商网页记录。不同颜色、后缀、销售市场和生产批次需要单独核对。

| 型号及整机页 | 材质 | 功率 | 总容量 | 有效容量 | 初筛决定 |
|---|---|---:|---:|---:|---|
| [BL5958G0](https://www.tefal.co.uk/Efficient-%26-Reliable-/Blendforce--Blender--800-W--Fast-%26-Smooth-Blending--1-9L-Glass-Jar/p/7211005789?scc=Efficient+%26+Reliable+-+Liquidisers+%26+blenders) | 玻璃 | 800 W | 1.9 L | 1.25 L | 优先核实随箱版本 |
| [BL435840](https://www.tefal.co.uk/Food-%26-Drink-Preparation/Liquidisers-%26-Blenders-/Efficient-%26-Reliable-/Tefal-Blendforce-II-Glass-/p/7211003362) | 玻璃 | 800 W | 1.75 或 2.0 L | 1.25 L | 总容量待厂家确认 |
| [BL420840](https://www.tefal.co.uk/Easy-%26-Quick-LIquidisers-%26-Blenders/Tefal-Blendforce-II-BL420840/p/7211003137?scc=blenders) | 塑料 | 600 W | 2.0 L | 1.25 L | 材质和功率不符 |

**采购判断**　如果买家实际想一次处理 1.5 L，三款都不满足。若采购只要求 1.25 L 有效容量及其他默认条件，优先核实 BL5958G0。产品页与 [MS-654411 玻璃杯配件页](https://www.tefal.co.uk/accessories-store/Glass-jug-for-Blendforce-3/a/7235009555)可交叉确认两种容量。请向业务方索取装箱清单，确认随箱杯号。

**资料冲突**　BL435840 的介绍段落标为 2.0 L，但 Specifications 下的 Jar total capacity 标为 1.75 L。同页明确的有效容量均为 1.25 L。两种总容量会导致不同选型结论，在拿到对应版本规格书前，暂缓对外确认该字段。[XF421000 塑料杯](https://www.tefal.co.uk/accessories-store/Blender-bowl-XF421000/a/7211005038)兼容表同时列出 BL420840 和 BL435840。不能据此推断 BL435840 随箱提供塑料主杯。

**英文澄清样稿**

> Could you confirm the total jug capacity for UK reference BL435840? The overview lists 2.0 L, while the specification table gives 1.75 L. Both indicate a working capacity of 1.25 L. Please share the current specification sheet and packing list with the supplied jug reference.

以上为厂商页面核对。样本覆盖一家厂商的三个型号，未检查实物、现货、价格、销量和市场份额。品牌名称与第三方资料归原权利人所有。项目与厂商无隶属或合作关系。

## 实际使用

下载并解压项目，以新版 Chrome、Edge 或 Safari 打开 `index.html`。运行不需安装软件、账号、密钥或网络。查看厂商原文与在线导航需要网络。

1. 在「需求选型」调整材料、容量和功率。检查推荐原因后复制英文草稿。没有自动发信功能。
2. 在「英文稿核对」先查看三个虚构样例。点击「新建空白批次」，填写双方版本和页码，按模板摘录七个字段。只输入可用于演示或已脱敏的资料。
3. 对照差异回原件复查。保留型号前导零与连字符，容量区分总量与有效量。缺失、待定、重复标签和单位不明记为待核。配件按竖线分隔、忽略顺序，每项数量仍逐字核对。未标注时不要推断缺件。
4. 用 JSON 保存与重新载入，最多 50 组。可下载 CSV 差异表及内部英文复核单。两者保留原始输入，分享前另行核验。编辑保存在当前页面内存中，刷新或关闭前请备份。

本工具仅比较手工录入的结构化字段。它不做 OCR、实物识别或整段语义分析。相符只说明录入值按规则一致，两份资料也可能同时出错。输出尚未经过实际客户验收。

## 复核与下一步

| 虚构任务 | 差异 | 待核 | 相符 | 检查内容 |
|---|---:|---:|---:|---|
| 01 | 5 | 0 | 2 | 型号、有效容量、材质、杯号、配件出错 |
| 02 | 0 | 2 | 5 | 功率未写单位，配置未给杯号 |
| 03 | 0 | 0 | 7 | 不同计量单位、大小写和配件顺序相符 |

可选安装 Node.js 20 或更高版本，在项目目录运行 `node test.mjs`。脚本直接检查页面内的规则、样例和边界条件，无第三方依赖。

下一轮可让两位外贸同事交叉审核难度相近的 A、B 两份新稿。第一位手工审 A、借助工具审 B，第二位反过来。先由另一人锁定标准答案。计时要包含录入、比对与复查，分别记录漏报和误报。若漏掉关键型号或有效容量错误，先修正规则和审查流程，再考虑推广。本轮尚无用户效率或业务改善数据。

## License

[MIT](LICENSE) covers original code and original documentation. Third-party names, source materials and data retain their original terms.
