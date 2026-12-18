---
title: sing-box 完整配置教程：通用内核架构、TUN 虚拟网卡与客户端生态｜梯子TOP榜
description: 2026-2027 新一代通用代理平台 sing-box 深度指南，详解其统一 JSON 架构、全协议支持、TUN 混合栈、DNS 路由分流与全平台客户端生态（SFA/SFM/SFI/GUI）。
---

# sing-box 完整配置教程：通用内核架构、TUN 虚拟网卡与客户端生态

## 一、直接结论

**sing-box** 是近年来网络代理领域最具代表性的新一代开源通用代理平台（由 Go 语言编写）。它的核心设计哲学是**用一个统一、高性能、无历史包袱的底层引擎，替代过去碎片化的多内核组合**——原生集成 Shadowsocks、Trojan、VMess、VLESS（含 Reality）、Hysteria2、TUIC、WireGuard 等全套入站（Inbound）与出站（Outbound）协议，并把系统级 TUN 虚拟网卡、异步 DNS 解析与精细化路由引擎深度融合在同一个二进制进程内。

对于普通用户而言，最稳妥的上手方式是通过集成了 sing-box 内核的图形客户端（如官方的 **SFA** 安卓版、**SFI** iOS 版、**SFM** macOS 版，或第三方壳工具 **v2rayN**、**Hiddify**、**NekoBox**）；而对于追求极致可控性的开发者与运维工程师，直接编写或通过模板生成 sing-box JSON 配置文件，则能实现最干净、最低内存占用的全链路代理调度。

## 二、适用人群与阅读价值

本教程面向两类读者：第一类是希望在 Android、iOS、Windows 或 macOS 上使用 sing-box 生态客户端、导入机场 sing-box 专属订阅的普通用户；第二类是希望看懂 `config.json` 核心结构（`inbounds`、`outbounds`、`route`、`dns`）、正在从老旧内核迁移至 sing-box 并希望掌握 TUN 接管与规则集（`.srs` 二进制规则）优化的技术人员。

## 三、核心架构与为什么选择 sing-box

在 sing-box 出现之前，代理生态长期处于“协议割裂”状态：Xray-core 擅长 VLESS 与 Reality，Clash.Meta（Mihomo）擅长策略组与规则分流，Hysteria 官方客户端专注 QUIC 高速传输。为了同时支持多种协议，许多客户端不得不打包多个内核二进制文件，导致内存重复占用、日志分散且跨进程通信复杂。

sing-box 通过一套统一的底层连接抽象彻底解决了这一问题：
1. **全协议原生内置**：从传统的 Shadowsocks（含最新 AEAD-2022 规范）、Trojan、VMess，到现代抗审查的 VLESS + Vision + Reality，再到基于 QUIC 的 Hysteria2 与 TUIC，全部由同一套 Go 运行时统一调度，内存占用极低（在路由器或 iOS 严格受限的 50MB 内存沙盒内表现尤为突出）。
2. **原生二进制规则集（`.srs`）**：传统的纯文本域名列表动辄数万行，每次启动解析既耗 CPU 又占内存；sing-box 引入了编译后的二进制规则集格式 `.srs`（sing-box rule-set），加载速度快、内存占用小，完美契合移动端与嵌入式路由设备。
3. **统一且灵活的流嗅探（Sniff）与路由引擎**：内核可在数据包进入的瞬间嗅探 TLS SNI 与 HTTP Host，精准识别出域名后交由路由表与 DNS 模块协同处理，大幅降低跨协议分流时的误判率。

## 四、全平台客户端生态与正版获取渠道

sing-box 官方（`SagerNet/sing-box`）不仅维护底层核心，还针对主流操作系统提供了官方图形化客户端（俗称“SF 全家桶”），同时社区也有大量优秀开源衍生工具：

