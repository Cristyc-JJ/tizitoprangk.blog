---
title: 分流规则原理与写法指南：规则/全局/直连模式、Rule-Provider 与匹配顺序｜梯子TOP榜
description: 深入解析代理客户端规则模式、全局模式与直连模式的区别，剖析分流规则底层匹配顺序、DOMAIN/IP-CIDR/GEOIP/PROCESS-NAME 语法、no-resolve 参数作用与 Sniffer 嗅探协同。
---

# 分流规则原理与写法指南：规则/全局/直连模式、Rule-Provider 与匹配顺序

## 一、直接结论

**分流规则（Routing Rules）** 是决定你的网络请求“走国内宽带直连（`DIRECT`）”“通过海外代理节点转发（`PROXY`）”还是“直接本地拦截丢弃（`REJECT`）”的核心交通信号灯。一份优秀且维护良好的分流规则配置，能够让你在不频繁手动开关梯子的前提下，同时实现**国内 App 满速直连、海外网页与流媒体无缝加速、以及 AI 工具自动锁定合规地区节点**。

在客户端执行分流时，有一条必须牢记的铁律：**所有规则严格按照从上到下（Top-to-Bottom）的顺序逐条匹配，一旦命中第一条符合条件的规则，匹配流程立即终止并执行对应动作，后续规则不再理会**。绝大多数“明明写了规则却没生效”或“国内网站突然变慢”的疑难问题，根源都在于选错了运行模式（如误开全局模式）、规则顺序颠倒，或滥用了不带 `no-resolve` 的 IP 规则。

## 二、适用人群与阅读价值

本篇适合分不清客户端顶部“规则 / 全局 / 直连”三种模式究竟该开哪一个的新手用户、希望看懂机场订阅里密密麻麻的 `DOMAIN-SUFFIX`、`GEOIP`、`RULE-SET` 到底代表什么的进阶读者，以及准备通过 Clash Verge Rev、Stash 或 sing-box 的“配置覆写（Override/Merge）”功能为 Cursor、Claude 或公司内网定制专属分流规则的技术人员。

## 三、核心运行模式对比：规则模式、全局模式与直连模式

打开任何主流代理客户端（Clash Verge Rev、FlClash、Stash、Shadowrocket、v2rayN），最显眼的位置通常都有三个核心运行模式开关。理解这三者的本质差异，是正确使用分流规则的前提：

### 1. 规则模式（Rule Mode，日常 99% 场景首选）
- **工作原理**：所有进入客户端内核的网络请求，都会严格按照配置文件中的 `rules` 列表从上到下逐条比对。国内域名与国内 IP 命中 `DIRECT` 走本地物理宽带直连，海外常见网站命中 `PROXY` 走指定代理节点组，广告或异常探测命中 `REJECT` 直接丢弃。
- **核心优势**：兼顾国内外访问速度与流量节省——访问淘宝、微信、B 站不绕路不卡顿，也不消耗机场套餐流量；同时海外业务按地区自动分流（例如流媒体走香港/新加坡，AI 工具走美国/日本）。

### 2. 全局模式（Global Mode，仅限特定排查或极端场景）
- **工作原理**：完全跳过配置文件中成千上万条 `rules` 分流规则，将**所有流量**（除极少数底层防环路保留规则外）无条件打包转发给 `GLOBAL` 策略组当前选中的单一节点。
- **核心局限与误区**：新手最常犯的错误就是“觉得规则模式不够稳，干脆一直开着全局模式”。这样做会导致三个严重问题：第一，微信、支付宝、国内网盘和淘宝流量全部先出国绕一圈再回国，速度暴跌且极易触发国内 App 异地登录风控；第二，所有国内视频与游戏下载流量全部按倍率消耗你的机场套餐余额；第三，无法同时实现“GitHub 走香港高速线 + Claude 走美国纯净线”的精细多地区协同。**全局模式仅推荐用于临时诊断“是不是分流规则写坏了导致某个网站打不开”**。

