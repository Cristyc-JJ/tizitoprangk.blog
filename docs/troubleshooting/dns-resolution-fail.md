---
title: DNS 解析失败怎么解决：NXDOMAIN、SERVFAIL 与上游加密 DNS 排查｜梯子TOP榜
description: 深度剖析代理环境下出现 DNS 解析失败（NXDOMAIN、SERVFAIL、解析超时）的底层原因，覆盖本地回环死锁、DoH/DoT 阻断、IPv6 优先冲突与 Mihomo/sing-box 修复配置。
---

# DNS 解析失败：从本地回环死锁到加密上游的全链排查

## 核心结论与适用人群

当浏览器弹出 `DNS_PROBE_FINISHED_NXDOMAIN`、`ERR_NAME_NOT_RESOLVED`，或者代理内核日志疯狂刷出 `dns resolve failed`、`i/o timeout` 指向 `53` 端口或 `dns-query` 地址时，说明你的网络请求在**建立 TCP 连接之前就卡死在了“把域名翻译成 IP 地址”的第一步**。在代理环境中，DNS 解析失败最常见的三大根因是：客户端配置了需要走代理才能访问的上游加密 DNS（形成“先有鸡还是先有蛋”的回环死锁）、本地 DNS 指向了 `127.0.0.1` 但未开启本地 DNS 服务、以及系统优先发起 IPv6（AAAA）解析却在无 IPv6 出口的环境下超时。

本文适合所有遇到域名无法解析、网页提示找不到服务器 IP 地址的桌面端与移动端用户，适用于 [Clash Verge Rev](/tutorials/clash-verge-rev)、[Mihomo 内核](/tutorials/mihomo)、[sing-box](/tutorials/sing-box) 及各类主流代理客户端。

## 问题表现

DNS 解析失败在浏览器、命令行和代理客户端中的报错形式各有侧重，准确识别这些特征有助于迅速区分是操作系统层面的解析崩溃，还是代理内核内部的配置错误：

1. **浏览器直接秒报错**：Chrome 或 Edge 瞬间显示 `DNS_PROBE_FINISHED_NXDOMAIN`（域名不存在）或 `DNS_PROBE_FINISHED_BAD_CONFIG`（DNS 配置错误），甚至等不到转圈就直接失败。
2. **客户端日志持续报错上游超时**：在 Mihomo 或 sing-box 日志中频繁看到 `lookup xxx on 1.1.1.1:53: read udp ...: i/o timeout` 或 `context deadline exceeded`，说明内核试图向上游 DNS 服务器询问 IP，但没有收到任何应答。
3. **关闭代理能上网，一开代理就 DNS 失败**：这是最典型的“接管层配置失误”。关闭代理时系统使用路由器下发的普通 DNS 正常解析；开启代理（尤其是 [TUN 模式](/knowledge/tun-mode)）后，系统 DNS 被客户端接管并指向了虚拟地址，而虚拟 DNS 模块却无法正常工作。
4. **能访问 IP 地址，但所有域名全部失灵**：在浏览器或终端直接请求纯 IP（例如 `curl http://1.1.1.1`）能够收到响应，但请求任何域名（哪怕是 `baidu.com`）都提示无法解析主机名。
5. **部分特定后缀域名（如 `.local`、`.internal` 或公司内网域名）解析失败**：公网网站正常，但开启代理后公司内网系统、NAS 设备域名或本地开发域名全部打不开。

## 可能原因

依据 IETF RFC 1035（域名系统基础规范）与 RFC 8484（DNS over HTTPS）的工作流程，代理环境下的 DNS 解析失败主要由以下六种机制性故障引起：