- **Android（SFA - sing-box for Android）**：可在 GitHub `SagerNet/sing-box` Releases 或 Google Play 获取。界面极简，支持直接导入 sing-box JSON 订阅链接或扫描二维码，内置高性能 TUN 接管与按应用分流（Per-App Proxy）。
- **iOS / iPadOS / macOS（SFI / SFM）**：可在海外区 App Store 搜索 `sing-box`（开发者为 `Nekohasekai` / `SagerNet` 相关官方认证账号）免费下载，直接利用苹果原生 `NetworkExtension` 运行，对 iPhone 续航与内存控制极其友好。
- **Windows / Linux 桌面端**：官方 CLI 内核搭配 **v2rayN**（支持切换 sing-box 核心）、**GUI.for.SingBox** 或 **Hiddify** 是目前最稳妥的桌面端使用方案。

**安全核验提示**：无论下载哪个平台的安装包，请务必从 GitHub 官方 `SagerNet/sing-box` Releases 或正规 App Store 商店获取，切勿使用第三方网站二次打包的未知版本。

## 五、标准使用流程：从订阅导入到启动分流

对于大多数商业机场用户（如 [边缘节点](/brands/bianyuanjiedian)、[可信云](/brands/kexinyun)、[极连云](/brands/jilianyun) 等支持现代协议的品牌），只要服务商后台提供了 **sing-box 专属订阅链接**（或兼容的通用订阅转换），即可按以下标准化流程上手：

1. **获取 sing-box 格式订阅**：在服务商官网后台的“订阅中心”找到 **sing-box 订阅链接**（注意不要误复制 Clash YAML 链接，两者语法完全不同）。
2. **在官方客户端（SFA/SFI/SFM）中新建 Profile**：
   - 打开客户端，切换到 **Profiles（配置文件）** 标签页。
   - 点击 **New Profile（新建配置）**，类型选择 **Remote（远程订阅）**。
   - 填入名称，将复制的订阅链接粘贴到 **URL** 栏，建议开启 **Auto Update（自动更新）** 并设置合理的更新间隔（如 `12h` 或 `24h`）。
   - 点击 **Create（创建）**，客户端会自动下载 JSON 配置文件并校验格式合法性。
3. **启动核心与切换节点**：
   - 返回 **Dashboard（仪表盘）**，点击启动开关，首次运行按系统提示授权创建 VPN / 虚拟网卡权限。
   - 在 **Groups（策略组）** 中展开节点列表，测试连通性后选择目标地区节点（如日常使用香港/日本/新加坡，AI 工具避开香港选日/新/美）。

## 六、sing-box 配置文件四大核心模块拆解

即使你平时只用现成订阅，理解 `config.json` 的四大模块也能让你在遇到报错或需要微调分流时迅速定位问题：

### 1. `dns`（异步 DNS 与防泄漏模块）
sing-box 的 DNS 模块与路由模块深度绑定。配置中通常会定义多个 DNS 服务器（例如海外加密 DoH 服务器走代理出口解析、国内阿里/腾讯 DoH 走直连解析、以及用于虚拟映射的 `fakeip` 服务器）。通过 `rules` 精确规定“国内域名交由国内 DNS 直连解析，海外域名交由远程 DNS 通过代理隧道解析或返回 Fake-IP”，从而彻底堵死本地 DNS 泄漏。

### 2. `inbounds`（入站接管模块）
定义客户端如何接收本机流量。桌面端与移动端最核心的入站配置为 `tun`（虚拟网卡，支持 `system`、`gvisor` 或 `mixed` 栈，详见 [TUN 模式完整解析](/knowledge/tun-mode)）以及传统的 `mixed`（同时监听本地 HTTP 与 SOCKS5 代理端口）。在 sing-box 1.11+ 等现代版本中，嗅探（`sniff`）与覆盖目标（`sniff_override_destination`）已逐步迁移至路由动作（`route.rules` 中的 `action: "sniff"`）中，逻辑更加清晰。

### 3. `outbounds`（出站节点与策略组模块）
这里存放着所有具体的服务器节点信息（如 `vless`、`hysteria2`、`trojan`），以及上层调度器：`selector`（手动选择组）、`urltest`（自动测速优选组），外加负责放行国内流量的 `direct` 出站与屏蔽广告的 `block` 出站（新版也逐渐统一为路由动作 `reject`）。