### 3. 直连模式（Direct Mode，临时纯本地通行）
- **工作原理**：同样跳过复杂的代理分流规则，将所有请求直接交由本地物理网卡直连出去，**不经过任何海外代理服务器**。
- **与直接“退出代理软件”的区别**：在开启直连模式时，客户端底层的系统代理或 TUN 虚拟网卡、内置加密 DNS（如 DoH / Fake-IP 引擎）依然可以保持运行。当你需要临时彻底关闭所有节点加速（比如联机玩国服游戏、连公司内网或测试本地宽带裸连速度），又不想彻底退出软件或破坏本地配置时，切换到直连模式是最便捷的一键旁路方案。

| 运行模式 | 是否执行 `rules` 规则 | 国内流量路径 | 海外流量路径 | 典型适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **规则模式（Rule）** | 是（逐条匹配） | 本地宽带直连 | 按规则分配至对应地区节点 | 日常办公、AI 工具、影音娱乐主力 |
| **全局模式（Global）** | 否（全量转发） | 绕道海外节点（慢且耗流量） | 全部走 `GLOBAL` 指定节点 | 临时排查规则故障、全流量单出口测试 |
| **直连模式（Direct）** | 否（全量直连） | 本地宽带直连 | 本地宽带直连（受阻断站点不通） | 国服游戏、内网调试、测本地裸网速 |

## 四、核心规则语法类型全解析

在**规则模式**下，无论是 Mihomo（Clash 生态）、sing-box 还是 Shadowrocket，其核心分流规则都可以归纳为五大匹配维度：

| 规则类型 | 匹配依据 | 是否触发 DNS 解析 | 性能开销 | 常见写法与适用范围 |
| :--- | :--- | :--- | :--- | :--- |
| **`DOMAIN`** | 完整域名精确相等 | 否 | 极低 | 精准锁定单一子域名（如 `api.openai.com`） |
| **`DOMAIN-SUFFIX`** | 域名后缀匹配（含各级子域） | 否 | 极低 | 最主力写法，覆盖主域及全部子域（如 `claude.ai`） |
| **`DOMAIN-KEYWORD`** | 域名包含关键词 | 否 | 低 | 模糊匹配，易误伤正常站点，日常慎用 |
| **`IP-CIDR` / `IP-CIDR6`** | 目标 IP 地址段 | 取决于 `no-resolve` | 极低 | 放行局域网私有网段或特定纯 IP 服务 |
| **`GEOIP`** | MaxMind/GeoIP 国家库 | 取决于 `no-resolve` | 低 | 兜底判断中国大陆 IP（`GEOIP,CN,DIRECT`） |
| **`PROCESS-NAME`** | 发起请求的本地进程名 | 否 | 低 | 桌面端强行锁定某软件（如 `Cursor.exe`、`WeChat.exe`） |
| **`GEOSITE` / `RULE-SET`** | 外部规则集/二进制数据库 | 视内部规则而定 | 极低（`.mrs`/`.srs`） | 模块化维护成千上万条分类域名或 IP 列表 |
| **`MATCH`（`final`）** | 无条件最终兜底 | 否 | 零 | 必须放在规则表最后一行 |

### 1. 域名匹配规则（最高效、最常用）
客户端在请求进入时首先提取目标域名（或通过 Sniffer 嗅探出的 SNI 域名）进行字符串匹配，**完全不需要触发额外 DNS 解析**：
- **`DOMAIN`（全字精确匹配）**：例如 `DOMAIN,api.openai.com,AI-Group`，仅当域名分毫不差等于 `api.openai.com` 时命中，不包含任何其他子域名。
- **`DOMAIN-SUFFIX`（域名后缀匹配，最主力）**：例如 `DOMAIN-SUFFIX,claude.ai,AI-Group`，会同时匹配 `claude.ai` 本身以及 `api.claude.ai`、`cdn.claude.ai` 等全部各级子域名，是日常写自定义分流最稳妥、最推荐的写法。
- **`DOMAIN-KEYWORD`（域名关键词匹配，慎用）**：例如 `DOMAIN-KEYWORD,google,PROXY`，只要域名任意位置包含 `google` 字符就命中。虽然写法偷懒，但容易误伤无关域名（例如某些带相同字母组合的国内分析域名），日常建议尽量用 `DOMAIN-SUFFIX` 替代。

