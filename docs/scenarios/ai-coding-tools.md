---
title: AI 编程工具梯子配置指南：Cursor、Claude Code、Copilot 与 Windsurf 完整教程｜梯子TOP榜
description: 2026-2027 深度解决 Cursor、Claude Code CLI、GitHub Copilot 与 Windsurf 连接超时、代码库索引失败、MCP 工具连不上与终端代理配置问题。
---

# AI 编程工具梯子配置指南：Cursor、Claude Code、Copilot 与 Windsurf 完整教程

## 一、直接结论

与在浏览器里使用 ChatGPT 或 Claude 网页版截然不同，使用 **Cursor、Claude Code（CLI）、GitHub Copilot、Windsurf** 以及各类本地 MCP（Model Context Protocol）开发工具时，90% 的“报错连接超时”都不是因为机场节点本身不行，而是因为**桌面端只开启了“系统代理（System Proxy）”却未开启“TUN 模式（虚拟网卡）”**！IDE 内部的语言服务器（LSP）、独立 Node.js/Go 子进程、命令行终端（PowerShell / Zsh / WSL2）以及 Docker 容器默认普遍无视操作系统网页代理设置，直接裸连海外接口从而被阻断。

因此，AI 编程开发者的标准配置方案只有三条：**第一，桌面端必须选用支持 TUN 模式的客户端（首选 Clash Verge Rev 安装 Service Mode 后启用 mixed 栈 TUN，或 v2rayN 以管理员身份启用 TUN）；第二，出口地区严选日本、新加坡或美国固定专线节点（绝对避开香港，且严禁开启自动测速切换 IP）；第三，由于高频代码库索引与 Agent 多轮流式生成消耗稳定长连接，建议选用具备 IEPL/IPLC 专线与 `1x` 倍率的服务商**（如全站主推的 **[边缘节点（EdgeNova）](/brands/bianyuanjiedian)** 或 **[速界](/brands/sujie)**，轻度辅助也可关注 **[可信云](/brands/kexinyun)**）。

## 二、适用人群与阅读价值

本指南面向日常重度使用 AI 辅助编程的软件工程师、全栈开发者、高校计算机专业学生以及正在折腾 MCP 与本地 Agent 工作流的技术人员。如果你正在经历“浏览器能打开 Claude，但终端运行 `claude` 直接超时”“Cursor 提示 `Connection failed` 或无法完成 Codebase Indexing（代码库索引）”“GitHub Copilot 一直转圈提示 TLS 错误”或“WSL2 内部调用 AI 接口全部卡死”，本篇将提供一步到位的网络配置与精准分流策略。

## 三、为什么 AI 编程工具比网页版更容易断连或超时？

从网络工程架构来看，AI 编程工具在本地计算机上的进程拓扑远比单一浏览器标签页复杂：

### 1. 多进程与无视系统代理的运行时环境
当你点击 Cursor 里的 Composer / Agent 面板或 VS Code 里的 Copilot 图标时，真正对外发起 HTTPS/gRPC 请求的往往不是主窗口界面，而是后台启动的 `node`、`python`、`go` 二进制子进程或独立命令行二进制文件（如 `claude` CLI）。这些运行时库（尤其是底层使用自定义 HTTP 客户端、gRPC 或 Rust `reqwest` 的组件）在很多操作系统下默认不读取 Windows 注册表的 WinINET 系统代理或 macOS 的网络偏好设置。

### 2. 高频并发长连接与 Codebase Indexing（代码库向量索引）
当你首次打开一个包含上万个文件的项目时，Cursor 或 Windsurf 会在后台并发切片并上传代码文件摘要至海外向量索引服务器。这个过程会产生大量并发上行 HTTPS 请求；如果机场线路在晚高峰上行丢包率高，或者中转机限制了单用户最大并发连接数，就会表现为“代码库索引进度条永远卡在 12%”或频繁弹出 `Request timed out`。

### 3. 持续数十秒的 SSE / HTTP2 流式代码生成
让 Agent 重构一个跨十几个文件的模块时，客户端与服务器之间需要维持长达一两分钟的流式响应通道。中间任何一次微小的路由器丢包或节点自动切换，都会导致当前代码生成任务功亏一篑并报错中断（详见 [AI 流式输出中断排查](/scenarios/ai-upload-streaming-fix)）。