### 4. `route`（路由分流引擎模块）
决定每个请求最终走哪条出站。它按从上到下的顺序匹配规则：例如先放行局域网私有 IP（`ip_is_private: true`），再屏蔽已知广告规则集，接着把命中 `geosite-cn` 与 `geoip-cn` 的国内流量导向 `direct`，最后通过 `final` 默认出口将剩余海外流量送往代理节点组（详见 [分流规则原理与写法](/knowledge/routing-rules)）。

## 七、与 Mihomo（Clash.Meta）的深度横向对比

很多用户常在 Mihomo（Clash Verge Rev）和 sing-box 之间犹豫。两者都是当前最顶级的开源内核，核心差异在于设计理念与适用场景：

- **配置格式与上手难度**：Mihomo 使用可读性较强的 YAML，且拥有庞大的中文社区规则与机场生态直接支持，几乎所有机场默认首选下发 Clash 订阅；sing-box 使用严谨的 JSON，手写与阅读门槛更高，但机器解析效率极高、Schema 校验极其严格（错了字段直接报错，不会静默忽略）。
- **移动端内存与功耗表现**：在桌面端电脑上两者差异微乎其微；但在 **iOS（50MB 内存硬限制）** 与低配 OpenWrt 软路由上，sing-box 凭借原生 `.srs` 二进制规则集与更精简的内存模型，往往比加载大型 YAML 规则集的内核更省内存、更不易被系统回收。
- **版本迭代策略**：sing-box 的配置语法迭代非常积极（例如 1.8 引入 `.srs` 规则集替代旧 GeoIP/GeoSite，1.11 引入全新的 Route Action 与 DNS 规则动作），老旧配置文件跨大版本升级时常需要同步微调；而 Mihomo 在配置向后兼容性上相对更保守一些。

## 八、核心优势与客观局限

**核心优势**：
1. **极致的轻量化与低内存占用**：在 iPhone 和嵌入式路由器上优势尤为明显。
2. **全协议一栈式支持**：无需拼接多个核心，一个二进制即可通吃 Reality、Hysteria2、TUIC、WireGuard 等现代协议。
3. **严格规范的校验体系**：配置文件一旦加载成功，其内部路由与 DNS 行为高度确定，极少出现隐蔽的语法歧义。

**客观局限**：
1. **机场原生订阅普及度仍略低于 Clash**：并非所有机场都在后台直接提供最新版本的 sing-box JSON 订阅链接，有时需要依赖第三方转换或使用支持多内核的客户端（如 v2rayN）。
2. **跨版本配置语法变更较快**：如果从网盘或老教程复制几年前的 `config.json` 模板到最新版 sing-box，极易因为废弃字段（如旧版 `geoip` / `geosite` 或旧版 `inbound` sniffing 字段）而报错无法启动。

## 九、常见配置误区与避坑指南

1. **直接拿老旧教程的 JSON 模板套用最新版 sing-box**：由于 sing-box 1.8+ 与 1.11+ 对规则集和 DNS 动作做了架构级重构，使用过时模板会直接触发 `deprecated` 警告甚至启动失败。务必核对当前客户端内置内核版本并参考对应版本官方文档。
2. **在 iOS 端关闭了分流直接套用超大规则集**：尽管 `.srs` 已经很轻量，但如果在 SFI 中一次性挂载几十个冷门第三方规则集，依然可能触发系统内存保护。保持“国内直连 + 常见海外/AI/流媒体规则”的精简组合即可。
3. **混淆 `Fake-IP` 网段与局域网 IP**：若将 Fake-IP 地址池配置为与公司内网或路由器相同的网段（如 `192.168.x.x`），会导致局域网设备彻底无法访问。请始终使用标准的 `198.18.0.0/15`（IPv4）与 `fc00::/18`（IPv6）保留地址段。

