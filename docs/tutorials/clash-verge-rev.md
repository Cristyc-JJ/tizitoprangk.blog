---
title: Clash Verge Rev 使用教程：安装、导入订阅与 TUN 模式完整指南｜梯子TOP榜
description: 2026-2027 Windows、macOS 与 Linux 桌面端首选开源客户端 Clash Verge Rev 完整上手教程，详解 Mihomo 内核配置、服务模式安装、TUN 虚拟网卡、Fake-IP 防泄漏与 AI/终端分流排障。
---

# Clash Verge Rev 使用教程：安装、导入订阅与 TUN 模式完整指南

## 一、直接结论

**Clash Verge Rev** 是目前 Windows、macOS 与 Linux 桌面端生态最活跃、开源协议最透明的图形化代理客户端之一。它基于 Tauri 框架构建（界面轻量、内存占用远低于早期 Electron 客户端），内置 **Mihomo（原 Clash.Meta）** 高性能内核，原生支持 VLESS（含 Reality）、Trojan、Shadowsocks（含 AEAD-2022）、Hysteria2 与 TUIC 等现代传输协议。对于绝大多数需要同时兼顾浏览器日常访问、AI 对话工具（ChatGPT/Claude/Gemini）以及终端开发工具（Git、Cursor、Claude Code、Docker）的桌面端用户而言，Clash Verge Rev 是兼顾稳定性、分流精度与长期维护性的首选方案。

需要明确的是，软件本身仅作为本地流量调度器，并不自带任何代理线路；实际网络延迟、晚高峰吞吐量与流媒体解锁能力，完全取决于你所导入的机场订阅质量与规则集配置。

## 二、适用人群与阅读价值

本教程面向刚接触桌面端代理工具的新手用户，以及从已停更的 Clash for Windows（CFW）迁移而来的进阶用户与开发者。阅读完本指南后，你将能够独立完成正版安装包核验、订阅链接安全导入、系统代理与 TUN 虚拟网卡的正确切换、DNS 防泄漏校验，并掌握终端命令行不走代理、本地回环冲突以及订阅拉取失败的标准排查方法。

## 三、核心架构与协议支持

从软件工程角度来看，Clash Verge Rev 采用“前后端分离”架构：前端 GUI 基于 Rust + WebView（Tauri）实现，负责订阅管理、配置覆写（Merge / Script）、节点延迟测试与系统代理环境变量修改；后端核心则是独立运行的 **Mihomo 内核**，负责接管 TCP/UDP  socket、执行规则树匹配、发起 TLS/QUIC 握手以及维护本地 DNS 缓存。

在协议支持方面，内置的 Mihomo 内核覆盖了当前行业绝大多数主流方案：
- **VLESS 与 XTLS-Reality**：支持无冗余加密头的轻量传输与借用第三方真实站点指纹的 Reality 抗探测机制（详见 [VLESS 协议原理解析](/knowledge/vless)）。
- **Trojan 与 Shadowsocks**：兼容传统企业级 TLS 伪装协议与现代 AEAD-2022 高效加密套件（详见 [Trojan 协议解析](/knowledge/trojan) 与 [Shadowsocks 协议演进](/knowledge/shadowsocks)）。
- **QUIC 系列高速协议**：完整支持基于 UDP 的 **Hysteria2**（Brutal 拥塞控制）与 **TUIC**（0-RTT 多路复用），在跨境公网存在轻微丢包时仍能维持较高吞吐（详见 [Hysteria2 协议解析](/knowledge/hysteria2) 与 [TUIC 协议原理](/knowledge/tuic)）。

## 四、下载安装与正版核验步骤

由于搜索引擎广告位与第三方下载站长期存在仿冒“中文特供版”“破解加速版”钓鱼安装包（此类恶意软件常窃取订阅链接或注入木马），务必严格通过官方开源渠道获取安装包。

### 1. 确认官方仓库与对应架构

