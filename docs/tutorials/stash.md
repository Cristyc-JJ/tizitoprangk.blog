---
title: Stash 使用教程：iOS 与 macOS 原生 Clash 内核配置指南｜梯子TOP榜
description: 2026-2027 苹果生态全平台 Clash/Mihomo 规则客户端 Stash 完整教程，详解 iCloud 同步、策略组覆写、Rule-Provider 分流、DNS 设置与网络扩展排障。
---

# Stash 使用教程：iOS 与 macOS 原生 Clash 内核配置指南

## 一、直接结论

**Stash** 是专为 Apple 生态（iPhone、iPad、macOS、Apple TV）打造的商业代理客户端，其核心竞争力在于**原汁原味兼容 Clash / Mihomo（Clash.Meta）YAML 配置体系**，同时深度适配苹果原生的 `NetworkExtension` 框架与 SwiftUI 交互体验。对于习惯在桌面端使用 Clash Verge Rev、希望在 iPhone 与 Mac 上无缝复用同一套机场 Clash 订阅与分流策略组，且看重 iCloud 多设备配置同步的用户而言，Stash 是目前苹果生态中体验最连贯的选择。

需要客观说明的是，Stash 属于付费买断软件（价格高于 Shadowrocket，且 iOS/iPadOS 与 macOS 版本有时分拆或采用独立定价策略，购买前请以 App Store 实际页面为准），且在中国大陆区 App Store 无法直接搜索下载，需要外区 Apple ID。

## 二、适用人群与阅读价值

本教程主要面向拥有多台苹果设备（例如同时使用 iPhone、iPad 与 MacBook）的进阶用户、希望直接利用机场现成 Clash 策略组（如“自动选优”“流媒体解锁”“AI 专属分组”）而不愿重新折腾规则语法的订阅制用户，以及需要借助 HTTP 抓包与脚本覆写调试网络请求的开发者。

## 三、核心架构与协议兼容能力

与基于自研简单规则引擎的客户端不同，Stash 在苹果沙盒内完整实现了一套高度兼容 **Mihomo（Clash.Meta）** 规范的路由与传输内核：
- **原生 YAML 与策略组兼容**：支持 `url-test`（自动测速选优）、`fallback`（故障转移）、`load-balance`（负载均衡）与 `select`（手动选择）等全部 Clash 策略组类型。
- **现代协议全面支持**：涵盖 Shadowsocks（含 AEAD-2022）、Trojan、VMess、VLESS（含 XTLS-Reality）、Hysteria2 与 TUIC（具体支持细节随 App Store 版本迭代更新，详见 [VLESS 协议解析](/knowledge/vless) 与 [Hysteria2 协议解析](/knowledge/hysteria2)）。
- **苹果原生网络栈集成**：在 iOS/iPadOS 上通过 PacketTunnelProvider 接管流量，在 macOS 上同样以系统级网络扩展（Network Extension）或系统代理模式运行，无需手动折腾命令行守护进程。

## 四、正版获取与初始化配置

### 1. 外区 Apple ID 购买与下载

由于合规原因，Stash 仅在海外区 App Store 上架。请使用本人注册或安全可靠的美区、港区等外区 Apple ID，仅在 **App Store 内** 登录购买下载（切勿在系统“设置 → iCloud”登录共享账号）。下载完成后可切回大陆区主力账号，但开启 Stash 内置的 **iCloud 同步** 功能时，需确保当前设备系统 iCloud 处于同一登录账号下才能在多台设备间同步自定义覆写与配置。

### 2. 导入 Clash 订阅配置文件

1. 登录机场服务商面板（如 [边缘节点](/brands/bianyuanjiedian)、[速界](/brands/sujie) 或 [大佬云](/brands/dalaoyun) 等支持标准 Clash 订阅的品牌），复制 **Clash / Mihomo 订阅链接**。
2. 打开 Stash，进入 **设置（Settings）→ 配置文件（Config）** 或首页配置入口，点击 **从 URL 下载（Download from URL）**。
3. 粘贴订阅链接并命名，点击下载。Stash 会自动校验 YAML 语法合法性，若语法无误则直接加载并激活该配置。
4. 建议在配置文件详情中开启 **自动更新（Auto Update）**，间隔可设为 12 或 24 小时。