### 4. 国内代码仓库与海外 AI 接口的混用冲突
开发者在写代码时，经常一边从公司内网 GitLab 或国内 `npmmirror`、`pypi` 镜像站拉取依赖包，一边让 Cursor 调用美国的 Claude/GPT 模型。如果图省事开了“全局代理（Global）”，就会导致国内依赖包下载绕道美国慢如蜗牛、甚至公司内网 Git 直接失联；只有 **TUN 模式 + 精准的规则分流（Rule）** 才能兼顾两头。

## 四、主流 AI 编程工具专属网络与分流配置方案

### 1. 通用底层底座：Clash Verge Rev 开启 TUN 模式（Windows / macOS）
这是解决一切开发工具联网问题的核心前提（详细图文步骤见 [Clash Verge Rev 教程](/tutorials/clash-verge-rev) 与 [TUN 模式原理](/knowledge/tun-mode)）：
1. 打开 Clash Verge Rev → **设置（Settings）** → 点击安装 **服务模式（Service Mode）** 并确认状态变为已启用；
2. 打开 **TUN 模式** 开关（推荐网络栈保持 `mixed`，并开启 `Fake-IP` 防泄漏）；
3. **关键动作**：开启 TUN 后，顺手关闭“系统代理（System Proxy）”开关，并确保全局模式处于 **规则（Rule）**；
4. 在机场策略组中为 AI 工具建立一个独立的手动 **`select` 策略组**，锁定单一稳定的 **日本、新加坡或美国** 专线节点。

### 2. Cursor IDE 专属分流域名与防断配置
Cursor 在登录验证、模型推理与代码库索引时涉及多个核心域名。建议通过配置覆写（Merge）在 `rules` 最顶部明确将这些域名绑定到你的合规 AI 固定节点组（切忌走香港！）：
- `DOMAIN-SUFFIX,cursor.sh,AI-Fixed`
- `DOMAIN-SUFFIX,cursorapi.com,AI-Fixed`
- `DOMAIN-SUFFIX,cursor-cdn.com,AI-Fixed`
- `DOMAIN-SUFFIX,anthropic.com,AI-Fixed`
- `DOMAIN-SUFFIX,openai.com,AI-Fixed`
此外，在 Cursor 客户端自身的设置（`Settings → Network`）中，如果发现 HTTP/2 在某些老旧中转节点下频繁报错 `HTTP2_PING_TIMEOUT` 或 `ConnectError`，可以尝试勾选 Cursor 设置里的 **`Disable HTTP/2`**（强制降级为兼容更稳的 HTTP/1.1），往往能立竿见影地解决代码补全断流怪病！

### 3. Claude Code（CLI 终端工具）配置要点
Anthropic 官方推出的命令行 Agent 工具 `claude` 对 IP 地区与纯净度极其敏感（遵循 [Claude 防封号指南](/scenarios/claude) 的全部纪律）：
- 绝对确保 `api.anthropic.com`、`claude.ai` 与 `statsig.anthropic.com` 全部走美国、日本或新加坡固定专线节点；
- 推荐通过 **TUN 模式** 直接透明接管终端流量；若公司电脑受限无法装服务模式，则在执行 `claude` 前先在当前终端导出代理变量（如 `export HTTPS_PROXY=http://127.0.0.1:7897`）；
- 运行 `claude` 之前，先在同一个终端执行一次 `curl -I https://api.anthropic.com` 验证能秒级返回 HTTP 状态码且未报错，再启动正式任务。

### 4. GitHub Copilot（VS Code / JetBrains）配置要点
- 规则顶部确保包含 `DOMAIN-SUFFIX,github.com,AI-Fixed`、`DOMAIN-SUFFIX,githubcopilot.com,AI-Fixed`、`DOMAIN-SUFFIX,githubusercontent.com,AI-Fixed`；
- 注意部分公司内网代理环境变量或本地 `NODE_TLS_REJECT_UNAUTHORIZED` 配置冲突：如果报错自签名证书错误（`unable to verify the first certificate`），请检查是不是公司安全软件开启了 HTTPS 扫描劫持，或在开发机排查环境变量中的残余旧代理设置。