### 1. 上游加密 DNS 陷入“鸡生蛋”死锁
为了防止 DNS 污染，许多教程会建议在代理配置文件的 `nameserver` 或 `default-nameserver` 中填入海外加密 DNS（如 `https://dns.google/dns-query` 或 `https://1.1.1.1/dns-query`）。问题在于，**解析这些 DoH（DNS over HTTPS）域名本身就需要先查询 `dns.google` 的 IP**，或者建立到达 `1.1.1.1` 的连接。如果本地宽带已经阻断了 `1.1.1.1` 或 `dns.google`，而你的规则又不允许在未解析前通过直连访问它们，客户端就会陷入无限等待：想连节点需要先解析节点域名 -> 解析节点域名需要问 `dns.google` -> 访问 `dns.google` 又需要连上节点，最终导致全盘解析失败。

### 2. 系统网卡 DNS 被残留修改为失效的 `127.0.0.1`
部分代理客户端在开启系统 DNS 接管或 TUN 模式时，会自动将 Windows 或 macOS 当前物理网卡的首选 DNS 修改为 `127.0.0.1` 或特定的虚拟内网地址（如 `198.18.0.2`）。如果客户端非正常崩溃、强行杀进程退出、或者用户没有正常关闭代理就直接卸载软件，物理网卡上的 `127.0.0.1` 设定就会残留下来。当没有任何进程在本地 53 端口监听 DNS 服务时，系统的所有域名请求都会瞬间收到 `Connection refused` 并报 `DNS_PROBE_FINISHED_BAD_CONFIG`。

### 3. 本地网络运营商拦截明文 53 端口或劫持 DoT 853 端口
部分校园网、企业内网或特定省市的家庭宽带，为了强制流量经过其内部审计与缓存服务器，会在网关层面直接丢弃发往外部公网 IP（如 `8.8.8.8:53`）的 UDP 53 端口数据包，或者对加密 DNS 的 853 端口（DoT）实施特征阻断。如果客户端配置了 `direct` 直连使用 `8.8.8.8` 作为本地 DNS，就会直接超时失败。

### 4. IPv6 优先级冲突与 AAAA 记录解析黑洞
现代操作系统默认启用 IPv6 优先策略。当家庭宽带路由器分配了一个残缺的 IPv6 地址，或者节点服务器本身并不支持 IPv6 出站，但客户端 DNS 模块却默认同时请求 IPv4（A 记录）和 IPv6（AAAA 记录）时，如果上游 DNS 响应 AAAA 查询极慢甚至超时，整个系统的域名解析就会被拖垮，表现为解析耗时极长或直接失败。

### 5. `fake-ip` 模式与直连应用/内网域名冲突
在 Mihomo / sing-box 的 `fake-ip` 模式下，客户端会返回 `198.18.0.0/15` 保留网段的虚拟 IP。如果某些未配置 `fake-ip-filter` 的本地应用、游戏反作弊程序或企业内网域名也被分配了虚拟 IP，且该应用绕过了代理内核直接向物理网卡发包，系统就会试图把数据包发往一个本地根本不存在的 `198.18.x.x` 地址，从而引发连接与解析彻底混乱。

### 6. 本地操作系统 DNS 缓存服务异常或 Hosts 文件污染
Windows 的 `Dnscache`（DNS Client）服务异常挂起，或者用户此前使用过某些“一键加速脚本”修改了系统 `hosts` 文件并写入了早已失效的 IP 映射，会导致特定域名永远指向错误或死掉的地址，无视客户端内的任何 DNS 优化设置。

## 判断方法

快速区分 DNS 解析失败究竟发生在“操作系统层”还是“代理内核层”，可以使用以下三个判断技巧：

1. **直接访问纯 IP 地址测试**：在浏览器或终端访问 `http://1.1.1.1` 或 `http://223.5.5.5`。如果纯 IP 网页能够秒开，而输入任何域名都打不开，就可以百分之百锁定为纯 DNS 解析故障。
2. **区分“节点域名解析失败”与“目标网站解析失败”**：打开客户端日志。如果刚一启动连接就报错无法解析机场节点自己的域名，问题出在客户端的 `default-nameserver`（引导 DNS）或本地网卡 DNS；如果节点本身连上了，只在访问具体海外网站时才报 DNS 失败，问题通常出在 `nameserver`、`fallback` 策略或远端节点的解析能力上。
3. **关闭代理后测试国内域名**：关闭代理客户端后，如果连百度、腾讯都打不开并报 `NXDOMAIN`，立刻检查电脑物理网卡的 DNS 设置是否被锁死在了 `127.0.0.1`。