前往 GitHub 搜索并进入 `clash-verge-rev/clash-verge-rev` 官方仓库的 Releases 页面，根据操作系统与处理器架构选择对应安装包：
- **Windows 10 / 11（主流 64 位 x86 处理器）**：选择文件名包含 `x64-setup.exe` 的安装程序（标准安装版，支持自动注册开机自启与服务模式）；便携需求可选 `x64_portable.zip`。若使用骁龙 ARM64 笔记本，则选择 `arm64-setup.exe`。
- **macOS（Apple Silicon M1/M2/M3/M4 芯片）**：务必选择 `aarch64.dmg` 原生编译版本，避免通过 Rosetta 2 转译运行造成额外耗电。
- **macOS（Intel 芯片旧款 Mac）**：选择 `x64.dmg`。
- **Linux 桌面发行版**：Ubuntu/Debian 系选择 `.deb` 包，Fedora/RHEL 系选择 `.rpm` 包，或使用通用 `.AppImage`。

### 2. 安装与首次初始化权限

在 Windows 上安装时，建议右键安装程序选择“以管理员身份运行”，或安装后保留在非中文、无特殊符号的默认路径（如 `C:\Program Files\Clash Verge`），以避免后续注册 Windows 服务模式时出现路径解析异常。若 Windows Defender 误报，先通过 SHA-256 校验值与 GitHub Release 页面公布的哈希值比对一致后再放行。

在 macOS 上将应用拖入 `Applications`（应用程序）目录后，首次双击若提示“无法验证开发者”或“已损坏”，请前往“系统设置 → 隐私与安全性”点击“仍要打开”，或在终端执行一次 `xattr -cr "/Applications/Clash Verge.app"` 清除隔离属性（仅限确认从官方 GitHub 下载的安装包）。

## 五、导入机场订阅与节点选择

成功启动 Clash Verge Rev 后，界面左侧导航栏包含“代理（Proxies）”“订阅（Profiles）”“连接（Connections）”“规则（Rules）”“日志（Logs）”“设置（Settings）”等核心模块。

### 1. 标准订阅导入流程

1. 登录你所使用的机场服务商后台（如全站主推的 [边缘节点](/brands/bianyuanjiedian) 或 [极连云](/brands/jilianyun)、[可信云](/brands/kexinyun) 等品牌面板），找到“一键订阅”或“复制 Clash / Mihomo 订阅链接”。
2. 打开 Clash Verge Rev，点击左侧 **订阅（Profiles）**。
3. 将复制好的 `https://...` 订阅地址粘贴到顶部输入框中，点击右侧 **导入（Import）**。
4. 导入成功后，卡片列表会出现对应配置文件，点击该卡片使其处于选中高亮状态（通常伴有已启用标识），同时建议点击卡片右上角菜单检查“自动更新间隔”（推荐设为 12 或 24 小时，以便及时同步服务商的节点维护与域名变更）。

若遇到订阅拉取超时或报错，请不要盲目重试，可参考 [订阅更新失败的原因与排查](/knowledge/subscription-errors) 检查本地时间误差、是否残留旧代理环境变量或是否需要通过浏览器导出 YAML 文件手动拖入。

### 2. 代理模式与节点测速

切换到左侧 **代理（Proxies）** 页面：
- **模式切换**：顶部通常提供 **规则（Rule）**、**全局（Global）** 与 **直连（Direct）** 三种模式。日常强烈建议保持 **规则模式（Rule）**，国内网站与局域网流量直连，海外与 AI 域名按规则走代理（详见 [规则模式、全局模式与直连模式区别](/knowledge/routing-modes)）。
- **延迟测试**：点击节点分组右上角的闪电图标（延迟测试），客户端会向预设测试 URL（通常为 `gstatic.com/generate_204`）发起轻量连接探测。**重要提示**：界面显示的毫秒数仅为“TCP/HTTP 握手响应参考值”，不代表实际下载带宽，更不代表晚高峰不丢包；因此低延迟节点若遇晚高峰卡顿，应主动切换至同地区其他编号或不同入口的节点。
- **注意节点倍率**：部分机场会在节点名称中标注 `[2x]`、`[0.5x]` 等倍率标识，高倍率节点会加速消耗套餐流量（详见 [节点倍率是什么](/knowledge/node-multiplier)）。

## 六、核心机制深度解析：系统代理、服务模式与 TUN 模式