## 十、sing-box 性能调优与移动端内存优化实践

无论是运行在 50MB 内存受限的 iPhone 沙盒（SFI）还是家用轻量级软路由上，合理调优 sing-box 配置都能显著降低系统负载并提升首屏加载速度：

1. **全面迁移至 `.srs` 二进制规则集**：早期的 sing-box 依赖庞大的 `geosite.db` 与 `geoip.db` 数据库，启动时加载和正则匹配会占用较多内存。现代版本全面推荐使用编译后的 `.srs`（sing-box rule-set）格式，并按需仅挂载 `geosite-cn`、`geoip-cn` 与核心流媒体/AI 规则集，可将规则匹配的内存占用压缩至几兆字节以内。
2. **合理配置 `urltest` 测速参数避免无谓耗电**：在移动端使用自动测速出站组时，若将 `interval`（测速间隔）设置得过短（例如每 1 分钟测试一次），手机在后台会频繁唤醒射频模块向几十个节点发起 TLS 握手，显著增加续航消耗。建议将自动测速间隔设为 `10m` 至 `30m`，或者对于 AI 与办公类固定需求直接采用 `selector` 手动锁定节点，既省电又避免 IP 频繁跳变触发风控。
3. **根据平台选择最优 TUN 网络栈（`stack`）**：在 Windows 桌面端面对高带宽下载时，`system` 或 `mixed` 栈能发挥系统内核态 TCP 转发的最高性能；而在 Android、iOS 或容器化虚拟网络环境下，`gvisor` 栈或 `mixed` 栈拥有更好的兼容性与防环路隔离能力。

## 十一、实操诊断与常见报错排查

### 1. 启动时提示 `decode config: ... unknown field` 或 `missing ...`
- **原因**：配置文件语法版本与当前 sing-box 客户端内核版本不匹配，或机场下发的 JSON 存在字段缺失。
- **解决**：先更新客户端至最新版，随后在机场后台重新生成并更新一次订阅；若是手动编写的配置文件，使用命令行 `sing-box check -c config.json` 即可精确指出第几行语法有误。

### 2. 开启 TUN 后，部分国内网站或公司内网打不开
- **排查 DNS 环路与直连规则**：确保 `route.rules` 中最顶部包含 `{"ip_is_private": true, "outbound": "direct"}`，且在 `dns.rules` 中正确配置了国内域名使用直连 DNS 解析，避免内网域名被送去海外 DNS 查询。
- **检查 `auto_detect_interface`（桌面端）**：在 Windows/macOS/Linux 使用 TUN 时，确保配置中开启了自动探测物理出口网卡，防止代理出站流量自己又钻回 TUN 虚拟网卡形成路由死循环。

### 3. 连接显示正常，但所有网站都报 TLS 超时或无法打开
- 检查系统时间是否准确；
- 在客户端 **Logs（日志）** 页面查看具体报错：若提示 `connection refused` 多为节点服务端宕机或端口被封；若提示 `i/o timeout` 则需检查本地网络是否拦截了特定 UDP 端口（针对 Hysteria2/TUIC）。

## 十一、典型场景配置案例

### 案例一：OpenWrt 软路由或低内存嵌入式设备部署全屋代理
某家庭用户在内存仅 256MB 的老旧路由器上运行透明代理，之前使用传统内核加载全量文本规则经常出现 OOM（内存溢出）重启。

**解决方案**：迁移至 sing-box 内核，配合编译后的 `.srs` 二进制规则集（`geosite-cn.srs`、`geoip-cn.srs`）以及 `mixed` TUN 栈。内存占用直接从百余兆降至三四十兆左右，全屋电视、手机与电脑无需单独安装软件即可稳定分流。

### 案例二：Android 手机结合 SFA 实现“仅指定海外 App 走代理”
部分安卓用户希望微信、支付宝、银行类软件以及所有国内游戏在内核层面完全不经过代理隧道，只让 Chrome、ChatGPT、YouTube 走代理。