## 诊断步骤

请使用系统自带终端工具，按照由内到外的顺序执行以下精确诊断：

### 第一步：检查操作系统当前生效的 DNS 服务器地址
在排查软件配置前，先确认操作系统底层到底在向谁发起 DNS 询问：

```powershell
# Windows PowerShell：查看所有活动网卡的 DNS 服务器配置
Get-DnsClientServerAddress -AddressFamily IPv4,IPv6 | Where-Object {$_.ServerAddresses.Count -gt 0}
```

```bash
# macOS Terminal：查看当前系统解析器配置与生效的 DNS 列表
scutil --dns | head -n 40
```

如果此时代理已经关闭，但输出结果显示服务器地址依然是 `127.0.0.1` 或 `198.18.0.2`，说明网卡配置已被残留锁定，必须先手动还原为自动获取（DHCP）或指定国内公共 DNS。

### 第二步：测试本地直连 DNS 与加密 DNS 的可达性
使用 `nslookup`（Windows/macOS 通用）或 `dig`（macOS/Linux）直接向不同的上游 DNS 服务器发包，观察谁能正常响应：

```powershell
# 测试本地默认 DNS 解析百度
nslookup www.baidu.com

# 测试国内公共 DNS（阿里云 223.5.5.5）是否被本地网络放行
nslookup www.baidu.com 223.5.5.5

# 测试海外明文 DNS（8.8.8.8）在本地直连下是否被丢包或超时
nslookup www.google.com 8.8.8.8
```

```bash
# 使用 curl 测试 DoH（DNS over HTTPS）接口本身在直连下是否可达
curl -I -H "accept: application/dns-json" "https://223.5.5.5/resolve?name=www.baidu.com"
curl -I -H "accept: application/dns-json" "https://1.1.1.1/dns-query?name=www.google.com"
```

分析结果：如果 `223.5.5.5` 响应飞快但 `8.8.8.8` 直接超时，说明你的本地宽带拦截了直连海外 53 端口，千万不要把 `8.8.8.8` 放在客户端的直连默认 DNS 列表里。

### 第三步：排查代理内核的 DNS 配置文件结构
如果你使用的是 [Mihomo 内核](/tutorials/mihomo) 或 [Clash Verge Rev](/tutorials/clash-verge-rev)，打开当前生效的配置文件（或合并后的最终 Runtime 配置），重点核查以下四个字段的逻辑闭环：
1. `default-nameserver`：此处**绝对只能填写纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`），绝不能填写 `https://dns.google/dns-query` 这种域名形式的 DoH，否则必然死锁。
2. `proxy-server-nameserver`：专门用于解析代理节点服务器自身域名的 DNS，同样建议填写国内高可用 IP 或国内 DoH IP（如 `https://223.5.5.5/dns-query`）。
3. `nameserver` 与 `fallback`：确认开启 `respect-rules` 或正确配置了分流策略，确保海外域名走代理通道向远端解析，而不是在本地直连强求海外 DNS。
4. `ipv6: false`：若本地环境或节点不支持 IPv6，检查是否在 DNS 配置块中禁用了 IPv6 解析。

### 第四步：检查系统 Hosts 文件与本地 DNS 缓存
查看系统 `hosts` 文件（Windows 位于 `C:\Windows\System32\drivers\etc\hosts`，macOS/Linux 位于 `/etc/hosts`），确认里面没有被第三方软件写入过期的域名绑定记录。随后清理操作系统本地缓存：

```powershell
# Windows：清空本地 DNS 解析缓存
ipconfig /flushdns
```