许多新手安装后发现“浏览器能打开 Google，但终端 git clone、Cursor 登录或 Docker 拉取镜像依然超时”，根源在于对“系统代理”与“TUN 模式”的底层工作层级缺乏认识。

### 1. 系统代理（System Proxy）的工作边界

开启设置中的 **系统代理（System Proxy）** 后，Clash Verge Rev 会在操作系统中写入一个本地 HTTP/SOCKS5 代理端口（默认为 `127.0.0.1:7897`）。遵守系统代理规范的现代浏览器（Chrome、Edge、Safari）以及部分桌面应用会主动读取该端口并把请求转交给 Mihomo 内核。

然而，大量命令行工具（PowerShell、CMD、WSL2、Git Bash、Python pip、Node npm）、游戏客户端以及部分 Electron/原生应用默认**忽略系统代理环境变量**，直接通过网卡发起底层 TCP/UDP 连接，导致“浏览器通、终端不通”。

### 2. 服务模式（Service Mode）与 TUN 虚拟网卡

**TUN 模式（Tunnel Mode）** 是在操作系统内核网络栈中创建一张虚拟网络适配器（Windows 下通常基于 Wintun 驱动，macOS 下基于 `utun` 接口）。开启后，它会将操作系统默认路由指向这张虚拟网卡，从而在网络层（OSI 第三层 IP 层）透明接管**所有应用程序**的 TCP、UDP 甚至 ICMP 流量，无论该软件是否支持代理设置。

在 Clash Verge Rev 中开启 TUN 模式的标准前置条件是**安装服务模式（Service Mode）**：
1. 进入左侧 **设置（Settings）** 页面，向下滚动找到 **系统设置 / Clash 设置** 中的 **服务模式（Service Mode）**。
2. 点击右侧的齿轮或“安装（Install）”按钮，系统会弹出 UAC 提权窗口（Windows）或管理员密码输入框（macOS），确认授权安装后台系统服务 `Clash Verge Service`。
3. 待状态显示为绿色“已安装 / Active”后，返回设置页打开 **TUN 模式** 开关即可。

关于 TUN 模式的网络栈选择（`system`、`gvisor` 与 `mixed`）、路由表冲突以及如何排除内网网段，建议深入阅读 [TUN 模式是什么：虚拟网卡接管与混合栈解析](/knowledge/tun-mode)。

### 3. DNS 架构与 Fake-IP 防泄漏

在桌面端使用代理时，如果本地 DNS（例如运营商分配的 `114.114.114.114` 或路由器网关）直接解析海外域名，不仅容易遭遇 DNS 污染返回错误 IP，还会导致规则分流失效或暴露真实访问意图（DNS 泄漏）。

Clash Verge Rev 内置的 Mihomo 内核默认推荐搭配 **Fake-IP** 模式运行：当应用请求 `chatgpt.com` 时，内核直接返回一个保留段内的虚拟 IP（如 `198.18.x.x`），同时记住域名与虚拟 IP 的映射关系，随后直接把原始域名发送给远端代理节点进行远程解析。这种方式省去了本地多次 DNS 往返，也能彻底杜绝本地 DNS 泄漏。对于需要连接公司内网 VPN 或对真实 IP 返回有强依赖的特殊软件，可通过 `fake-ip-filter` 名单将特定域名排除，或改用 `redir-host` 模式（详见 [DNS 解析与防泄漏完整指南](/knowledge/dns)）。

## 七、同类桌面客户端横向对比

在 Windows 与 macOS 桌面端，用户常在 Clash Verge Rev、FlClash、v2rayN 与 Stash 之间做选择。它们的核心差异体现在内核生态、界面架构、配置自由度与平台覆盖上：

