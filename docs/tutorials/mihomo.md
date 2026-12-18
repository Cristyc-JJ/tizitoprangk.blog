---
title: Mihomo（原 Clash.Meta）内核教程：配置结构、Sniffer 与进阶分流｜梯子TOP榜
description: 2026-2027 深入解析 Clash 生态核心引擎 Mihomo（Clash.Meta）的底层能力，涵盖域名嗅探 Sniffer、Geodata 规则集、Fake-IP 优化与客户端选型。
---

# Mihomo（原 Clash.Meta）内核教程：配置结构、Sniffer 与进阶分流

## 一、直接结论

**Mihomo**（前身为业界熟知的 **Clash.Meta**）是目前 Clash 生态系统中绝对的主力开源代理内核。自原版 Clash 内核停止维护后，Mihomo 承接并大幅扩展了全部现代传输协议与高级网络调度能力，成为 **Clash Verge Rev**、**FlClash**、**Clash Nyanpasu** 以及众多软路由插件（如 OpenClash、Nikki）共同依赖的底层核心引擎。

对于绝大多数普通用户而言，你不需要直接下载命令行版 Mihomo 去黑框里敲命令，而是通过安装 Clash Verge Rev 或 FlClash 等图形化前端即可自动获得 Mihomo 内核的全部能力；但理解 Mihomo 的配置结构（`sniffer`、`geodata-mode`、`rule-providers` 与 `dns` 策略），能帮你彻底解决“部分软件走错线路”“AI 工具风控”与“自定义分流失效”等高阶痛点。

## 二、适用人群与阅读价值

本教程适合希望深入了解代理客户端“心脏”是如何工作的进阶用户、正在使用 Clash Verge Rev 或 FlClash 并想通过扩展覆写（Merge/Script）微调分流逻辑的技术爱好者，以及准备在服务器或软路由上部署 Mihomo 内核的运维人员。

## 三、核心定位与协议演进

原版 Clash 内核在停更前仅支持 Shadowsocks、Trojan、VMess 等早期协议，且在 UDP 转发与抗深度包检测能力上逐渐落后。**Mihomo 内核** 在保持对传统 Clash YAML 配置语法高度向后兼容的基础上，完成了关键的技术代际升级：

1. **现代抗审查与高速协议全覆盖**：原生支持 VLESS（含 XTLS-Vision 与 Reality）、Hysteria2（拥塞控制暴力发包）、TUIC v5、Shadowsocks-2022 以及 WireGuard 出站，彻底摆脱了过去“用新协议就必须换软件”的困境。
2. **域名嗅探（Sniffer）能力**：当某些应用（如直接用 IP 访问的客户端或特定系统底层连接）绕过域名请求直接发起连接时，Mihomo 可在 TLS 握手或 HTTP 请求阶段“嗅探”出其真实 SNI 域名，从而让基于域名的分流规则重新精准生效。
3. **Geodata 模式与高性能规则集（MRS）**：支持更高效的二进制规则格式（`.mrs`）与远程 `rule-providers` 动态拉取，兼顾了数万条规则下的内存控制与匹配速度。

## 四、如何正确使用 Mihomo 内核（客户端选型）

普通桌面与移动用户无需单独运行内核二进制文件，推荐通过以下主流开源图形客户端调用 Mihomo：
- **Windows / macOS / Linux 桌面端首选**：[Clash Verge Rev](/tutorials/clash-verge-rev)（内置完整 Mihomo 内核，支持服务模式与可视化覆写）。
- **Android / 跨平台统一体验**：[FlClash](/tutorials/flclash)（基于 Flutter 与 Mihomo 核心构建，界面简洁现代）。
- **Apple 生态规则兼容**：[Stash](/tutorials/stash)（原生独立实现，高度兼容 Mihomo 绝大部分 YAML 语法与策略组）。

如果你确实需要在 Linux 无桌面服务器、Docker 容器或路由器命令行中直接运行 Mihomo，可前往 GitHub `MetaCubeX/mihomo` 官方 Releases 获取对应系统架构的二进制可执行文件，配合 `config.yaml` 启动，并通过 `external-controller`（默认 `127.0.0.1:9090` 或 `9097`）对接 Metacubexd / Yacd-meta Web 面板进行可视化管理。