```bash
# macOS：刷新系统 mDNSResponder 缓存
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

### 第五步：对比 DoH、DoT 与 DoQ 在不同网络下的抗阻断表现
当传统的 UDP 53 与基于 TCP 853 端口的 DoT（DNS over TLS）在严格企业内网或特定省市宽带上全部超时时，了解不同加密 DNS 协议的端口与传输特征有助于精准脱困：
- **DoH（DNS over HTTPS，TCP 443 端口）**：伪装在标准 HTTPS 网页流量之中，在企业内网和校园网中的穿透率最高，极少被防火墙单独拦截；但首次建连需要解析 DoH 域名本身，因此引导 DNS 务必使用纯 IP 形式的 DoH（如 `https://223.5.5.5/dns-query` 或走代理的 `https://1.1.1.1/dns-query`）。
- **DoT（DNS over TLS，TCP 853 端口）**：独立专用端口，协议开销比 DoH 略小，但在校园网或部分公共 Wi-Fi 上经常因非 80/443 端口而被防火墙一刀切封锁。
- **DoQ（DNS over QUIC，UDP 853 端口）**：基于现代 QUIC 传输，握手极快且无队头阻塞，但同样容易受到家庭宽带与企业网 UDP 限速策略的影响。若遇到解析频繁超时，优先将所有加密上游统一切换为基于标准 443 端口的 DoH 是最稳妥的排障选择。

## 解决方案

针对上述不同成因，按以下对应方案实施修复：

### 方案 A：一键清理残留的 `127.0.0.1` 网卡设置
如果发现关闭代理后物理网卡依然指向 `127.0.0.1` 导致全网断网：
1. **Windows**：打开“控制面板 -> 网络和共享中心 -> 更改适配器设置”，右键当前使用的 Wi-Fi 或以太网 -> 属性 -> 双击 `Internet 协议版本 4 (TCP/IPv4)`，将其改回“自动获得 DNS 服务器地址”（IPv6 同理）。
2. **macOS**：进入“系统设置 -> 网络 -> 当前网络 -> 详细信息 -> DNS”，删除列表中的 `127.0.0.1` 或 `198.18.0.2`，点击好并应用，系统会自动恢复路由器下发的默认 DNS。

### 方案 B：重构无死锁的 Mihomo / sing-box 分层 DNS 配置
为了彻底解决“鸡生蛋”死锁和上游超时，在编写或覆写配置文件时，必须遵循“引导纯 IP -> 国内直连解析 -> 海外代理加密解析”的三层架构。以下是一套经过严格验证的 Mihomo 健壮型 DNS 配置思路：
- **引导层（`default-nameserver`）**：仅保留 `223.5.5.5` 和 `119.29.29.29`（纯 IP，不经过任何域名二次解析）。
- **节点域名解析层（`proxy-server-nameserver`）**：同样使用 `https://223.5.5.5/dns-query`（IP 形式访问国内 DoH，既防劫持又保证国内节点入口和中转域名极速解析）。
- **默认解析与防泄漏层（`nameserver` + `fake-ip`）**：推荐直接开启 `enhanced-mode: fake-ip`，并在 `fake-ip-filter` 中加入常见的国内联网检测域名、NTP 时间服务器域名（`time.windows.com`、`time.apple.com`）以及内网后缀（`*.lan`、`*.local`）。关于 `fake-ip` 与防泄漏的深入设置，可参考 [DNS 解析与防泄漏百科](/knowledge/dns)。

### 方案 C：关闭系统与节点的 IPv6 解析干扰
在确认本地宽带或机场节点不提供稳定 IPv6 传输的前提下，果断关闭客户端的 IPv6 开关：
- 在 Clash Verge Rev / Mihomo 配置的 `dns` 模块下设置 `ipv6: false`。
- 在 v2rayN 设置中取消勾选“启用 IPv6”或将域名解析策略设为 `IPIfNonMatch` / `AsIs`（优先 IPv4）。
- 在 Shadowrocket 的“设置 -> DNS”中，将 IPv6 解析支持临时关闭测试，观察是否立刻恢复解析速度。