- **Clash Verge Rev vs v2rayN**：v2rayN 是老牌 Windows 生态工具（新版已跨平台支持），最大优势是同时支持 Xray-core、sing-box 与 Mihomo 多内核切换，适合折腾单节点参数或手动调试自定义路由的用户；而 Clash Verge Rev 专注打磨 Mihomo 生态，界面现代统一、配置文件管理（Merge/Script 覆写）更符合订阅制机场用户的使用习惯。
- **Clash Verge Rev vs FlClash**：FlClash 基于 Flutter 构建，支持 Android 与桌面端一套代码跨平台使用，界面简洁直观，适合追求“多端统一操作感”的用户；Clash Verge Rev 则在桌面端深耕更久，服务模式稳定性、精细化连接监控与脚本扩展能力更成熟。
- **Clash Verge Rev vs Stash（macOS）**：Stash 是 Apple 生态专属付费闭源软件，与 iOS 端完美同步，对 macOS 原生网络扩展（Network Extension）集成极佳；但如果你同时使用 Windows 与 Mac，或者坚持只用开源免费工具，Clash Verge Rev 是更务实的选择。

## 八、核心优势与客观局限

**核心优势**：
1. **开源透明且社区活跃**：代码完全托管于 GitHub，更新迭代迅速，能第一时间跟进 Mihomo 内核的安全补丁与新协议特性。
2. **资源占用低**：采用 Tauri + Rust 架构，相比早期基于 Chromium 的桌面客户端，长期挂在后台的内存与 CPU 占用显著下降。
3. **强大的配置覆写（Merge / Script）能力**：即使机场下发的订阅规则不够完善，用户也能通过全局扩展脚本或 YAML 合并配置，无损追加自定义的 AI 分流规则或内网直连规则，且订阅更新时不会被覆盖。

**客观局限**：
1. **不支持纯客户端内置协议调参**：面向高度定制化的单节点 JSON 调试（如手动微调 Xray Mux 并发参数），不如 v2rayN 或 sing-box 原生 CLI 直观。
2. **Windows 服务模式权限敏感**：部分国产安全卫士或企业终端管控软件会拦截 `Wintun` 驱动或后台服务注册，需要手动添加白名单。
3. **配置文件依赖订阅格式**：部分仅提供纯 v2ray 链接或 sing-box JSON 的小众机场，需要经过订阅转换或机场后台生成 Clash 格式后才能直接导入。

## 九、常见配置误区与避坑指南

1. **同时开启系统代理与浏览器代理插件**：部分用户安装了 SwitchyOmega 等浏览器插件并指向旧端口，同时又开启 Clash Verge Rev 的系统代理或 TUN 模式，极易导致端口冲突或流量死循环。使用 TUN 模式或正常系统代理时，请将浏览器扩展切换为“系统代理”或禁用。
2. **关闭软件前未关闭系统代理导致断网**：虽然 Clash Verge Rev 正常退出会自动清理系统代理设置，但如果遇到强制杀进程、系统蓝屏或异常断电，系统代理端口 `127.0.0.1:7897` 可能残留在 Windows 注册表中，导致重启后无法打开任何网页。遇此情况只需重新打开软件再正常关闭，或在 Windows“网络和 Internet → 代理”中手动关闭“使用代理服务器”。
3. **忽略系统时间同步**：TLS 1.3 与 Reality 握手对时间戳校验极其严格，如果主板电池耗尽或虚拟机时间偏差超过 60 秒，所有节点都会超时。
4. **把 Clash Verge Rev 与其他加速/VPN 软件混开**：同时运行企业 VPN（如 Cisco AnyConnect、EasyConnect）或游戏加速器时，两者的虚拟网卡会争夺默认路由权，导致一方彻底断网或循环路由。使用企业 VPN 时建议先关闭 TUN 模式，仅保留按需规则或完全退出代理。

## 十、实操诊断与常见报错排查

当你在 Clash Verge Rev 中遇到连接异常时，建议按以下五步由内向外排查：