## 五、Mihomo 核心配置模块深度拆解

一份现代化的 Mihomo 配置通常包含以下几个关键段落，理解它们能让你轻松驾驭任何机场订阅或自定义覆写脚本：

### 1. 基础端口与全局行为（`mixed-port` / `mode` / `unified-delay`）
- **`mixed-port: 7897`**：统一混合端口，同时监听 HTTP 与 SOCKS5 协议，省去分别配置两个端口的麻烦。
- **`unified-delay: true`**：开启统一延迟计算。开启后，节点测速会剔除握手建立阶段的额外往返差异，使不同协议（如 TCP 系的 Trojan 与 UDP 系的 Hysteria2）之间的延迟对比更加客观公平。
- **`tcp-concurrent: true`**：开启 TCP 并发连接，当目标域名解析出多个 IP 时同时尝试握手并取最快响应，明显提升网页首屏加载体感。

### 2. 域名嗅探（`sniffer`）——解决 TUN 模式分流误判的利器
在开启 TUN 虚拟网卡或透明代理时，部分软件会自己缓存 IP 或直接向目标 IP 发起连接，导致客户端只看到 IP 地址而不知道域名，进而无法命中 `DOMAIN-SUFFIX` 规则。开启 `sniffer` 后，Mihomo 会短暂检查数据包载荷中的 TLS ClientHello（提取 SNI）或 HTTP Host 头，还原出真实域名后再交由路由引擎匹配。**注意**：对于个别自带特殊私有加密协议或对 SNI 探测敏感的域名（如某些企业专线或特殊通信软件），可将其加入 `skip-domain` 列表中跳过嗅探。

### 3. 高级 DNS 策略（`dns`）与双模式抉择
Mihomo 的 DNS 引擎支持极其细粒度的分流解析：
- **`enhanced-mode: fake-ip`**：主流推荐模式，本地秒回虚拟保留 IP（`198.18.0.1/16`），将真实域名解析后置到远端代理服务器完成，零本地 DNS 泄漏（详见 [DNS 解析与防泄漏](/knowledge/dns)）。
- **`nameserver-policy`**：允许按域名分组指定不同的上游 DNS。例如指定国内常用域名走阿里/腾讯 DoH（`https://dns.alidns.com/dns-query`），海外与未知域名走加密 DoH 并通过代理查询，实现国内解析极速响应与海外解析零污染的完美平衡。
- **`respect-rules: true`**：让 DNS 服务器自身的请求也严格遵循下方 `rules` 分流规则，彻底防止“DNS 查询本身走错出口”导致的死循环或泄漏。

### 4. 策略组与动态规则提供者（`proxy-groups` & `rule-providers`）
除了经典的 `select`（手动切换）、`url-test`（自动优选最低延迟）和 `fallback`（故障自动切换）之外，Mihomo 还支持正则筛选节点（`filter` / `exclude-filter`）与自动引入远程节点列表（`proxy-providers`）。配合 `rule-providers`（支持 `mrs` 二进制格式与 `yaml` 格式），用户可以轻松把上万条广告拦截规则、AI 域名规则集和流媒体规则集模块化挂载，既保持主配置文件清爽，又方便按周期自动更新。

### 5. TUN 虚拟网卡模块（`tun`）
Mihomo 原生支持全平台 TUN 模式：
- **`stack: mixed`（推荐）**：结合了 `system` 栈的 TCP 高吞吐性能与 `gvisor` 栈的 UDP 兼容性，是目前综合表现最稳妥的选择（详见 [TUN 模式完整解析](/knowledge/tun-mode)）。
- **`auto-route: true` & `auto-detect-interface: true`**：自动接管系统默认路由并识别真实物理出口网卡，避免在多网卡（如同时插网线与连 Wi-Fi）环境下出现路由死循环。

## 六、与 Xray-core、sing-box 的横向对比