### 方案 D：修复内网与开发域名解析（Split DNS）
对于企业办公用户或 NAS 玩家，若开启代理后公司内网域名报 `NXDOMAIN`，务必在配置文件的 `nameserver-policy`（Mihomo）或 `dns.rules`（sing-box）中，为公司内网后缀（如 `*.corp.example.com`）单独指定公司内网 DNS 服务器 IP，同时将其加入 `fake-ip-filter` 列表中，让内网请求直接走本地物理网卡解析与通信。

## 真实排障案例参考

**案例背景**：一位使用 sing-box 内核的用户参照网上的极简配置模板，手动将配置中的默认 DNS 服务器改为了 `https://dns.google/dns-query`，并将国内和海外规则全部指向了该 DNS 出口。重启内核后，系统立即全面断网，日志不断刷出 `resolve dns.google: i/o timeout`，连机场节点都无法连接。

**排查过程**：通过阅读配置结构与日志即可瞬间定位原因：用户试图让 `dns.google` 这个域名通过 `https://dns.google/dns-query` 自己去解析自己，且没有任何纯 IP 地址的引导 DNS（Bootstrap DNS），也没有为机场节点服务器域名配置独立直连解析。这就导致内核刚启动时，既不知道节点服务器的 IP，也不知道 `dns.google` 的 IP，陷入了彻底的逻辑死锁。

**解决结果**：在配置中新增一个使用纯 IP `223.5.5.5` 的直连 DNS 标签专门负责解析节点域名与国内域名，并将海外 DoH 服务器直接改为基于 IP 形式的 `https://1.1.1.1/dns-query` 且指定走 `proxy` 出站标签后，死锁立刻解除，所有域名恢复毫秒级解析。

## 常见误区与避坑指南

1. **盲目追求“全网只用海外加密 DNS”**：很多用户认为国内 DNS 不安全，于是把所有国内域名和节点域名也强行发往 `8.8.8.8` 或 `1.1.1.1` 解析。这不仅会造成国内网站（如淘宝、B站）被分配到海外或跨省 CDN 节点导致加载龟速，一旦代理节点出现哪怕几秒钟的波动，整个电脑的国内网也会跟着陷入解析死锁。
2. **把 `fake-ip-filter` 当成可选项而不配置**：如果不将 NTP 时间同步域名、局域网设备域名以及部分游戏登录域名放进过滤列表，`fake-ip` 返回的虚拟地址会导致系统时间无法同步、游戏客户端报错甚至代理自身握手失败。
3. **认为修改了软件里的 DNS 就一定会生效**：如果浏览器（如 Chrome/Edge/Firefox）自身开启了独立的安全 DNS（DoH），它会完全绕过操作系统的 DNS 设置和代理内核的 DNS 劫持（非 TUN 模式下），导致你在客户端里怎么改配置都无效。
4. **在多网卡设备上忽略了“网卡跃点数”与 DNS 优先级**：当台式机同时插着网线和连接了无线网卡，或者安装过虚拟机网卡（VMware / VirtualBox）时，Windows 可能会优先向一个没有真实外网出口的虚拟网卡 DNS 发起查询，造成间歇性解析超时，建议禁用闲置的虚拟网络适配器或手动固定主网卡 DNS。

## 常见问题解答（FAQ）

**1. 为什么在终端里 `nslookup www.google.com` 失败，但网页里却能打开 Google？**
这是因为当客户端工作在“系统代理（非 TUN）”模式且浏览器开启了 `fake-ip` 或由代理内核远程解析时，浏览器是把完整域名直接发给本地代理端口（如 `7890`），由远端节点去解析域名；而命令行里的 `nslookup` 默认不走系统代理，直接向本地路由器询问，遭到本地阻断或超时很正常。如果希望终端也统一解析，需要开启 TUN 模式。

