# 第一条可用的中文回复 · Ollama First Task

[打开中文教程](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/practice/04-local/) · [33 秒实操录屏](first-task.mp4) · [逐次结果](observed.json) · [英文文档改进建议](upstream.md)

**HTTP 200 still left a Chinese-speaking user with an English sentence.** This independent onboarding exercise separates server connectivity from a usable answer. It uses a synthetic meeting reminder and a real local model. No user study or upstream acceptance is claimed.

## 体验

下载解压后，双击 index.html。在手机上可以先演练，再在 Mac 上复制终端指令并检查结果。无需向网页提供密钥或真实工作信息。检查器只核对这道虚构题的部分关键词。最终以原文和人工复核为准。页面没有统计脚本或提交接口，反馈由参与者主动复制给邀请人。

## 本机复测

在本次使用的 Apple 芯片 Mac 上，Ollama 0.40.26 已运行，qwen3:4b 已下载。另用 Python 3.9+ 执行 `python3 check.py`。脚本只连接 127.0.0.1:11434，确认本地模型后按顺序请求三个情景，不安装依赖、不下载模型、不改配置。标准输出为 JSON。终端示范使用默认采样，接口复测固定参数，两者可能产生不同回复。没有测过其他设备的首次安装。

- 有意写错模型标签，得到 404。
- 换成本机安装的完整名称，得到 200，但回复复述英文。
- 保持模型不变，改写要求并调整英文原文位置，得到保留星期和时间的中文提醒。一次尝试不足以比较两种指令的平均效果。

[录屏](first-task.mp4) 通过独立演示界面实际调用本机服务，展示模型列表中本次使用的一行和三次响应。界面由项目自制。点击由浏览器自动执行，间隔为讲解安排，不用于判断速度。内容为无声字幕版。

## 招募与验证

邀请一位已有本地模型的新用户，给出一个新任务，如「The meeting starts at 10 am on Monday. 请写一条中文提醒」。让对方独立找到模型、完成问答、核对结果。主持人只记录是否需要帮助、首个阻碍、能否准确给出周一上午十点，拒绝或未完成单独计数。演练与真机使用分开。遇到找不到模型，先核对名称与服务。能运行但内容错误时，再调整任务说明。

文档建议只针对本机初次使用的说明。英文稿和小补丁已准备好，尚未对外提交。没有收集真实参与者数据。Ollama、Qwen 及其资料归相应权利人所有，仓库不包含模型权重。原创建站代码、脚本与说明采用 MIT 许可。外部资料沿用原条款。

### 参考

[Ollama Quickstart](https://docs.ollama.com/quickstart) · [Mac 安装](https://docs.ollama.com/macos) · [CLI](https://docs.ollama.com/cli) · [Chat](https://docs.ollama.com/api/chat) · [List models](https://docs.ollama.com/api/tags) · [Errors](https://docs.ollama.com/api/errors) · [Qwen3 4B](https://ollama.com/library/qwen3:4b)

## License

[MIT](LICENSE) covers original code and original documentation. Third-party names, source materials and data retain their original terms.