### 5. WSL2（Windows）与 Docker 容器内的 AI 工具
在 Windows 11 上运行 WSL2（Ubuntu）并在里面安装 Claude Code 或 Python Agent 时：
- 在 Windows 宿主机启用 Clash Verge Rev 的 **TUN 模式**，并在 `%UserProfile%\.wslconfig` 中配置 `networkingMode=mirrored`（Win11 22H2+ 支持镜像网络模式），即可让 WSL2 内部与宿主机共享完美分流通道，无需手动配置复杂的宿主机动态网关 IP。

## 五、流量估算与品牌套餐建议

- **轻度补全与问答（每天 1–2 小时用 Copilot / 网页）**：每月 **`20–40 GB`** 足够。
- **全天重度使用 Cursor Agent / Claude Code 重构大型仓库**：高频的代码上下文上传、索引同步以及连续多轮对话，每月建议预留 **`60–120 GB`** 且必须为 `1x` 倍率计费。
- **推荐方向**：全站主推全线 IEPL 专线与 `1x` 倍率的 **[边缘节点（EdgeNova）](/brands/bianyuanjiedian)**，在晚高峰长代码流式输出与上行索引传输中丢包率控制极佳；同时 **[速界](/brands/sujie)** 与 **[可信云](/brands/kexinyun)** 也适合作为开发者专线备选或对比验证；预算有限的在校学生若只跑轻度 CLI 与补全，可关注 **[快狸](/brands/kuaili)** 入门档。

## 六、常见配置误区与避坑指南

1. **在 Cursor 里勾选了自带代理设置，同时电脑又开着 TUN 模式**：双重转发容易引发本地代理环路或端口解析异常。开启全局 TUN 模式时，保持 IDE 内部代理设置为空（默认直连交给底层网卡接管）是最干净的！
2. **忘记将公司内网 GitLab 与私有镜像源设为 `DIRECT`**：开发者开启 TUN 后如果发现内网代码库突然拉不动，八成是公司私有域名被 Fake-IP 虚拟化或走到了代理兜底。务必在覆写规则顶部添加公司域名 `DIRECT` 并加入 `fake-ip-filter`。
3. **用香港节点登 Cursor 或 Copilot 导致特定模型灰掉不可用**：Cursor 后台调用的模型（尤其是 Claude 3.5/3.7/4 系列与 OpenAI 模型）同样受限于出口地区合规校验，虽然 Cursor 界面能打开，但用香港 IP 发起模型请求极易报错地区受限。始终把 AI 编程域名固定在日/新/美节点。

## 七、实操诊断与常见报错排查

### 1. Cursor 报错 `ConnectError: [unavailable] Connection failed` 或一直转圈
- **第一步**：检查终端/系统是否真正开启了 **TUN 模式**（确认虚拟网卡生效）；
- **第二步**：检查当前固定节点是否不小心切到了香港，切换至日本或美国节点；
- **第三步**：进入 Cursor 设置打开 **`Disable HTTP/2`**（改走 HTTP/1.1）并重启 Cursor，大量代理中转兼容性报错可借此瞬间消除。

### 2. Claude Code CLI 在终端登录授权时，浏览器回调 `localhost` 失败或报超时
- 首次登录 `claude` 会唤起本地浏览器打开 `claude.ai` 授权，授权完成后重定向回本地回环地址 `http://localhost:xxxx`。如果报错回调失败，检查你的代理客户端是否不小心把 `localhost` 或 `127.0.0.1` 劫持进了代理（正常配置会自动绕过本地回环），或者暂时关闭冲突的浏览器安全拦截插件再试。

### 3. 代码库索引（Codebase Indexing）长期卡死不动或报错
- 排查本地是否有其他大流量上传任务占满宽带；
- 在 Clash Verge Rev 连接面板观察 `cursorapi.com` 是否频繁断开重连，尝试切换至上行更稳定的 IEPL 专线节点，并在项目根目录合理配置 `.cursorignore` 排除 `node_modules`、`dist` 与超大二进制日志文件以减少无效上行传输压力。

### 4. MCP（Model Context Protocol）本地工具拉取海外接口失败
- 本地运行的 Python/Node MCP Server 同样运行在命令行子进程中，依赖 **TUN 模式** 接管外网请求。确保 MCP 进程未被本地防火墙拦截，且其调用的目标域名已正确走入代理分流规则。

## 八、典型场景案例分析

### 案例一：全栈开发者修复 Cursor “HTTP/2 超时”与代码补全卡死
一位后端工程师使用 Windows 11 + Clash Verge Rev 开启了 TUN 模式并锁定了日本专线节点，浏览器使用 Claude 网页版飞快，但在 Cursor 里每次让 Agent 修改长文件时，生成到一半总是频繁报 `HTTP/2 stream closed` 错误。