### 3. 启动连接与授权 VPN 配置

返回首页，点击顶部的 **启动（Start）** 开关。首次启动时，iOS 或 macOS 会弹窗请求添加 VPN 配置（macOS 还可能提示允许系统网络扩展，需前往“系统设置 → 隐私与安全性”点击允许）。授权完成后即可开始分流。

## 五、核心功能深度解析：策略组、覆写与 DNS

### 1. 善用 Clash 策略组与出站模式

在 Stash 的 **出站模式（Outbound Mode）** 中，同样提供：
- **规则模式（Rule）**：日常主力模式，依据配置中的 `rules` 与 `rule-providers` 精准分流。
- **全局模式（Global）**：所有流量强制通过 `GLOBAL` 策略组指定的单一节点转发，仅适合排查疑难连通问题。
- **直连模式（Direct）**：全部流量直连，不经过海外节点。

Stash 的一大亮点在于对 **策略组面板** 的可视化呈现：你可以在首页直接展开机场预设的“ChatGPT 专用”“Netflix 区域”“自动测速”等分组，快速将 AI 工具锁定在新加坡或日本节点，同时让其余日常海外网页走香港低延迟节点，彼此互不干扰。

### 2. 配置覆写（Override）：在不破坏订阅的前提下定制规则

很多用户在导入机场订阅后，发现服务商自带规则不够完善（例如缺少最新的 AI 编程工具域名，或者把某个国内冷门网站误判走了代理）。如果直接手动修改下载下来的 YAML 文件，下次订阅自动更新时改动就会被清空。

Stash 提供了与 Clash Verge Rev 类似的 **覆写（Override）** 机制（支持 Tile 或 YAML/JS 覆写）：
- 你可以编写或导入一段轻量级覆写规则，仅在 `rules` 顶部追加几条自定义规则（如 `DOMAIN-SUFFIX,cursor.sh,AI` 或 `DOMAIN-SUFFIX,internal.company,DIRECT`）。
- 每次订阅从机场服务器拉取最新节点列表时，Stash 会自动将你的覆写规则重新叠加生效，真正实现“节点跟随机场同步、分流逻辑掌握在自己手里”。

### 3. DNS 解析与 Fake-IP 机制

Stash 内置完整的 DNS 模块，默认支持 **Fake-IP** 与 **Redir-Host** 两种模式：
- 在移动端与桌面端日常使用中，保留配置文件默认的 **Fake-IP**（通常分配 `198.18.0.0/16` 保留网段）能够彻底消除本地 DNS 延迟并防止 DNS 泄漏，同时提升规则匹配准确率（详见 [DNS 解析与防泄漏](/knowledge/dns)）。
- 需要注意的是，如果手机需要连接某些对真实 IP 有校验的企业内网 VPN 或银行特殊控件，可在覆写配置中把对应域名加入 `fake-ip-filter` 直连解析名单。

### 4. HTTP 抓包与 MitM（进阶功能）

对于开发者或需要排查接口报错的用户，Stash 内置了流量监控与 HTTP/HTTPS 抓包（MitM）能力。通过在设备中信任 Stash 生成的本地根证书，开发者可以在手机端直接查看指定域名的请求头、响应状态码与耗时分布。**安全提醒**：日常非调试状态下，不建议长期全局开启 MitM 解密，且绝对不要将未信任来源的第三方证书或解锁脚本随意导入 MitM 列表中。

## 六、与 Shadowrocket、Clash Verge Rev 的横向对比