### 2. IP 地址与地理位置规则
当请求直接针对纯 IP 地址发起（如某些不走域名的 P2P、游戏服务器或内网 IP），或前面的域名规则均未命中需要进一步按归属地兜底判断时，会用到 IP 规则：
- **`IP-CIDR` / `IP-CIDR6`（网段匹配）**：例如 `IP-CIDR,192.168.0.0/16,DIRECT`（放行家庭局域网）或 `IP-CIDR,10.0.0.0/8,DIRECT`（放行企业内网）。
- **`GEOIP`（国家/地区数据库匹配）**：依靠内置的 MaxMind GeoLite2 或开源优化版中国 IP 数据库，自动判断目标 IP 是否归属中国大陆（`GEOIP,CN,DIRECT`）。

### 3. 进程与端口规则（桌面端/路由器专属）
- **`PROCESS-NAME`（按进程名匹配）**：例如 `PROCESS-NAME,WeChat.exe,DIRECT` 或 `PROCESS-NAME,Cursor.exe,AI-Group`。在 Windows、macOS（开启 TUN 或系统支持时）非常实用，可以直接把某个内部域名极其复杂、难以梳理完整的桌面软件整体定向。注意 iOS 由于系统沙盒限制不支持进程名匹配，Android 端则更常使用系统级“按应用分流”。
- **`DST-PORT`（按目标端口匹配）**：较少单独使用，偶尔用于放行特定内网端口或拦截非标 UDP 443（QUIC）流量以强制应用回落更稳的 TCP。

### 4. 现代模块化规则集：`GEOSITE` 与 `RULE-SET`（`Rule-Provider`）
早期配置文件需要把几万条域名全部硬编码写进同一个 YAML 文件里，不仅文件臃肿几兆字节，每次域名变动还要手动改配置。现代内核引入了动态规则集与二进制编译格式：
- **`GEOSITE`**：例如 `GEOSITE,cn,DIRECT`、`GEOSITE,openai,AI-Group`。内核直接从本地数据库毫秒级检索。
- **`RULE-SET`（规则提供者）**：允许在配置中引用远程开源社区每日自动更新的模块化规则列表（例如专门维护的 `AI.list`、`Netflix.list`、`Advertising.list`），实现规则自动热更新。
- **`.mrs`（Mihomo）与 `.srs`（sing-box）二进制规则集**：新一代代理内核已经支持将上万条域名或 CIDR 预先编译成二进制前缀树（Trie）格式。相比传统纯文本 YAML 或 `.list` 列表，二进制规则集加载速度提升数倍，内存占用可降低 70% 以上，对 iOS 50MB 内存红线及软路由设备尤为关键。

### 5. 最终兜底规则：`MATCH`（或 sing-box 的 `final`）
必须放在规则列表的**最后一行**。当一个请求遍历完上面成千上万条规则都没有命中时，无条件执行 `MATCH` 指定的策略：
- **黑名单模式（主流机场默认）**：前面先写广告拦截（`REJECT`）、局域网与国内列表（`DIRECT`），最后一行写 **`MATCH,Proxy`**（剩余所有未知海外站点一律走代理）。这种模式对 95% 的普通用户最友好，不用担心某个新出的海外小众网站或第三方验证接口因为没写进规则而打不开。
- **白名单模式（极客精简风）**：前面只写明确需要代理的海外站点走 `Proxy`，最后一行写 `MATCH,DIRECT`（其余全部直连）。国内站点绝对不会误伤，但遇到冷门新外网或生僻 CDN 图片域名时需要频繁手动补规则。

## 五、深入理解关键细节：匹配顺序、`no-resolve` 与 Sniffer 嗅探

新手自己动手修改规则时，90% 的疑难杂症都源于以下三个底层机制：