**原因与解决**：部分代理中转节点与 Cursor 底层 Rust/Electron HTTP/2 多路复用帧保活心跳存在微妙兼容冲突。他在 Cursor 设置中搜索 `HTTP/2` 并开启 **`Disable HTTP/2`** 选项后重启编辑器，流式代码生成立即恢复稳定，连续重构几十个文件零中断。

### 案例二：Mac 开发者同时运行公司内网 Docker 镜像与 Claude Code CLI
某工程师在 MacBook Pro 上需要从公司内网 Harbor 仓库拉取镜像（`harbor.corp.local`），同时在 iTerm2 里运行 Claude Code 辅助编写部署脚本。

**解决方案**：在 Clash Verge Rev 中开启 **Service Mode + TUN 模式**，将 `*.corp.local` 加入 `fake-ip-filter` 并在 `rules` 顶部加入 `DOMAIN-SUFFIX,corp.local,DIRECT`，同时将 `anthropic.com` 与 `claude.ai` 绑定至美国固定专线节点。实现了“公司内网极速直连拉镜像 + 终端 AI 稳步美国专线出站”的无感并行。

### 案例三：学生党在学校网络下跑通 GitHub Copilot 与 WSL2
某高校研究生在宿舍校园网环境下使用 VS Code + GitHub Copilot，发现普通校园网不仅拦截 UDP，还经常对非标端口长连接做重置。

**解决方案**：他在 Clash Verge Rev 中避开 Hysteria2 等 UDP 协议，选用标准 TCP 443 端口的 **Trojan** 或 **VLESS-Reality** 日本节点并开启 TUN 模式，同时在 Win11 WSL2 中开启镜像网络模式，彻底打通了 VS Code 与 Linux 子系统内的全套开发工具链。

### 案例四：利用本地 MCP 工具连入海外文档与 GitHub 接口的排障
某开发者在本地配置了多个开源 MCP（Model Context Protocol）服务器辅助 Cursor 检索最新海外技术文档与 Issue，但每次 Agent 调用 MCP 工具时都在本地终端报 `fetch failed`。

**原因与解决**：MCP Server 是由编辑器在后台拉起的独立 Python（`uvx`）或 Node（`npx`）本地进程，默认不读取浏览器代理。确认 Clash Verge Rev 的 **TUN 模式** 已激活并接管系统级流量，同时在日志面板检查 MCP 访问的目标 API 域名未走入错误国内直连后，所有 MCP 工具秒级恢复调用。

### 案例五：为什么新开一个空白项目用 Cursor 飞快，一打开公司大仓库就频繁断流？
大仓库会瞬间触发后台全量代码库向量索引（Codebase Indexing），并发产生数百个上传切片请求。此时只需在项目根目录创建 `.cursorignore` 文件，明确排除 `node_modules`、编译产物 `dist`、测试数据集与大体积日志，同时切换到上行带宽充裕的 IEPL 专线固定节点，索引即可在几分钟内平稳完成。

## 九、常见问题（FAQ）

### 1. 用代理使用 Cursor 或 Copilot，会导致我的公司私有源码被机场看到吗？
现代 AI 编程工具与云端大模型服务器之间全部采用标准 **HTTPS / TLS 端到端加密**通信。机场转发服务器只能看到加密后的乱码数据包和目标域名（如 `api2.cursor.sh`），**无法解密看到你的源代码或提示词内容**。但仍需坚守安全底线：绝不使用破解版客户端，且涉密核心项目务必遵守公司内部信息安全管理规范。

### 2. 开启 TUN 模式后，我本地的 `localhost:3000` 前端调试预览会受影响吗？
**完全不会**。所有正规代理配置都在最底层默认放行 `127.0.0.1`、`localhost` 与局域网网段直连，本地开发服务器调试、热更新（HMR）与数据库连接均在本地毫秒级直连运行，不受 TUN 接管干扰。

### 3. 为什么我在终端设置了 `HTTP_PROXY` 环境变量，有些工具还是连不上？
部分命令行工具只识别大写或小写特定变量（有的认 `https_proxy`，有的认 `ALL_PROXY`），甚至有些 Go/Rust 编译的工具压根忽略环境变量或不支持某些认证格式。这也是为什么开启系统级 **TUN 模式** 是开发者最一劳永逸、兼容性最高解决方案的根本原因。