- **Stash vs Shadowrocket（iOS）**：Shadowrocket 价格更便宜、包体更轻，对单节点与非 Clash 格式链接兼容极强；Stash 则胜在**原生 Clash 策略组体验、优雅的界面可视化以及 Apple 全家桶（含 macOS/tvOS）一致的操作逻辑**。如果你同时在 Windows/Mac 上用惯了 Clash Verge Rev，转到 iPhone 上用 Stash 几乎零学习成本。
- **Stash vs Clash Verge Rev（macOS）**：在 Mac 上，Clash Verge Rev 免费开源且支持丰富的社区脚本与自定义内核切换；Stash 则是原生 Swift 编写的苹果应用，界面细节、与 macOS 系统休眠唤醒的兼容性以及通过 iCloud 与 iPhone 同步配置的能力更胜一筹，但需要付费购买。

## 七、核心优势与客观局限

**核心优势**：
1. **Clash 生态无缝迁移**：机场提供的标准 Clash 订阅链接无需任何格式转换即可直接导入，策略组、图标与分流逻辑完整保留。
2. **iCloud 多端同步体验极佳**：在 Mac 上调试好的覆写规则或配置文件，可通过 iCloud 自动同步至 iPhone 和 iPad，极大降低多设备维护成本。
3. **原生 SwiftUI 与系统级稳定性**：内存控制优秀，对苹果系统的睡眠唤醒、网络切换响应迅速。

**客观局限**：
1. **价格门槛相对较高**：相比十几元人民币即可买断的 Shadowrocket 或完全免费的开源客户端，Stash 的购买成本更高。
2. **对非 Clash 格式支持有限**：遇到只提供 `vless://`、`ss://` 纯节点文本或 sing-box JSON 的小众机场，无法直接当成订阅导入，需手动转换或使用支持 Clash 订阅的机场。
3. **闭源商业软件**：无法自行编译或替换内部内核版本，新协议跟进完全依赖官方发版节奏。

## 八、常见配置误区与避坑指南

1. **导入了 v2ray/Shadowrocket 专属订阅链接导致 YAML 解析失败**：Stash 只认标准 Clash YAML 格式的订阅链接（或带有 `clash` 参数的通用订阅）。在机场后台复制链接时，务必认准“Clash 订阅”。
2. **在 macOS 上同时开启 Stash 与 Clash Verge Rev**：两个软件都会尝试接管系统代理或注册虚拟网卡，同时运行必然引发端口与路由表冲突。同一台 Mac 上请只保留一个正在运行的代理客户端。
3. **过度堆砌复杂的第三方覆写脚本与大型规则集**：在 iPhone 上加载动辄数十万行的超大规则集或高频执行的 JS 脚本，会显著增加 `NetworkExtension` 的内存占用（iOS 对网络扩展有严格的内存上限，约 50MB 左右），极易导致系统强制杀掉后台进程而频繁断流。保持精简高效的 `rule-providers` 才是移动端正道。
4. **忘记在 macOS 休眠前检查节点状态**：部分公司内网环境切换到家庭网络时，若本地 DNS 缓存未刷新，可点击一次 Stash 内的“刷新 DNS 缓存”或重连开关。

## 九、实操诊断与常见报错排查

### 1. 导入订阅时提示 YAML 语法错误或下载失败
- 检查复制的链接是否为 **Clash 格式**；部分机场的订阅链接会根据请求 User-Agent 返回不同格式，若在电脑浏览器下载文本后导入，确保内容以 `proxies:`、`proxy-groups:` 等 YAML 字段开头。
- 若因机场主域名被临时屏蔽导致下载超时，可参考 [订阅更新失败的原因](/knowledge/subscription-errors) 切换备用域名或先通过可用节点拉取。

### 2. iOS 后台频繁掉线、锁屏一会儿就断网
- 排查是否加载了体积过大的广告拦截规则或 GeoIP 数据库导致 `NetworkExtension` 内存溢出被系统回收。尝试在配置中精简规则集，关闭非必要的 MitM 抓包与全量日志记录。
- 确保已在 Stash 设置中开启 **按需连接（Connect On Demand）**，使网络波动后系统能自动拉起隧道。