**2. 提示 `SERVFAIL` 和 `NXDOMAIN` 有什么本质区别？**
`NXDOMAIN` 的意思是上游 DNS 服务器明确回复“这个域名不存在”（有时也是防火墙伪造或内网 DNS 找不到公网记录的结果）；而 `SERVFAIL` 则表示上游 DNS 服务器自己出了内部故障，或者它在递归查询权威服务器时超时、DNSSEC 签名校验失败，无法给出答案。

**3. 为什么我在手机上使用 Shadowrocket，一连上 Wi-Fi 就提示 DNS 解析失败，用 5G 流量就没事？**
部分老旧家用路由器或公共 Wi-Fi 对 UDP 53 端口做了严格的防篡改限制，或者路由器的 DHCP 下发了一个残缺的 IPv6 DNS 地址。尝试在 Shadowrocket 的 DNS 设置中切换为系统 DNS 以外的纯 IPv4 加密 DNS（如 `https://223.5.5.5/dns-query` 配合远端解析），或在手机 Wi-Fi 详情中手动指定 DNS。

**4. 开启 TUN 模式后 DNS 彻底瘫痪，日志里全是本地网卡发往自身的环回包怎么办？**
这是典型的 TUN 路由死循环：内核试图通过直连发送 DNS 查询包，但该数据包又被 TUN 虚拟网卡截获拉回了内核。解决方法是在配置中确保 DNS 直连出站绑定了正确的物理网卡接口（`interface-name`）或开启了自动路由避让（`auto-detect-interface: true`），具体请参阅 [TUN 模式异常排查](/troubleshooting/tun-mode-error)。

**5. 使用机场自带订阅时，需要手动去改里面的 DNS 配置吗？**
大部分正规机场下发的订阅已经内置了经过测试的稳健 DNS 规则。如果你不了解底层原理，不建议盲目用网上找来的“魔改覆写脚本”全盘替换原有 DNS 块。只有当确认当前存在污染、泄漏或解析超时问题时，才需要按规范微调。

**6. 为什么我刚连上机场节点时一切正常，但过了一两个小时后，突然所有新打开的网页都报 DNS 解析超时？**
这通常是由于配置文件中的海外加密上游 DNS（例如配置了走代理出站的 `https://1.1.1.1/dns-query`）所依赖的那个代理节点中途发生了断线或临时波动，或者本地路由器的 DHCP 租约到期刷新，重新下发了一个失效的网关 DNS 并覆盖了客户端接管状态。遇到此类延迟爆发的解析故障，先检查主力节点是否依然在线可用，随后在客户端重开一次网络接管开关即可恢复。

**7. 在 Linux 桌面系统（如 Ubuntu / Arch）中使用代理客户端时，为什么老是和 `systemd-resolved` 冲突导致 DNS 失败？**
现代 Linux 发行版普遍使用 `systemd-resolved` 服务接管本地 `127.0.0.53:53` 端口作为系统存根解析器（Stub Resolver）。当你直接启动 Mihomo 或 sing-box 的 TUN 模式并试图绑定本地 53 端口监听时，就会发生端口抢占失败，或者 `/etc/resolv.conf` 软链接被覆盖导致解析全挂。Linux 环境下推荐让代理内核的 DNS 监听在非冲突高位端口（如 `1053`），并通过 TUN 网卡的 `dns-hijack` 机制在网络层直接劫持发往外部的 53 端口数据包，而不是去硬抢系统的 `127.0.0.53`。

**8. 局域网内的 NAS、智能电视或打印机设备域名（如 `nas.local`）在开启代理后无法解析怎么办？**
后缀为 `.local` 的域名属于多播 DNS（mDNS，RFC 6762）管辖范围，路由器或本地设备直接通过局域网广播解析，绝不能送往公网 DNS 或被 `fake-ip` 截获。请务必在客户端的 `fake-ip-filter` 列表中明确添加 `*.local`、`*.lan` 以及 `+.*` 等常见局域网后缀，同时确保 `nameserver-policy` 中未将这些本地后缀发往远端海外服务器。