### 1. 规则顺序错位导致“新加的规则不生效”
假设机场原配置的第 50 行写着 `GEOSITE,google,Proxy`，而你在配置文件**最末尾**（`MATCH` 前面）加上了一条 `DOMAIN-SUFFIX,gemini.google.com,US-Node`。由于请求到达第 50 行时就已经命中了宽泛的 `google` 规则并被送去 `Proxy`，内核**根本不会继续往下读到你的末尾规则**！
**铁律**：**越精细、越具体、优先级越高的自定义规则，必须插在规则列表的最顶部（越靠前越好）**；而 `GEOIP,CN` 和 `MATCH` 这类大范围兜底规则必须留在最底部。

### 2. 为什么 `GEOIP` 和 `IP-CIDR` 后面经常跟着 `no-resolve`？
假设你的配置中在中间位置写了一条 `GEOIP,CN,DIRECT`（没有加 `no-resolve`），而在更下面才写了某个海外域名的规则。当浏览器访问一个域名时，内核一旦读到 `GEOIP,CN` 这条 IP 规则，为了判断这个域名是不是中国 IP，**会立刻强行在本地触发一次 DNS 解析**！这不仅会拖慢请求速度、在本地 DNS 污染环境下把错误 IP 判为失效，还会引发本地 DNS 泄漏（详见 [DNS 解析与防泄漏](/knowledge/dns)）。

加上 **`no-resolve`** 后（即 `GEOIP,CN,DIRECT,no-resolve`），内核遇到纯域名请求时会直接跳过这条 IP 规则，继续往下匹配后面的域名规则；只有当请求本身就是一个纯 IP 连接（或者前面所有域名规则都没命中、且已经完成解析准备出站）时，才会动用 IP 判断。这是保障分流性能与防泄漏的核心细节。

### 3. Sniffer（流量嗅探）如何拯救纯 IP 请求？
在开启 [TUN 模式](/knowledge/tun-mode) 或使用部分手机 App 时，有些程序自己先用硬编码 DNS 查出了 IP，然后直接向一个纯 IP 发起 HTTPS 连接。此时内核入站看到的只有目标 IP 而没有域名，导致上面的 `DOMAIN-SUFFIX` 规则全部无法命中。

现代 Mihomo 和 sing-box 内核内置的 **Sniffer（协议嗅探器）** 会在连接建立的最初一瞬间，偷看一眼 TLS 握手的 `ClientHello` 数据包里的 **SNI（Server Name Indication）明文域名字段**，或 HTTP 请求头里的 `Host` 字段。一旦嗅探还原出真实域名，内核立刻用这个域名重新跑一遍 `DOMAIN` / `DOMAIN-SUFFIX` 规则，从而精准命中你为 AI 或流媒体编写的域名分流策略。

## 六、在商业机场与日常客户端中的实战应用

在当前主流客户端（[Clash Verge Rev](/tutorials/clash-verge-rev)、[Stash](/tutorials/stash)、[FlClash](/tutorials/flclash)）中，你不需要从零手写几万条规则，而是利用 **配置覆写（Merge / Override）** 功能，在机场下发的基础规则之上精准“打补丁”：

```yaml
# Mihomo 配置覆写示例：将核心 AI 与内网规则前置到最高优先级
prepend-rules:
  - DOMAIN-SUFFIX,internal.company.corp,DIRECT
  - DOMAIN-SUFFIX,claude.ai,US-AI-Group
  - DOMAIN-SUFFIX,anthropic.com,US-AI-Group
  - DOMAIN-SUFFIX,openai.com,US-AI-Group
  - DOMAIN-SUFFIX,chatgpt.com,US-AI-Group
  - PROCESS-NAME,Cursor.exe,US-AI-Group
```