- **Mihomo vs sing-box**：Mihomo 在中文消费级机场生态中拥有绝对的统治力，YAML 语法直观、策略组与可视化面板（Metacubexd）生态极度成熟；sing-box 则在代码精简度、移动端极低内存占用以及 `.srs` 二进制架构设计上更偏向现代工程规范。
- **Mihomo vs Xray-core**：Xray-core 是底层传输协议（如 VLESS-Reality、XTLS-Vision）的创新源头，适合作为单点服务端或高自由度路由内核；Mihomo 则更像一位全能的“策略调度大师”，把多节点测速、自动故障转移、分地区策略组与丰富的前端生态结合得最好。

## 七、核心优势与客观局限

**核心优势**：
1. **生态兼容性无敌**：市面几乎所有主流商业机场（如 [边缘节点](/brands/bianyuanjiedian)、[速界](/brands/sujie)、[大佬云](/brands/dalaoyun) 等）均优先提供完美适配 Mihomo 的 Clash 订阅配置。
2. **极度强大的策略调度**：通过 `filter` 正则过滤和 `url-test`/`fallback`，可以全自动实现“香港节点全挂时自动切到日本备用组”“AI 流量自动锁定美国节点”等复杂自动化策略。
3. **Sniffer 与覆写机制成熟**：结合 Clash Verge Rev 的 Merge/Script，几乎能解决一切疑难分流场景。

**客观局限**：
1. **内存占用相对高于 sing-box**：在加载大量文本格式 `rule-providers` 与完整 GeoSite 数据库时，内存占用通常在数十 MB 到上百 MB 之间，对老旧低内存路由器（如 128MB 内存硬路由）不够友好（可通过开启 `geodata-mode` 或使用 `.mrs` 格式显著缓解）。
2. **配置自由度高带来的排查门槛**：部分第三方“魔改超大配置”堆砌了几十个策略组与复杂 DNS 策略，一旦出现环路或解析超时，新手很难快速定位是哪一段配置出了问题。

## 八、常见配置误区与避坑指南

1. **在 `tun` 模式下忘记关闭本地软件的冲突代理或未排除内网网段**：如果公司内网使用了非常规公网段或特殊 VPN，务必在 `fake-ip-filter` 与直连规则中明确放行，避免被 Sniffer 或 Fake-IP 截胡。
2. **开启 `sniffer` 后未对特殊通讯软件放行**：极少数使用非标端口加密的国内游戏语音或企业私有客户端，被 Sniffer 强行嗅探解析后可能出现断连；遇到此类软件可在日志中查看域名/IP，将其加入 `sniffer.skip-domain` 或直接按进程名直连。
3. **盲目开启 `ipv6: true`**：如果本地宽带没有稳定的原生 IPv6 出口，或者机场落地节点未正确配置 IPv6 路由，强行开启内核 IPv6 支持反而会导致浏览器优先等待 IPv6 超时再回退 IPv4，表现为网页打开明显变慢（Happy Eyeballs 延迟）。

## 九、Mihomo 性能与内存精细化调优指南

对于长期在后台运行的桌面端桌面客户端或低配路由器插件，Mihomo 提供了多项关键的底层开关，合理配置可兼顾极速转发与低资源占用：

1. **启用 `geodata-mode` 与 `.mrs` 规则集格式**：传统 Clash YAML 文本格式包含数万条 `DOMAIN-SUFFIX` 时，启动解析不仅耗时数秒，还会占用大量堆内存。Mihomo 原生支持二进制 `.mrs`（Mihomo Rule-Set）格式与 `geodata-loader: memconservative`（内存保守加载模式）。对于内存紧张的设备或希望秒开客户端的用户，优先选用提供 `.mrs` 格式的远程 `rule-providers` 能够立竿见影地降低内存峰值。
2. **开启 `find-process-mode: strict` 的取舍**：在桌面端按进程名分流（`PROCESS-NAME`）非常方便，例如强制让某个游戏或微信直连。但在高并发场景（如开启 BT 下载或同时开几十个网页标签）下，频繁反查系统进程表会带来一定的 CPU 开销。如果你完全依赖域名与 IP 规则分流，且不需要进程级规则，将该参数设为 `off` 可以进一步释放系统资源。
3. **善用 `profile.store-selected` 与 `store-fake-ip`**：开启状态持久化后，每次重启客户端或电脑，Mihomo 会自动记住你上次在各个策略组里手动选中的节点以及 Fake-IP 映射表，避免重启后策略组复位回默认香港节点导致 AI 工具突然报错，也避免了浏览器缓存的旧 Fake-IP 失效引发的短暂打不开网页现象。