### 3. 开启 Stash 后，特定 AI App（如 ChatGPT/Claude）仍报地区错误
- 在 Stash 首页的 **策略组** 中，确认对应 AI 分组（或 `Proxy` 默认组）已手动切换至日本、新加坡或美国节点，而非处于“自动选择”恰好选到了香港节点。
- 打开 Stash 的 **请求（Requests）** 监控面板，查看访问 `chatgpt.com` 或 `claude.ai` 时的出站策略是否为预期节点；若显示 `DIRECT`，说明配置文件缺乏对应规则，需通过 **Override 覆写** 补充域名分流。

## 十、Apple 生态深度优化：iCloud 同步、Mac 休眠与内存控制

要在多台苹果设备上长期稳定运行 Stash，以下几个针对 Apple 生态特性的调优建议非常关键：

1. **合理规划 iCloud 同步的边界**：当你把 Mac 上的主力配置通过 iCloud 同步到 iPhone 时，要注意两台设备的硬件资源差异。Mac 拥有数十 GB 内存，加载全量 `GeoSite` 与大型 `rule-providers` 毫无压力；但 iPhone 的系统网络扩展严格受限于大约 50MB 内存红线。因此，如果你的配置文件将在 iPhone 上共用，建议在 `geodata-mode` 和远程规则集体积上保持克制，优先选用精简规则集或关闭非必要的全量广告拦截列表，避免“Mac 上丝滑无比、iPhone 上频繁崩溃重启”。
2. **macOS 合盖休眠与网络唤醒处理**：MacBook 合盖进入睡眠再重新唤醒时，物理网卡的 IP 地址与网关可能会发生变更。Stash 依托苹果原生 Network Extension 能够较好地感知网络状态变化，但如果在公司有线扩展坞与无线热点之间快速切换，偶尔仍会出现旧的 TCP 长连接半开挂起。此时无需重启软件，在 Stash 菜单栏图标中点击“断开所有连接（Close All Connections）”或快速开关一次即可清空旧连接池。
3. **配合“按需连接”与 Wi-Fi 例外列表**：在 iOS 端进入 Stash 设置，开启按需连接后，可以为信任的家庭路由器（若家里已部署旁路由透明代理）设置“SSID 例外直连”，做到回家连 Wi-Fi 自动让位于家中旁路由、出门切 5G 自动无缝接管，彻底消除双层代理嵌套。

## 十、Stash 购前与日常使用中的节点协议选型建议

在 iPhone 和 Mac 上使用 Stash 时，由于苹果硬件性能优异但 iOS 后台网络扩展对电量与内存较为敏感，节点与协议的挑选也有讲究：

1. **全天候挂机省电首选**：日常连接微信、X、Telegram 与网页查阅时，优先选用机场提供的 **Trojan**、**Shadowsocks-2022** 或 **VLESS-Reality** 节点。这类协议在苹果 A 系列与 M 系列芯片的硬件 AES/ChaCha20 指令集加速下功耗极低，全天挂机几乎感觉不到额外发热。
2. **移动弱网与高丢包环境备选**：当你身处海外酒店偏远 Wi-Fi、高铁车厢或机场候机厅等高丢包弱网环境时，可在 Stash 策略组中临时切换至 **Hysteria2** 或 **TUIC** 节点，借助 QUIC 的高效拥塞控制快速拉起网页与视频加载。
3. **固定 AI 节点避免 `url-test` 频跳**：切勿把 ChatGPT 或 Claude 所在的策略组设为自动测速优选，固定单一高纯净度的日本、新加坡或美国节点，才能最大程度降低账号风控概率。

## 十一、典型场景配置案例

### 案例一：MacBook + iPhone 双持用户的无缝协同
某产品经理日常在公司使用 MacBook Pro，通勤和出差使用 iPhone，订阅了支持标准 Clash 下发的机场服务。