**解决方案**：在安卓官方客户端 **SFA** 中，新建或使用机场下发的 sing-box 配置，在路由或客户端设置中启用 **Per-App Proxy（按应用分流）** 的白名单模式，仅勾选需要加速的海外应用。这样既能享受 Hysteria2 等新协议的高速，又能彻底杜绝国内 App 被误分流或触发金融风控。

### 案例三：iPhone 长期挂机出现后台断流后的内存瘦身方案
一位 iOS 开发者在 SFI 中导入了包含全量广告拦截、全球流媒体与多国分流的大型配置，结果发现每逢打开大型网页或后台切换时，状态栏 VPN 图标会偶尔消失几秒再重连。

**解决方案**：通过精简 `rule_set` 数量，仅保留 `geosite-cn`、`geoip-cn` 与核心 `openai` 三个二进制 `.srs` 规则集，同时关闭高频率的 `urltest` 自动测速，将 `NEPacketTunnelProvider` 内存占用从接近 50MB 压低至 18MB 左右。此后连续挂机一周未再触发 iOS 系统内存回收重启；同时在日常选线时结合 [如何判断机场线路质量](/guides/how-to-judge-routes) 挑选稳定的专线入口，彻底告别假死。

### 案例四：混合企业内网与海外 SaaS 工具的精准路由隔离
某跨国团队的运维工程师需要在同一台 Linux/Windows 工作站上直连公司私有云网段（`172.20.0.0/16` 与 `*.corp.example`），同时确保 GitHub、AWS 控制台以及 AI 辅助编程工具全程走新加坡专线节点。

**解决方案**：在 sing-box 的 `route.rules` 最顶部显式插入私有网段与企业域名后缀的 `direct` 动作规则，并在 `dns.rules` 中将该后缀指定由企业内网 DNS 服务器直连解析（同时在 `fakeip` 排除列表中放行）。配置生效后，既杜绝了 Fake-IP 污染内网解析，又保证了海外研发链路的高速低抖动。

## 十一、sing-box 生态选型与订阅转换避坑指南

在实际使用 sing-box 生态客户端（SFA / SFI / SFM）时，用户最常遇到的问题往往不是核心本身不够快，而是“机场下发的格式不匹配”：

1. **优先选择原生提供 sing-box 订阅的服务商**：如果机场后台已经明确提供了 `sing-box` 专属订阅按钮，直接使用即可，服务商通常会提前帮你匹配好当前主流版本的 `.srs` 规则集与 `fakeip` 参数。
2. **慎用未知第三方公共订阅转换站**：当机场只提供 Clash 或 V2Ray 链接时，部分用户会去搜索引擎找免费在线“订阅转换网站”把 Clash 转为 sing-box JSON。必须高度警惕这一行为——你把自己的机场订阅链接交给了第三方未知服务器，相当于把自己的节点密码与个人账户额度暴露给了陌生站长，存在订阅被盗刷或被注入恶意节点的风险。若必须转换，请使用自己本地部署的开源转换工具，或直接改用原生支持 Clash 格式的客户端（如 Clash Verge Rev 或 FlClash）。

## 十二、常见问题（FAQ）

### 1. sing-box 和 Mihomo（Clash.Meta）哪个更快？
在常规百兆到千兆宽带环境下，两者的转发吞吐量都远超普通家用宽带上限，用户在实际浏览网页或看 4K 视频时几乎感知不到纯内核转发速度差异。决定你网速上限的永远是机场的跨境专线质量、带宽余量与落地节点负载。

### 2. 为什么很多机场后台没有直接提供“sing-box 订阅”按钮？
因为国内消费级市场长期以 Clash 生态为主导，大部分面板默认优先适配 Clash YAML 与 Shadowrocket。如果你的机场暂未直接提供 sing-box 订阅，可以使用内置多内核的 **v2rayN**（Windows）或 **Clash Verge Rev**（直接用 Mihomo 内核），同样能够完美使用所有现代协议。