## 十、实操诊断与常见报错排查

### 1. 日志频繁出现 `dns resolve failed` 或 `context deadline exceeded`
- **原因**：配置的上游 `nameserver`（如某些海外 DoH）在未建立代理前无法直连访问，而 `default-nameserver`（用于解析 DoH 域名的基础 DNS）又缺失或失效。
- **解决**：确保 `default-nameserver` 填入可靠且无需域名解析的纯 IP DNS（如 `223.5.5.5`、`119.29.29.29`），用于引导加密 DNS 服务器的初始握手；同时检查系统时间是否准确。

### 2. 配置文件明明写了 `DOMAIN-SUFFIX` 走代理，但连接面板里依然显示命中 `DIRECT`
- 检查该规则在 `rules` 列表中的**上下顺序**（规则是从上到下严格顺序匹配的，一旦前面有更宽泛的 `GEOIP,CN` 或 `PROCESS-NAME` 命中了 `DIRECT`，后面的规则就不会再执行）。
- 若开启了 `GEOIP,CN,DIRECT` 且未加 `no-resolve` 参数，内核可能会先去查询该域名的 IP 再判断是否国内 IP；如果本地 DNS 遭到污染返回了错误 IP，就会提前误判直连。对于前置分流，确保域名规则排在 `GEOIP` 规则之前，或为 `GEOIP` 合理配置解析策略。

### 3. 节点全部支持 Hysteria2，但测速或连接时内核报错不支持
- 检查你所使用的客户端内置的 Mihomo 内核版本是否过旧（早期版本不支持 Hysteria2 或最新传输字段）。在 Clash Verge Rev 或 FlClash 中更新客户端到最新版本即可自动同步最新 Mihomo 内核。

## 十、典型场景配置案例

### 案例一：用正则策略组自动把机场节点拆分为“AI 专属组”与“流媒体组”
很多机场下发的订阅只给了所有节点混在一起的“节点选择”组，每次用 ChatGPT 都要手动翻列表找美国或日本节点，切回刷视频又要手动找香港节点。

**解决方案**：利用 Mihomo 覆写功能，新建一个名为 `AI-Nodes` 的 `select` 策略组，配置 `include-all: true` 并加上正则筛选 `filter: "(?i)(美国|US|日本|JP|新加坡|SG)"`；同时用 `rules` 覆写将 `GEOSITE,openai`、`DOMAIN-SUFFIX,claude.ai`、`DOMAIN-SUFFIX,gemini.google.com` 全部指向 `AI-Nodes`。从此日常网页继续走香港高速节点，打开任何 AI 工具自动锁定合规地区，互不干扰。

### 案例二：远程办公电脑连接公司内网 VPN 时的共存配置
某工程师居家办公，需要同时连上公司内网系统（`*.corp.internal`）和海外技术文档/GitHub。

**解决方案**：在 Mihomo 配置中关闭全局代理，保持规则模式；将公司内网域名后缀加入 `fake-ip-filter` 确保不被 Fake-IP 虚拟化，同时在 `rules` 最顶部插入 `DOMAIN-SUFFIX,corp.internal,DIRECT` 与公司内网 CIDR 网段直连规则。若公司使用独立硬件/软件 VPN 客户端抢占路由，则临时关闭 Clash 客户端的 TUN 模式，仅开启系统代理供浏览器与 IDE 使用。

### 案例三：利用 Mihomo `fallback` 与 `url-test` 构建晚高峰零感知容灾组
部分地区宽带在晚高峰 21:00–22:30 偶尔会出现单一中转入口机房抖动或临时割接。如果用户手动绑定死某一条节点，一旦入口维护就会全盘断流。