**解决方案**：在两台设备上均安装 Stash 并开启 iCloud 同步。在 Mac 端导入机场 Clash 订阅后，创建一个轻量级 Override 覆写，将 OpenAI/Claude 域名强制分流到“美国/日本组”，将公司内网域名设为 `DIRECT`。配置保存后自动通过 iCloud 同步到 iPhone，双端策略完全一致，无需重复配置。

### 案例二：在 Apple TV（tvOS）上观看 Netflix 与 Disney+ 4K
家庭客厅的 Apple TV 4K 需要直接解锁海外流媒体（需 tvOS 17 及以上系统支持 VPN 应用）。

**解决方案**：在支持 tvOS 的同体系方案中同步配置文件，通过 Stash 策略组将 Netflix 与 Disney+ 流量单独定向至具备原生流媒体解锁能力的台湾或新加坡节点，而 Apple TV 本身的系统更新与国内投屏流量保持直连，客厅追剧零折腾（详见 [Netflix 流媒体解锁与画质指南](/scenarios/netflix)）。

### 案例三：高频差旅用户配合机场多入口节点避免单点故障
某跨境商务顾问经常往返北京、上海与深圳出差，不同城市酒店的电信、联通与移动宽带对同一机场入口的连通表现差异很大，有时在深圳极快的节点到了北京反而延迟飙升。

**解决方案**：在 Stash 中导入支持多地 BGP 入口的专线品牌订阅（如 [边缘节点](/brands/bianyuanjiedian) 或 [大佬云](/brands/dalaoyun)），并新建一个类型为 `fallback`（故障转移）或 `url-test`（自动测速）的日常浏览策略组，将“深圳入口”“上海入口”“北京入口”全部纳入其中。每到一个新城市酒店，Stash 会在后台自动筛选本地宽带连接最快的那条入口链路；而对于需要固定 IP 防风控的 Claude 和银行后台，则单独保留一个手动 `select` 策略组锁定日本或美国节点，兼顾了出差灵活性与账号安全性（选型前亦可参考 [购前核验指南](/guides/pre-purchase-verification)）。

### 案例四：利用 Stash 规则与脚本日志快速定位 App 异常报错
某用户在 iPhone 上打开一款海外金融工具 App 时频繁提示“网络连接失败”，但同一节点下 Safari 打开其官网却完全正常。

**解决方案**：打开 Stash 的 **请求（Requests）** 实时日志列表，重新点击一次该 App 的登录按钮，观察日志中瞬间刷出的域名请求。很快发现该 App 底层调用了一个冷门的第三方验证接口域名，且由于未命中默认规则而意外走了 `DIRECT` 导致超时。通过创建一条轻量 Override 覆写规则将该域名加入 `PROXY` 策略组后，App 立即恢复正常登录，整个排查过程不到两分钟。

## 十一、常见问题（FAQ）

### 1. 买了 iOS 版 Stash，macOS 上还需要单独买吗？
App Store 的跨平台授权策略可能随开发者版本调整（通用购买或独立应用），请以当前 App Store 购买页面是否标注“支持 iPhone、iPad 与 Mac”为准；若仅需在 Mac 上免费使用同等 Clash 内核体验，完全可以直接安装开源免费的 [Clash Verge Rev](/tutorials/clash-verge-rev)。

### 2. Stash 支持 Mihomo 的全部新特性吗？
Stash 兼容绝大部分主流 Clash/Mihomo 语法与协议（如 VLESS-Reality、Hysteria2、Rule-Providers），但由于它是独立实现的苹果端内核而非直接套壳开源 Mihomo 二进制文件，极少数非常冷门的实验性字段可能存在兼容差异，导入时以实际校验提示为准。

### 3. 为什么 Stash 里的自动测速（url-test）总是跳来跳去？
`url-test` 默认每隔几分钟会对组内所有节点测速并切到延迟最低的节点。对于访问 AI 工具（如 Claude、ChatGPT）或登录银行/工作账号，频繁切换出口 IP 极易触发风控拦截。建议将“AI 工具”或“工作”策略组设为 `select`（手动固定节点），仅把普通网页浏览组设为自动测速。