- **AI 工具独立分流**：即便机场下发的默认规则把所有海外流量都扔进“节点选择（默认可能是香港）”，通过 `prepend-rules` 在顶部插入这几行规则，就能让日常网页继续走低延迟香港专线，而 Claude、ChatGPT 与 Cursor 自动锁定美国/日本合规地区节点，全线配合如 [边缘节点（EdgeNova）](/brands/bianyuanjiedian) 这类 `1x` 专线使用时，无需每次切全局节点。
- **公司内网与特定国内网站保护**：遇到冷门国内政务网、学校内网或企业域名被 `MATCH,Proxy` 误伤走代理时，在规则顶部加一行 `DOMAIN-SUFFIX,目标域名,DIRECT` 即可瞬间恢复本地直连。

## 七、常见配置误区与避坑指南

1. **在规则里盲目堆砌十万行“全网去广告规则集”**：在电脑上看似影响不大，但在 iOS（Stash/Shadowrocket）或低配路由器上，过多冗余正则与超大纯文本规则列表会迅速耗尽系统分配的 `NetworkExtension` 50MB 内存红线，直接导致后台隧道频繁闪退重启。日常保留精简的 `.mrs`/`.srs` 二进制核心规则即可，网页端去广告交给浏览器扩展（如 uBlock Origin）更高效。
2. **直接修改机场下载下来的缓存 YAML 文件**：手动改完本地缓存文件虽然当下生效，但只要客户端触发了一次“自动更新订阅”，你的修改就会被服务器最新下发的文件覆盖清空。任何个性化分流必须写在客户端的 **Override / Merge 覆写模块** 里。
3. **误删局域网私有 IP 直连规则**：如果删掉了 `IP-CIDR,192.168.0.0/16,DIRECT`、`IP-CIDR,10.0.0.0/8,DIRECT` 或 `IP-CIDR,172.16.0.0/12,DIRECT`，会导致开启代理（尤其是全局或 TUN 模式）后无法访问家里路由器后台（`192.168.1.1`）、NAS 存储和局域网打印机。
4. **用 `DOMAIN-KEYWORD` 粗暴代替 `DOMAIN-SUFFIX`**：例如写了 `DOMAIN-KEYWORD,ai,PROXY`，结果导致无数包含 `ai` 字母组合的国内网站（如 `baidu.com`、`bilibili` 相关接口或国内电商静态资源）全部惨遭误杀走代理，瞬间拖慢国内访问并偷跑流量。

## 八、实操诊断与常见报错排查

### 1. 怎么确认某个域名到底命中了哪一条规则？
**不要靠猜，直接看客户端的“连接（Connections）”面板**。在 Clash Verge Rev、Stash 或 FlClash 中，打开连接列表并在搜索框输入目标域名（例如 `claude.ai` 或 `taobao.com`）。每一条实时或历史连接记录都会清晰显示它命中的**具体规则名称**（如 `RuleSet(AI)`、`GeoIP(CN)` 或 `Match`）以及最终走出的**目标策略组与节点**。如果发现 `taobao.com` 竟然显示命中了 `Match` 并走了代理，说明你的国内规则库已过期、被破坏或被顶部的某条宽泛关键词规则截胡。

### 2. 加了 `DOMAIN-SUFFIX` 规则，但刷新网页依然走错节点
- **原因 A（长连接复用未断开）**：Chrome 等现代浏览器与服务器之间维持着 HTTP/2 或 HTTP/3 长连接。修改规则并重载配置后，旧的 TCP/QUIC 连接可能仍在继续复用旧节点。点击客户端“断开所有连接（Close All Connections）”或彻底重启浏览器再试。
- **原因 B（规则顺序被上层规则截胡）**：在“连接”面板里看清它实际命中的是哪一条规则，然后利用 `prepend-rules` 把你的新规则插到所有现有规则的最顶部。

### 3. 更新远程规则集（`Rule-Provider`）超时失败
许多远程 `rule-providers` 托管在 GitHub Raw 域名上，国内直连拉取极易超时。检查配置文件中对应 `rule-providers` 的更新代理策略（如在 Clash Verge Rev 中允许内核自身或通过代理更新规则集，或使用官方可信开源 CDN 镜像源），也可参考 [Clash 规则解析异常排查](/troubleshooting/clash-rule-error)。