**解决方案**：利用 Mihomo 策略组中的 `fallback`（故障转移）机制，将同地区但属于不同国内入口城市（如深圳入口、上海入口、江苏入口）的三个节点放入同一个组内，设定健康检查地址与超时阈值。日常优先走第一顺位的最低延迟节点；一旦主入口发生丢包超时，Mihomo 会在后台自动无缝切换至第二顺位备用入口，用户浏览网页和对话几乎感知不到断线。

### 案例四：通过 `sniffer` 嗅探解决非标准端口或硬编码 IP 连接的规则失效
某桌面数据同步工具不走系统域名解析，而是直接向云端服务器的公网 IP 发起 HTTPS 请求，导致传统的 `DOMAIN-SUFFIX` 规则完全无法命中它，只能落入兜底规则。

**解决方案**：在 Mihomo 配置中启用 `sniffer` 模块并开启 `sniff-tls-sni` 与 `override-destination: true`。当该工具发起 TLS ClientHello 握手时，Mihomo 会瞬间从明文握手扩展中提取出目标域名（SNI），重新送入规则引擎匹配对应策略组，成功实现精准分流而不影响其他直连业务（详见 [分流规则原理与写法](/knowledge/routing-rules)）。

## 十、Mihomo 配置文件安全审计与第三方规则信任边界

由于 Mihomo 支持远程加载 `proxy-providers`、`rule-providers` 以及各种社区魔改配置模板，盲目复制网上的“超级配置”可能引入严重安全隐患：

1. **绝不直接导入来历不明的完整 `config.yaml`**：一份完整的远程配置不仅包含分流规则，还可能内置恶意节点的 `proxies`、劫持上游 DNS 解析的 `nameserver`，甚至在规则顶部把特定网银、交易所或登录认证域名定向到攻击者控制的中转服务器。最稳妥的做法是始终以机场官方下发的标准订阅为底座，仅叠加你自己看得懂的轻量级本地 Override 覆写。
2. **审慎选择远程 `rule-providers` 规则源**：优先引用社区公认且长期开源维护的规则仓库（例如主流 MetaCubeX / Loyalsoldier / blackmatrix7 等开源分支），避免使用无源码的私人短链规则。
3. **关闭不必要的高危调试接口**：若非本地开发者对接 Web 面板，建议为 `external-controller` 设置强随机 `secret` 密码并严格绑定在 `127.0.0.1` 回环地址上。
4. **定期备份个人的 Override 覆写片段**：虽然机场订阅本身可以随时从后台重新拉取，但你在本地精心调试好的分流覆写规则（如 AI 专属正则策略组、公司内网 `fake-ip-filter` 与特定进程直连规则）是宝贵的个人配置资产。建议将覆写 YAML 片段妥善保存在本地笔记或私有加密仓库中，换电脑或重装系统时几秒即可还原完整工作环境。

## 十一、常见问题（FAQ）

### 1. Mihomo 和原来的 Clash、Clash.Meta 是什么关系？
原版 Clash 内核于 2023 年底停止维护；**Clash.Meta** 原本是基于 Clash 开发的开源增强分支，随后项目正式更名为 **Mihomo**（仓库地址 `MetaCubeX/mihomo`）。现在大家常说的 Clash.Meta 内核，指的就是 Mihomo。

### 2. 我用的机场后台写着“Clash 订阅”，能直接用在内含 Mihomo 内核的客户端里吗？
完全可以。Mihomo 对标准 Clash YAML 配置保持高度向后兼容，只要机场的订阅链接格式合法，导入 Clash Verge Rev 或 FlClash 后均可直接运行，而且还能无缝享受到 Mihomo 更强的协议兼容性。

### 3. 为什么 Mihomo 的配置文件里经常看到 `no-resolve`？是什么意思？
在写 `GEOIP,CN,DIRECT,no-resolve` 这类基于 IP 的规则时，加上 `no-resolve` 表示“如果当前请求还是一个域名（尚未解析出 IP），先不要立刻触发 DNS 解析，跳过这条 IP 规则继续往下匹配后面的域名规则”。这能有效避免因为过早触发本地 DNS 查询而引发的延迟或 DNS 泄漏。