### 4. 开启 Fake-IP 后会影响 iPhone 的隔空投送（AirDrop）或局域网投屏吗？
正常配置文件都会包含 `skip-proxy` 与局域网私有 IP 直连规则，不会影响 AirDrop 和局域网投屏。若遇到个别智能家居 App 异常，检查配置中是否包含完整的 `192.168.0.0/16`、`10.0.0.0/8` 直连与 `fake-ip-filter` 过滤列表。

### 5. Stash 的日志和请求记录会占用很多手机存储空间吗？
不会。Stash 的请求记录默认保存在内存中并有条数上限，重启或清理缓存即可释放；除非长期开启抓包并保存完整请求体，否则不会产生明显存储占用。

### 5. Stash 的流量统计和日志功能会泄露隐私吗？
不会主动对外上传。Stash 的请求日志与连接监控完全保存在你的设备本地内存中，主要供用户自己查看某个 App 的域名请求命中了哪条分流规则（方便排查为什么某网站没走代理）。如果你注重本地隐私或想进一步节省内存，可以在设置中关闭详细的请求体记录，仅保留基本的连接状态统计。

### 6. 为什么我用 Stash 导入了某机场的订阅后，节点列表是空的？
常见原因有两个：第一，你复制的不是 **Clash 格式订阅链接**，而是 V2Ray 或通用 Base64 链接，导致 Stash 无法识别 YAML 结构；第二，机场后台为了兼容旧版客户端，下发的配置中缺少 `proxies:` 字段或存在非标准缩进语法，导致校验失败。此时可以登录机场后台重新找带 `clash` 字样的专属链接，或者先用浏览器打开订阅链接确认返回内容是否为合法 YAML 文本。

### 7. 在 iPhone 上用 Stash 配合蜂窝数据切换 Wi-Fi 时，为什么偶尔还是会卡一下？
任何基于 `NEPacketTunnelProvider` 的代理应用，在物理网络从 Wi-Fi 切换到 5G 的瞬间，底层旧 IP 地址失效，正在传输的 TCP 长连接必然需要重新握手。Stash 已经通过按需连接与多路复用机制尽量缩短重连耗时；若希望在切换基站时几乎零感知断流，可以优先选择订阅中基于 QUIC/UDP 的 **Hysteria2** 或 **TUIC** 协议节点（如果机场提供），或者关闭“同时连接多个无效测速任务”以减少切换时的信令拥塞。

### 8. 怎么在 Stash 里彻底屏蔽某个软件联网或屏蔽特定广告域名？
通过 Stash 的 **Override（覆写）** 功能，你可以在规则最顶部追加 `DOMAIN-SUFFIX,目标域名,REJECT` 或 `PROCESS-NAME,目标进程,REJECT`（macOS 端有效）。所有命中 `REJECT` 策略的请求都会在本地内核层被直接丢弃，既不走代理也不走直连，响应最快且不消耗任何流量。

## 十二、上下游关联知识与专题导航

- [客户端教程总览](/tutorials/)
- [Shadowrocket（小火箭）使用教程](/tutorials/shadowrocket)
- [Clash Verge Rev 使用教程](/tutorials/clash-verge-rev)
- [iPhone 科学上网完整指南](/tutorials/iphone-guide)
- [macOS 桌面端代理完整配置指南](/tutorials/macos-guide)
- [分流规则原理与自定义写法](/knowledge/routing-rules)
- [DNS 解析与防泄漏完整指南](/knowledge/dns)

## 十三、参考资料与核验记录

- Stash 官方文档（Docs）— 配置文件格式、Override 覆写与 iOS NetworkExtension 内存限制说明
- Mihomo（Clash.Meta）配置规范参考
- Apple `NEPacketTunnelProvider` 官方开发框架说明
- **最近实质更新**：2026-12-18（全面扩充至 V6.0 深度技术教程规范）