### 4. 用 Cursor 的时候，需要单独为它的接口设置“全局模式”吗？
不需要！只要按本指南在规则覆写顶部加上 `cursor.sh`、`cursorapi.com`、`anthropic.com` 与 `openai.com` 的规则并开启 TUN 模式，日常保持 **规则（Rule）** 模式即可让国内代码库直连、AI 工具走合规专线，体验远胜全局模式。

### 5. 为什么我刚开启 TUN 模式，VS Code 里的终端还是要重开一个新标签页才生效？
虽然 TUN 是底层虚拟网卡接管，但如果你之前在旧终端窗口里手动残留过错误的 `HTTP_PROXY` 环境变量（或者旧插件缓存了失败的 DNS Socket），重开一个新的终端窗口或重启一次 IDE 即可彻底清空旧会话状态并立即生效。

### 6. 在购买 AI 编程专用机场前，如何实测确认是否适合高强度开发？
先购入入门月付套餐，在工作日晚高峰打开一个中等规模项目跑一次 Cursor Codebase Indexing，同时在终端连续用 `claude` 或 `curl` 请求接口观察是否出现丢包重置或频繁弹出验证，连续验证 3–5 天稳健后再考虑长期续费（详见 [购前核验指南](/guides/pre-purchase-verification)）。

### 7. 为什么在 JetBrains 系列 IDE（IntelliJ IDEA / PyCharm / WebStorm）里使用 AI 插件会报 SSL 握手错误？
JetBrains 桌面端运行在自研的 JVM（Java Virtual Machine）之上，JVM 有自己独立的信任证书库（`cacerts`）和 HTTP 代理读取逻辑，有时不会直接继承系统的部分代理设置。首先确保电脑已开启 **TUN 模式** 让流量在 IP 层透明接管；其次进入 IDE 的 `Settings → Appearance & Behavior → System Settings → HTTP Proxy` 中设为 `No proxy`（若开了 TUN 模式）或 `Auto-detect proxy settings`（仅开系统代理时），避免 JVM 重复代理或错误校验证书。

### 8. 使用 Windsurf（Codeium）或 Zed 编辑器内置 AI 时，需要注意哪些分流域名？
除了常见的 `openai.com` 与 `anthropic.com` 模型接口之外，Windsurf 高度依赖 `codeium.com` 与 `windsurf.com`，而 Zed 则依赖 `zed.dev` 及其云端认证网关。在客户端配置覆写中将这些核心后缀一并纳入你的 `AI-Fixed` 日本/新加坡/美国固定策略组，配合 TUN 模式即可稳定运行，避免出现“编辑器登录不上但网页版 AI 正常”的割裂情况。

### 9. 开发者在本地运行开源大模型工具（如 Ollama 搭配海外前端或 OpenWebUI）时，开 TUN 模式会有冲突吗？
**不会冲突**。本地 Ollama 监听在 `127.0.0.1:11434`，所有正规代理客户端的 TUN 模式在底层路由表都会无条件放行 `127.0.0.1` 与局域网回环流量直连。你可以安心一边在本地跑 Ollama 私有模型，一边通过 TUN 隧道让 Cursor 或网页端无缝连接海外云端模型。

### 10. 团队多人共享同一个企业级办公网时，如何避免因某位同事频繁并发请求导致整组开发 IP 被 AI 平台封控？
最稳妥的工程实践是分散出口节点与固定绑定：不要让团队十个人全部挤在机场订阅的第一个“美国 01”节点上。利用多地区多编号专线服务（如全站主推的 [边缘节点](/brands/bianyuanjiedian)），让不同开发者分别手动锁定在日本 01、日本 02、新加坡 01、新加坡 02、美国 01 等不同编号出口上，既能保证各自 IP 长期固定不跳变，又能避免单 IP 并发密度过高触发风控。

## 十、AI 编程环境安全与隐私合规自检清单