### 4. Mihomo 内核的 `external-controller` 端口安全吗？
如果将其监听地址设为 `127.0.0.1:9097`（仅限本机访问），安全性较高；**切勿在公共 Wi-Fi 或未设密码保护的路由器上将其设为 `0.0.0.0` 且不设 `secret` 密钥**，否则同一局域网内的其他人都可以控制你的代理节点甚至读取连接记录。

### 5. 更新 Mihomo 内核需要重新买机场订阅吗？
不需要。内核只是本地运行程序，机场订阅是远程下发的节点配置信息，两者互相独立。升级客户端或内核不会影响你已购买的套餐流量与节点列表。

### 6. Mihomo 配置里的 `tcp-concurrent` 和 `find-process-mode` 开启后有什么实际体感差异？
开启 `tcp-concurrent: true` 后，当一个海外域名（如 `github.com` 或大型 CDN 节点）解析出多个 IP 地址时，Mihomo 会并发向它们发起连接并择优使用最先响应的那一条，这在跨国公网轻微抖动时能明显缩短网页首屏白屏时间；而 `find-process-mode` 则决定了 Mihomo 是否追踪发起请求的本机进程名称（如 `curl.exe`、`chrome.exe`），只有当你在 `rules` 里使用了 `PROCESS-NAME` 规则时才需要开启它，否则关闭可节省少量系统资源。

### 7. 为什么我在 Mihomo 日志里看到某些连接显示 `use default` 而不是 `use Proxy`？
这说明该请求既没有命中你配置里的 `DIRECT` 规则，也没有命中特定的海外规则组，最终落入了配置末尾兜底的 `MATCH` 规则。如果你的配置文件末尾写的是 `MATCH,Proxy`（或默认代理策略组名），那么它依然会走代理出去；只有当 `MATCH` 指向 `DIRECT`（即白名单模式）时，未命中规则的流量才会直连。

### 8. 如何安全地把机场订阅里的几百个节点精简成自己常用的十几个？
利用 Mihomo 原生的 `exclude-filter` 正则过滤功能即可无损实现。例如在策略组中设置 `exclude-filter: "(?i)(倍率|到期|官网|剩余|实验|下载)"` 或者只通过 `filter: "(?i)(香港|日本|新加坡|美国)"` 保留四大高频地区节点。这样每次更新订阅时，提示信息节点与高倍率冷门节点会自动被隐藏，节点选择列表会清爽很多。

### 9. 升级 Mihomo 内核版本后出现配置文件报错无法启动怎么办？
开源内核在演进过程中偶尔会收紧不规范的旧配置字段校验，或者调整某些实验性传输参数。在升级桌面客户端前，建议养成先导出或备份当前正常运行的配置快照的习惯；如果升级后发现机场下发的旧订阅无法加载，可在客户端内核切换菜单中临时回退至上一个稳定版本，同时联系服务商后台更新配置文件生成模板以兼容最新内核特性。

## 十二、上下游关联知识与专题导航

- [客户端教程总览](/tutorials/)
- [Clash Verge Rev 使用教程](/tutorials/clash-verge-rev)
- [FlClash 全平台使用教程](/tutorials/flclash)
- [分流规则原理与自定义写法](/knowledge/routing-rules)
- [DNS 解析与防泄漏完整指南](/knowledge/dns)
- [TUN 模式是什么：虚拟网卡与混合栈解析](/knowledge/tun-mode)
- [规则模式、全局模式与直连模式区别](/knowledge/routing-modes)

## 十三、参考资料与核验记录

- Mihomo（MetaCubeX/mihomo）官方 Wiki 文档 — 配置结构、Sniffer、DNS 与 TUN 模式说明
- IETF RFC 8484 — DNS Queries over HTTPS (DoH)
- Clash Verge Rev 官方合并覆写（Merge & Script）规范文档
- **最近实质更新**：2026-12-18（全面扩充至 V6.0 深度技术教程规范）