### 3. 在 iPhone 上用 sing-box 官方客户端（SFI）好，还是用 Shadowrocket 好？
如果你只用商业机场且需要简单直观的节点测速、修改单节点配置，**Shadowrocket** 上手更容易；如果你追求免费开源、习惯使用 sing-box 生态（或自建节点搭配官方配置生成器），**SFI** 是非常优秀的免费替代方案。

### 4. sing-box 的 `.srs` 规则集需要自己手动下载吗？
不需要。现代配置文件中通常会直接引用 GitHub 或镜像 CDN 上的远程 `.srs` 规则集 URL，sing-box 启动后会自动下载并缓存到本地，按设定周期自动更新。

### 5. 开启 sing-box 后如何验证自己有没有 DNS 泄漏？
开启代理并访问海外 DNS 泄漏检测网站（如 `browserleaks.com/dns`）。如果检测结果列表中**没有出现你本地国内运营商（电信/联通/移动）的 DNS IP**，只显示目标节点所在地区或 Cloudflare/Google 等公共安全 DNS，即说明防泄漏配置生效。

### 6. 在 sing-box 配置文件中，`auto_detect_interface` 和 `default_interface` 有什么作用？
当你在桌面端或路由器上使用 `tun` 入站时，sing-box 接管了系统的默认路由。如果不显式指定物理出口网卡，内核自己向外网服务器发起代理连接时，数据包可能会又被路由回 `tun` 虚拟网卡里，形成死循环断网。开启 `auto_detect_interface: true` 后，sing-box 会自动识别当前正在连接互联网的真实物理网卡（如 Wi-Fi 或以太网口），并把出站代理流量绑定到该物理接口上绕过虚拟网卡，彻底防止路由环路。

### 7. 为什么有些教程里写的 `sniff: true` 在新版 sing-box 里会报 `deprecated` 警告？
从 sing-box 1.11.0 版本开始，官方为了统一路由动作模型，将原本写在 `inbounds` 里的 `sniff` 和 `sniff_override_destination` 字段逐步废弃，改为在 `route.rules` 中显式配置一条 `{"action": "sniff"}` 规则动作；同时 `dns` 规则里的出站解析也同步演进为更清晰的 `action: "route"` 模型。虽然旧字段在过渡期内通常只是警告而非立刻报错，但编写新配置或升级客户端时建议参照对应版本的官方文档及时迁移语法。

### 8. 普通用户有必要自己手写 sing-box 的 `config.json` 吗？
完全没有必要。JSON 语法对逗号、引号和嵌套层级要求极为严苛，少一个括号就会导致内核直接启动失败。对于绝大多数用户，直接使用支持 sing-box 订阅下发的机场（或配合 v2rayN 等图形客户端自动生成配置）即可享受其全部高性能与低内存优势；只有软路由极客或有高度定制化内网分流需求的工程师才需要深入手动调校 JSON 文件。

## 十三、上下游关联知识与专题导航

- [客户端教程总览](/tutorials/)
- [v2rayN 使用教程（支持调用 sing-box 内核）](/tutorials/v2rayn)
- [Mihomo 内核原理与进阶配置](/tutorials/mihomo)
- [TUN 模式是什么：虚拟网卡与混合栈解析](/knowledge/tun-mode)
- [分流规则原理与自定义写法](/knowledge/routing-rules)
- [DNS 解析与防泄漏完整指南](/knowledge/dns)
- [Hysteria2 协议原理解析](/knowledge/hysteria2)
- [TUIC 协议原理解析](/knowledge/tuic)

## 十四、参考资料与核验记录

- sing-box 官方文档（`sing-box.sagernet.org`）— Configuration Structure, Route Rules, Rule-Set (`.srs`) & TUN Inbound
- SagerNet/sing-box GitHub 官方 Releases 与 Changelog
- IETF RFC 9000 — QUIC: A UDP-Based Multiplexed and Secure Transport
- **最近实质更新**：2026-12-18（全面扩充至 V6.0 深度技术教程规范）