## 九、典型场景案例分析

### 案例一：用 `PROCESS-NAME` 解决国产网游更新器走错代理的卡顿
某玩家在 Windows 上开启了 Clash Verge Rev 的 TUN 模式，发现游玩某款国内网游时虽然官网域名直连，但游戏内置的联机更新器却因为使用了冷门海外 CDN 域名被 `MATCH` 规则送去了香港节点，导致更新极慢且消耗了大量机场流量。

**解决方案**：在客户端连接面板查出该更新器进程名为 `GameUpdater.exe`，通过覆写配置在 `prepend-rules` 最顶部加入 `PROCESS-NAME,GameUpdater.exe,DIRECT`，重新启动更新器后流量 100% 走本地物理宽带满速直连，彻底不占用机场流量。

### 案例二：跨境办公团队统一为 AI 编程工具（Cursor/Claude）分流
某研发团队在 Windows 和 Mac 上同时使用 Cursor 和 GitHub，希望 GitHub 代码拉取走香港高带宽专线节点，而 Cursor 的底层模型 API 请求自动走美国低风控节点，同时公司内部 GitLab 域名绝对直连。

**解决方案**：在配置覆写顶部按顺序建立三条核心规则：`DOMAIN-SUFFIX,gitlab.internal.corp,DIRECT`（最高优先级保障内网直连）、`DOMAIN-SUFFIX,cursor.sh,US-AI` 与 `DOMAIN-SUFFIX,cursorapi.com,US-AI`（定向美国 AI 组）、`DOMAIN-SUFFIX,github.com,HK-Fast`（高带宽拉取代码）。配置生效后，开发者无需任何手动切换，写代码、推代码与 AI 补全各自走最适合的线路。

### 案例三：误开全局模式导致微信传输文件慢且触发安全提醒
一位新手用户在安装客户端后，听信网友“全局模式最稳”的建议一直开着全局模式（Global）。几天后不仅发现微信电脑版发大文件慢如蜗牛，还收到了某国内金融 App 的“异地非常用设备登录”安全预警。

**原因与解决**：全局模式下所有国内软件全部绕道海外节点再回国，不仅速度大打折扣，而且银行和社交软件看到的登录 IP 变成了海外机房 IP。切换回 **规则模式（Rule）** 后，国内 App 全部自动直连本地宽带，速度与安全性同时恢复正常。

## 十、常见问题（FAQ）

### 1. 黑名单模式（默认走代理，国内直连）和白名单模式（默认直连，特定走代理）哪个更好？
对于 95% 的日常用户，**黑名单模式（即 `GEOIP,CN,DIRECT` + `MATCH,Proxy`）** 更省心。因为海外互联网每天都有无数新域名、新图片 CDN 和第三方验证接口（如 Cloudflare、hCaptcha、各种 API 子域名），用白名单模式很容易因为漏掉一个冷门 CDN 域名导致网页排版错乱或登录按钮转圈；而国内主流网站域名相对集中稳定，黑名单模式能保证“海外全通、国内直连”。

### 2. 机场下发的规则里包含 `REJECT`，这代表什么？
`REJECT` 表示“拒绝连接 / 本地直接丢弃”。它通常被用来拦截已知的广告域名、追踪统计域名（如 `adservice.google.com`）或拦截部分浏览器强制开启的 QUIC UDP 443 探测（有时用于引导特定服务回落更稳的 TCP 链路）。

### 3. `GeoIP` 数据库需要经常手动更新吗？
不需要天天更新，但建议每隔几个月通过客户端的“更新 Geo 数据库”功能同步一次，因为国内云厂商与运营商的 IP 地址段偶尔会有小幅扩充或重新分配。

### 4. 在手机端配置分流规则和电脑端有什么区别？
核心语法高度一致，但在 iOS 上必须注意控制规则集总体积以防止突破 `NetworkExtension` 的 50MB 内存红线；而在 Android 上除了域名规则外，还可以更直接地利用系统级“按应用分流（访问控制）”把国内 App 整包排除在外，效率更高。