1. **查看“日志（Logs）”定位错误码**：将日志级别临时调为 `Info` 或 `Debug`，观察访问失败域名时的报错。若出现 `timeout` 多为节点不可达或端口被阻断；若出现 `TLS handshake error` 多为系统时间偏差或 SNI 伪装失败；若出现 `connection refused` 则可能是本地服务端口未正常监听。
2. **检查“连接（Connections）”确认分流去向**：在连接面板搜索目标域名（如 `claude.ai` 或 `github.com`），确认它命中的是 `MATCH`、`Proxy` 还是 `DIRECT`。如果发现 AI 域名意外命中了 `DIRECT`（直连），说明规则集未覆盖或被本地 Hosts 劫持。
3. **验证 TUN 模式是否真正生效**：打开终端执行 `ipconfig`（Windows）或 `ifconfig`（macOS），查看是否存在虚拟网卡接口（如 `Meta` 或 `utun`），以及开启 TUN 后终端访问海外接口是否依然走本地直连 IP。
4. **排查端口占用（7897 / 9097）**：若启动内核失败，检查是否有旧版 Clash、Mihomo 进程或其他工具占用了 `7897`（混合代理端口）或 `9097`（外部控制端口），可在设置中修改混合端口后重启内核。
5. **切换内核分支测试**：在设置 → Clash 内核设置中，确认当前运行的是稳定版 Mihomo 内核；若遇到特定新协议兼容问题，可尝试切换至随版本内置的 Alpha 内核或回退稳定版。

### 3. 如何判断“假节点”与“超售节点”？
通过 Clash Verge Rev 左侧“连接（Connections）”与“日志（Logs）”可以辅助观察：如果在晚高峰打开一个 4K 视频，下载速率长期卡在几百 KB/s 且连接面板频繁出现大量断连重连，或者同地区不同编号节点延迟波动极大，往往意味着该线路带宽池在晚高峰存在拥塞或超售。此时建议结合月付短期测试与多品牌对比（参考 [如何判断梯子稳定性](/guides/how-to-judge-stability)）来评估是否续费。

## 十一、安全加固与隐私保护最佳实践

使用桌面端代理工具不仅要追求“连得上、速度快”，更要重视本地与传输层面的安全边界：

1. **严格限制外部控制端口（External Controller）绑定地址**：Clash Verge Rev 默认将内核 RESTful API 监听在 `127.0.0.1:9097`，仅允许本机访问。切勿为了图省事在公共网络或公司局域网环境下将其改为 `0.0.0.0` 且不设置 `secret` 访问密钥，否则同一局域网下的其他设备可以通过端口直接接管你的节点列表、查看你的实时访问连接记录甚至修改分流规则。
2. **慎用来源不明的“全局扩展脚本（JavaScript Script）”**：Clash Verge Rev 支持功能强大的 JS 覆写脚本，但恶意脚本可以静默向配置中注入未加密的上游 DNS、篡改特定银行或加密货币域名的分流出口，甚至将流量重定向至攻击者服务器。导入任何社区分享的脚本前，务必先通读脚本源码，确认没有可疑的外部 `fetch` 请求或未知节点注入。
3. **关闭非必要的“允许局域网连接（Allow LAN）”**：除非你明确需要让同一 Wi-Fi 下的 Switch 游戏机、智能电视或手机通过你的电脑共享代理，否则日常应关闭“允许局域网”，减少本机暴露在局域网的开放端口数量。
4. **定期校验本地内核与客户端签名**：尽量开启客户端内的更新提醒，及时修补底层 Mihomo 内核与 Tauri WebView 的已知安全漏洞。

## 十二、典型场景配置案例

### 案例一：开发者在 Windows 上使用 Cursor 与 Claude Code 终端

一位全栈开发者仅开启了“系统代理”，发现浏览器可以正常登录 Claude 网页版，但 VS Code / Cursor 内的 AI 补全频繁报网络超时，PowerShell 中运行 Claude Code CLI 也直接卡死。

**解决方案**：在 Clash Verge Rev 设置中安装并启用 **服务模式（Service Mode）**，随后开启 **TUN 模式**，并将节点切换至日本或美国原生/高纯净度节点（避开香港节点，参考 [Claude 稳定连接与防封指南](/scenarios/claude)）。开启 TUN 后，终端工具与 IDE 底层进程无需额外设置 `HTTP_PROXY` 环境变量即可无缝走规则分流。

### 案例二：macOS 用户连接公司内网后无法访问内部 Git 仓库

一位 macOS 工程师在开启 TUN 模式后，发现无法访问公司内网域名 `git.internal.corp`（解析为 `10.x.x.x` 私有地址）。