**9. 为什么在切换了新的机场节点或修改配置后，个别网站依然报错 `NXDOMAIN` 或打不开，过半天才自己恢复？**
这是**本地负向缓存（Negative DNS Caching）**机制在起作用。依据 RFC 2308 规范，当浏览器、操作系统 `Dnscache` 服务或代理内核自身此前因为网络波动收到过一次 `NXDOMAIN` 或解析失败结果时，系统会把这条“域名不存在”的失败记录缓存数十秒到几分钟，在此期间无论你如何刷新都不会重新发起查询。每次修复 DNS 配置或切换节点后，建议同步执行一次 `ipconfig /flushdns`（Windows）或开启浏览器无痕窗口验证，立即绕过负向缓存。

**10. 如果机场节点的域名本身被本地运营商直接阻断解析了，客户端还能连上吗？**
如果节点域名在本地无法解析出正确 IP，客户端就根本找不到节点服务器的门牌号，自然会全线报解析超时。这也是为什么在配置中必须正确设置 `proxy-server-nameserver`（指定可靠的国内 DoH IP，如 `https://223.5.5.5/dns-query`）以及纯 IP 引导 `default-nameserver`，保证节点自身域名在本地直连状态下也能安全、无劫持地拿到真实入口 IP。

**11. 配置了多个 DoH（DNS over HTTPS）上游，却偶尔遇到解析变慢或报 `429` 限流怎么办？**
部分公共免费 DoH 服务器在晚高峰或单 IP 高并发查询（例如同时开启了大量下载任务或软路由全屋几十台设备共享一个出口）时，会对高频 DNS 请求施加速率限制或连接重置。建议在 `nameserver` 与 `nameserver-policy` 中保持精简且主备搭配的架构：国内域名优先使用阿里（`https://dns.alidns.com/dns-query`）与腾讯（`https://doh.pub/dns-query`）双线互备，海外 DoH 则在稳定节点下使用 `https://1.1.1.1/dns-query` 搭配 `https://dns.google/dns-query`，并适当开启内核的 `dns.cache` 缓存，减少重复无效查询。

**12. 在 OpenWrt 软路由上部署透明代理时，手机和电脑连上 Wi-Fi 后为什么经常出现间歇性解析超时？**
在软路由透明代理环境下，最常见的原因是 **OpenWrt 自带的 `dnsmasq` 与代理内核（Mihomo/sing-box）的端口及转发顺序配置冲突**，或者路由器开启了 IPv6 SLAAC/DHCPv6 下发了运营商原生 IPv6 DNS 给终端设备，导致手机绕过路由器代理直接走 IPv6 查 DNS。排查要点是：确认局域网 DHCP 仅下发软路由自身作为唯一 DNS，且将软路由 `dnsmasq` 的上游唯一指向代理内核监听的高位端口（如 `127.0.0.1#1053`），同时在未确认完整 IPv6 代理能力前关闭局域网的 IPv6 DNS 通告。

## 相关知识与延伸阅读

- 深入理解 `fake-ip`、`redir-host` 与 DoH/DoT 底层区别：[DNS 解析原理与防泄漏设置](/knowledge/dns)
- 掌握虚拟网卡是如何接管全局 DNS 流量的：[TUN 模式工作原理详解](/knowledge/tun-mode)
- 客户端进阶配置参考：[Mihomo 内核配置指南](/tutorials/mihomo) ｜ [sing-box 配置指南](/tutorials/sing-box)
- 关联故障排障：[DNS 污染与 DNS 泄漏排查](/troubleshooting/dns-pollution-leak) ｜ [TUN 模式异常排查](/troubleshooting/tun-mode-error)

## 参考资料与更新日志

- **参考标准**：IETF RFC 1035 (Domain Names - Implementation and Specification)、IETF RFC 8484 (DNS Queries over HTTPS)、IETF RFC 7858 (Specification for DNS over Transport Layer Security)、Mihomo DNS 模块官方文档。
- **更新日志**：
  - 2026-12-18：完成 DNS 解析失败全链排查文档，新增 `default-nameserver` 死锁机制解析与 Windows/macOS 系统级清理命令。