### 5. 如果我把某个域名设为 `DIRECT`，但它本身是被屏蔽的海外网站，会怎样？
如果一个海外被阻断域名命中了 `DIRECT`，你的电脑会直接通过本地宽带尝试去连接它，最终表现为连接超时或连接被重置（打不开）。只有国内正常可访问的网站以及内网域名才应该设为 `DIRECT`。

### 6. `DOMAIN-REGEX`（正则匹配）和 `DOMAIN-SUFFIX` 有什么区别？平时推荐用正则吗？
`DOMAIN-SUFFIX` 是按域名层级后缀做哈希或字典树精确检索，匹配耗时在微秒级，性能极高；而 `DOMAIN-REGEX` 允许用正则表达式匹配复杂的域名结构（如 `^api-v[0-9]+\.example\.com$`），灵活性极强但计算开销明显高于普通后缀匹配。在日常使用中，能用 `DOMAIN-SUFFIX` 或 `DOMAIN` 解决的规则绝不用正则；只有在面对极少数子域名动态编号极多、常规后缀无法精确隔离的场景下，才小范围引入正则规则。

### 7. 为什么机场下发的规则里经常看到 `RULE-SET,applications,DIRECT` 或 `GEOSITE,category-games@cn,DIRECT`？
这是现代开源社区（如 MetaCubeX / Loyalsoldier）维护的细粒度分类规则集。`applications` 通常汇总了常见的国内桌面应用与下载器域名，而 `category-games@cn` 则专门收录了国内游戏平台（如国服 Steam 下载服务器、腾讯/网易游戏更新源、Epic 国区 CDN 等），确保玩家开着代理玩游戏或更新几十 GB 游戏资源包时能够精准直连，不白白消耗昂贵的机场流量。

### 8. 规则里的策略目标除了 `DIRECT`、`PROXY`、`REJECT` 之外，还有什么特殊动作？
在 Clash/Mihomo 与 sing-box 生态中，你还可以把规则直接指向某个**具体的策略组名称**（例如 `AI-US`、`Streaming-SG`、`Fallback-Group`），甚至是某一个**单独节点的精确名称**（不太推荐硬编码单节点名，因为节点维护改名后会失效）。此外，新版 sing-box 还引入了 `hijack-dns`、`sniff`、`resolve` 等更细粒度的路由动作，将协议嗅探与 DNS 劫持逻辑彻底统一到同一套路由表视角下，架构更加清晰可控。

### 9. 为什么我在手机上改了分流规则，测试时似乎还是走旧线路？
移动端（尤其是 iPhone 的 `NetworkExtension` 和安卓系统）对长连接和本地 DNS 缓存的复用非常积极。每次修改或新增分流规则并重载配置后，建议顺手点击客户端的“断开所有连接（Close All Connections）”按钮，然后彻底杀掉目标 App 进程重新打开，这样才能确保新建立的 Socket 连接 100% 按照最新规则树重新分流。

## 十一、上下游关联知识与专题导航

- [网络知识百科总览](/knowledge/)
- [DNS 解析与防泄漏完整指南](/knowledge/dns)
- [TUN 模式是什么：虚拟网卡与混合栈解析](/knowledge/tun-mode)
- [Clash 规则异常与分流失效排查](/troubleshooting/clash-rule-error)
- [Clash Verge Rev 使用教程](/tutorials/clash-verge-rev)
- [Mihomo 内核教程（含 Sniffer 与覆写）](/tutorials/mihomo)
- [sing-box 完整配置教程（`.srs` 规则集）](/tutorials/sing-box)

## 十二、参考资料与核验记录

- Mihomo（MetaCubeX/mihomo）官方 Wiki — Rules, Rule-Providers & Geodata 匹配逻辑说明
- sing-box 官方文档 — Route Rules & Rule-Set (`.srs`) 规范
- MaxMind GeoLite2 Country Database 结构说明
- **最近实质更新**：2026-12-18（全面扩充至 V6.0 深度知识百科规范）