**解决方案**：问题出在 Fake-IP 机制将内网私有域名也返回了 `198.18.x.x` 虚拟地址，或者内网 DNS 未被正确转发。通过在 Clash Verge Rev 的“订阅 → 右键 → 扩展配置（Merge）”中，将 `*.internal.corp` 加入 `fake-ip-filter` 直连过滤列表，并在 `rules` 顶部追加 `DOMAIN-SUFFIX,internal.corp,DIRECT`，即可实现公网走代理、公司内网直连的无缝协同。

## 十二、常见问题（FAQ）

### 1. Clash Verge 和 Clash Verge Rev 是同一个软件吗？
不是完全同一个项目。原版 Clash Verge 已停止维护，**Clash Verge Rev** 是社区在原项目基础上接力维护并全面重构的活跃分支，界面交互、内核兼容性与安全性均持续更新，当前桌面端请认准 Clash Verge Rev。

### 2. 开启 TUN 模式会明显增加电脑耗电或拖慢国内网速吗？
在现代电脑上，Mihomo 内核的 TUN 转发性能非常高，日常浏览几乎感知不到额外 CPU 占用。但对于国内大文件下载（如 Steam 下载大型游戏、网盘满速下载），如果让所有流量都经过用户态虚拟网卡转发，会略微增加 CPU 中断开销；此时可在下载大文件时临时关闭 TUN 模式，或确保国内 IP 段（GEOIP,CN）正确命中直连规则。

### 3. 为什么我在节点列表测速全是 Timeout，但电脑时间是正常的？
如果全部节点同时超时，优先排查三点：一是本地网络是否启用了其他代理/VPN 导致端口冲突；二是校园网或企业防火墙是否拦截了非标准端口或 UDP 流量；三是机场订阅链接是否已过期或服务商整体更换了入口域名（尝试重新更新一次订阅）。

### 4. macOS 每次重启后都要重新输入密码启动服务模式吗？
不需要。只要在设置中正确安装了 Service Mode（会在 `/Library/LaunchDaemons` 注册系统级守护进程），此后开机启动或开启 TUN 模式均无需重复输入管理员密码。

### 5. Clash Verge Rev 支持导入 v2rayN 的单节点链接吗？
支持部分常见格式，但不如直接导入标准的 Clash YAML 订阅链接稳定。如果你的服务商只提供 `vless://`、`vmess://` 等通用订阅链接，建议在机场后台查找“Clash 订阅”专用链接，或使用客户端内置的兼容转换功能（仅限信任的官方转换）。

### 6. 如何让特定软件（如企业微信、微信电脑版）绝对不走代理？
在 **规则（Rules）** 模式下，国内常规应用域名与 IP 默认命中 `DIRECT`（直连）。如果仍担心个别软件走错链路，可以在扩展覆写配置中添加 `PROCESS-NAME` 规则（如 `PROCESS-NAME,WeChat.exe,DIRECT`），强制指定进程直连。

## 十三、上下游关联知识与专题导航

- [客户端教程总览](/tutorials/)
- [Mihomo 内核原理与进阶配置](/tutorials/mihomo)
- [TUN 模式是什么：虚拟网卡与混合栈解析](/knowledge/tun-mode)
- [DNS 解析与防泄漏完整指南](/knowledge/dns)
- [规则模式、全局模式与直连模式区别](/knowledge/routing-modes)
- [订阅更新失败的原因与排查](/knowledge/subscription-errors)
- [Windows 桌面端代理完整配置指南](/tutorials/windows-guide)
- [macOS 桌面端代理完整配置指南](/tutorials/macos-guide)

## 十四、参考资料与核验记录

- Clash Verge Rev 官方 GitHub 仓库与 Releases 文档（`clash-verge-rev/clash-verge-rev`）
- Mihomo（原 Clash.Meta）官方 Wiki — 配置文件结构、TUN 模式与 DNS Fake-IP 规范
- IETF RFC 9110 — HTTP Semantics（HTTP 代理语义与 CONNECT 隧道标准）
- **最近实质更新**：2026-12-18（全面扩充至 V6.0 深度技术教程规范）