在把 AI 编程工具深度融入日常研发流之前，建议对照以下四条工程安全自检项：
1. **绝不将明文 API Key、机场订阅 Token 或生产数据库密码提交到公共 GitHub 仓库**，建议配置 `.gitignore` 并配合密钥扫描工具；
2. **明确区分个人开源项目与公司涉密业务代码的网络边界**：公司内部私有仓库与内网测试环境域名务必在 `rules` 顶部设为 `DIRECT` 并加入 `fake-ip-filter`；
3. **坚持使用开源正版客户端**：只从 GitHub 官方 Releases 下载 Clash Verge Rev、v2rayN 或 FlClash，防止来历不明的第三方客户端窃取本地开发机环境变量或代码片段；
4. **保持 1x 倍率透明计费认知**：重度 Agent 开发与代码库索引每月可能消耗数十 GB 流量，务必确认所选专线节点为 `1x` 标准倍率。
5. **善用主备双机场订阅防突发维护**：在开发机上提前保存一份主力专线订阅（如边缘节点）与一份低成本小包备用订阅（如快狸），遇到主力入口城市临时割接维护时秒级切换，保障项目交付节点零延误。

## 十一、不同开发语言与运行时代理适配速查

在实际研发过程中，除了全局 TUN 模式外，了解常见开发工具链对代理的读取特性也能帮你快速定位局部联网异常：
- **Git 命令行**：默认忽略系统代理（除非手动 `git config` 或开启 TUN），且走 SSH 端口（22）时常被企业或公共网络屏蔽，可开启 TUN 或改用 `ssh.github.com:443`；
- **Node.js / npm / pnpm / yarn**：`npm` 支持自身 `.npmrc` 配置或环境变量，而 Node 18+ 原生 `fetch` 在部分场景下依然忽略系统代理，开启 TUN 是最省心的做法；
- **Python pip / uv / httpx / requests**：`requests` 支持标准 `HTTPS_PROXY=http://127.0.0.1:7897`，而使用 `ALL_PROXY=socks5://` 时需额外安装 `PySocks`，同样建议直接用 TUN 透明接管；
- **Docker Desktop**：在 Windows WSL2 镜像网络与 macOS 虚拟化下，宿主机开启 TUN 模式即可让容器内部无缝通过规则分流拉取镜像与调用海外接口。
- **JetBrains / Xcode 等传统原生 IDE**：确保开启系统级 TUN 模式并在 IDE 自身网络设置中保持默认无冲突代理（避免双层重复代理），同时把企业私有插件源或内网 Maven/Gradle 仓库设为 `DIRECT` 直连，实现高效协同开发。
- **安全提醒**：任何时候切勿将含个人订阅 Token 的配置文件或 API Key 上传到公共 GitHub 仓库或陌生网盘，分享调试日志前务必做全面脱敏处理；同时避免使用第三方来历不明的魔改 IDE 插件或非官方客户端，防止代码隐私与账号凭证受损。

- **注意**：如需团队多人共享部署或长期高频开发，务必事先核对服务商对同时在线设备数的限制，确保合法合规稳定使用。

## 十、上下游关联知识与专题导航

- [使用场景专题总览](/scenarios/)
- [AI 工具梯子通用选型指南](/scenarios/ai-tools)
- [AI API 与网页版代理差异对比](/scenarios/ai-api-vs-web)
- [Claude 稳定连接与防封号指南](/scenarios/claude)
- [TUN 模式是什么：虚拟网卡与混合栈解析](/knowledge/tun-mode)
- [Clash Verge Rev 使用教程](/tutorials/clash-verge-rev)
- [AI 流式输出中断与卡死排查](/scenarios/ai-upload-streaming-fix)

## 十一、参考资料与核验记录

- Cursor Official Docs — Network Configuration, HTTP/2 Troubleshooting & Firewall Allowlist
- Anthropic Claude Code CLI Documentation — Network & Proxy Setup
- GitHub Docs — Configuring GitHub Copilot in Corporate & Proxy Environments
- **最近实质更新**：2026-12-18（V6.0 深度开发场景指南新建）


**6. 在 Cursor 或 VSCode 中使用远程开发插件（Remote-SSH）连接海外服务器时，需要开着本地梯子吗？**
如果你连接的是海外云厂商（如 AWS、GCP、DigitalOcean）的 SSH 服务器，本地电脑开启代理与 TUN 模式能让 SSH 握手与文件传输更加稳定流畅；但需要注意，一旦成功登录进远程服务器后，你在远程终端里执行的所有命令（如 `apt`、`pip`、`curl`）走的是**那台海外服务器自己的网络**，不再消耗你本地电脑的梯子流量，两者分属不同的物理出口环境。
