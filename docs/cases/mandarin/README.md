# One Stop · 普通话博物馆导览

[**在线体验 / Live case**](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/cases/mandarin/)

[Interactive demo / 互动页面](index.html) · [Decision memo / 双语决策简报](brief.html) · [Portfolio](https://github.com/wenjun-uni/ops-portfolio)

**One exhibition label changes. How much time would a new recording workflow save?** This independent study explores Mandarin audio updates for temporary exhibitions in New York City.

## Decision

Spend up to 12 hours verifying the production bottleneck before building a new tool. Start with approved Mandarin copy, a fluent reviewer and a replaceable audio file. A change of voice provider is unlikely to help when translation or approval accounts for most of the delay.

The [Museum of the City of New York](https://www.mcny.org/accessibility) lists Mandarin audio for a film. The [Museum of Chinese in America](https://mocanyc.org/visit/plan-your-visit/) offers a bilingual guide with audio. These examples establish context only. The [brief](brief.html) examines five public examples and sets out conditions for continuing or stopping.

## Explore the demo

Download the repository and open `index.html` in a browser. No build, account or API key is required.

- **Script** uses an original fictional freight ticket to test a character with two readings across three contexts. Check the place name, weight and reprint mark, as well as the number and unit.
- **Blind review** accepts two authorized local MP3 or WAV files, one from each provider. The facilitator loads both clips and starts a session before handing the device to a listener. Playback and scoring stay in the browser. Export notes locally or reset to clear the session.
- **Staff time** compares total hands-on minutes including setup, retakes, review and delivery. Wait times and actual fees are separate.

| Illustrative six-stop batch | Minutes per stop | Setup | Total minutes |
|---|---:|---:|---:|
| Existing workflow | 24 | 0 | 144 |
| Trial assumption | 12 | 40 | 112 |
| Extra review required | 18 | 40 | 148 |

The same idea can save 32 minutes or take four minutes longer under these assumptions. Neither case is a measured outcome. The demo contains no voice samples and does not synthesize speech. The project has no affiliation with any museum or vendor.

## 中文说明

**建议先验证录音更新是否真的是瓶颈。** 如果等待翻译或审批占用了大部分时间，缩短配音时间未必有助于赶上开幕。研究根据[纽约市文化事务局公开目录](https://www.nyc.gov/site/dcla/cultural-funding/links-to-cultural-institutions.page)定向查看四家机构，另补一家双语导览案例。尚无机构访谈、模型对比实测或采购结果。

下载后打开 `index.html`，点击“中文简报”可查看证据、工时演算和两周验证计划。英文互动页包含三个部分。

1. **原稿校验**。用虚构货运票检查重庆、重量、重印的读音和 10 公斤的数值。导览解说与艺术家本人陈述应分开处理。
2. **匿名审听**。需自备两条获准使用的同稿录音，分别对应 MiniMax 和 ElevenLabs。随机分配 A、B 后隐藏来源，评分结束再揭示。文件只在浏览器里处理。
3. **工时模拟**。按“展点数 × 每站工时 + 批次设置时间”比较。默认 6 站演算节省 32 分钟。若新流程每站改为 18 分钟，则多花 4 分钟。

候选工具的能力依据为 [MiniMax 拼音注音说明](https://platform.minimax.io/docs/api-reference/speech-t2a-http)、[普通话系统音色](https://platform.minimax.io/docs/guides/speech-voice-management)、[ElevenLabs 普通话合成](https://elevenlabs.io/text-to-speech/mandarin-chinese)和[读音控制说明](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)。实际选择仍需在相同稿件、纠错次数和审听标准下验证。

## License

Original code and original documentation use the [MIT License](LICENSE). Source materials, names and third-party data retain their own terms.
