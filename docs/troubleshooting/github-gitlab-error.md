---
title: GitHub 和 GitLab 访问异常怎么解决：Git克隆超时、SSH 22端口阻断与443复用｜梯子TOP榜
description: 深度解决浏览器能打开 GitHub/GitLab 但命令行 git clone/push 超时、SSH 22 端口连接重置、npm/go get 拉取失败及图片加载裂开问题，提供 HTTPS/SSH 双通道代理与 TUN 接管方案。
---

# GitHub 和 GitLab 访问异常：命令行拉取、SSH 22 端口阻断与全链路修复

## 核心结论与适用人群

对于软件开发者与科研人员来说，最典型的分裂症状莫过于：**浏览器打开 `github.com` 浏览代码仓库流畅自如，但一回到终端运行 `git clone`、`git pull`、`git push` 或 `ssh -T git@github.com` 就立刻卡死、报 `Failed to connect to github.com port 443` 或 `kex_exchange_identification: Connection closed by remote host`**；甚至有时浏览器虽然能打开代码网页，但仓库里的 README 图片（`raw.githubusercontent.com`）和 Release 附件全部加载裂开或下载失败。出现这种故障的四大核心根因分别是：终端命令行工具（Git/SSH/npm/pip/go）默认不读取操作系统的“系统代理”设置、SSH 默认使用的 22 端口在跨境链路中极易遭到拦截或超时、GitHub 网页主域名与静态资源/附件域名（如 `githubassets.com`、`githubusercontent.com`、`objects.githubusercontent.com`）未全部纳入同一代理策略组、以及本地 Git 全局配置中残留了失效的旧端口号。

本文适用于在日常开发中使用 Git、SSH、VS Code、Docker、包管理器拉取 GitHub / GitLab 仓库代码或 Release 文件时遭遇超时与握手失败的开发者，覆盖 Windows、macOS 与 Linux 全平台解决方案。

## 问题表现

GitHub 与 GitLab 的访问异常在浏览器与终端中的表现形式多种多样，准确辨认错误码即可瞬间识别出故障所在通道：

1. **Git HTTPS 协议操作报错**：执行 `git clone https://github.com/...` 时报错 `fatal: unable to access 'https://github.com/...': Failed to connect to github.com port 443 after 21000 ms: Couldn't connect to server` 或 `Recv failure: Connection was reset`。这证明 Git 客户端压根没走你的代理端口，或者代理隧道握手被重置。
2. **Git SSH 协议（`git@github.com:...`）报错**：执行 `git push` 或 `ssh -T git@github.com` 时报错 `ssh: connect to host github.com port 22: Connection timed out`、`kex_exchange_identification: read: Connection reset by peer` 或 `banner exchange: Connection to ... port 22: Connection timed out`。即使你在终端设置了 `HTTP_PROXY`，SSH 默认依然完全无视它！
3. **浏览器主页能开，但头像、Markdown 图片裂开、Release 大文件下载中断**：网页文字结构正常，但打开仓库 README 里面的截图全显示裂图图标，点击 Releases 里的安装包下载几秒就中断报错。这是静态资源域名（`githubusercontent.com`）走了直连或被 DNS 污染导致的分裂故障。
4. **Go / Rust / npm / pip / Homebrew 拉取 GitHub 依赖失败**：例如运行 `go get`、`cargo build` 或 `brew install` 时卡在请求 GitHub API 或下载归档包。
5. **同时需要访问国内公司内网 GitLab（或 Gitee）与海外 GitHub，无法兼顾**：给 Git 配了全局代理后 GitHub 飞快，但推拉公司内网 GitLab 时瞬间报 502 或找不到主机；撤掉代理后内网好了，GitHub 又挂了。

## 可能原因

从 Git 底层传输协议（HTTPS vs SSH）到代理客户端的接管边界，GitHub/GitLab 异常主要由以下六大技术原因引起：

### 1. 命令行进程默认不读取操作系统的“系统代理”设置
在 Windows 和 macOS 上，你在代理软件里点击开启的“系统代理（System Proxy）”主要作用于浏览器和遵循 WinINET / CFNetwork 系统接口的图形应用。**原生的命令行终端（PowerShell、CMD、Git Bash、macOS Terminal）以及 `git`、`ssh`、`curl` 等底层开发工具，在默认状态下几乎完全无视系统代理**，它们会直接把数据包扔向本地物理网卡直连海外，撞上阻断墙后自然超时。

### 2. Git 曾经手动配置过错误的或已失效的代理端口
很多开发者半年前曾按照网上教程在终端执行过 `git config --global http.proxy http://127.0.0.1:10809`，但后来更换了代理客户端（比如改用了监听在 `7890` 或 `7897` 端口的 [Clash Verge Rev](/tutorials/clash-verge-rev)）。Git 的全局配置文件 `~/.gitconfig` 会死死记住那个早已作废的 `10809` 端口！哪怕你现在开启了 TUN 模式，Git 依然优先尝试把请求发往不存在的 `127.0.0.1:10809`，直接报错 `Connection refused`！

### 3. SSH 22 端口与传统 `HTTP_PROXY` 环境变量机制完全隔离
即使你在终端里配置了 `export https_proxy=http://127.0.0.1:7890` 以及 `git config --global http.proxy`，这对 `git@github.com:user/repo.git` 这种基于 **SSH（Secure Shell）** 协议的操作**没有任何效果**！SSH 走的是 TCP 22 端口的独立加密二进制协议，根本不走 HTTP 代理环境变量。而公网跨境链路上对海外 22 端口的丢包率和阻断率极高，且部分机场的分流规则对 `22` 端口的默认处理不够完善，极易导致 SSH 连接重置。

### 4. GitHub / GitLab 多域名生态分流不完整（主站走代理，CDN 走直连）
GitHub 并不是只有一个 `github.com` 域名。它的代码网页、API 接口（`api.github.com`）、原始文件与图片（`raw.githubusercontent.com`）、Release 附件对象存储（`objects.githubusercontent.com`）、静态脚本（`github.githubassets.com`）以及容器镜像库（`ghcr.io`）分布在不同的域名与 CDN 上。如果机场的分流规则只写了 `github.com` 走代理，漏掉了 `githubusercontent.com` 或 `githubassets.com`，就会出现“网页文字秒开、图片全裂、下载超时”的典型半残状态。

### 5. `fake-ip` 模式与终端工具、内网 GitLab 的冲突
在没有开启 TUN 模式时，如果某些终端工具或本地脚本绕过系统代理直接解析域名，又或者开启了 `fake-ip` 但未将公司内部私有 GitLab 域名（如 `git.corp.local`）加入 `fake-ip-filter` 和直连规则，内网 GitLab 请求就会被强行送入海外代理节点或拿到虚拟 IP `198.18.x.x`，导致公司代码库彻底失联。

### 6. Git 底层 SSL 后端与代理证书校验、HTTP/2 大包缓冲区异常
在 Windows 环境下，Git 默认使用 `openssl` 或 `schannel` 作为 HTTPS 后端。当网络存在轻微抖动、或向 GitHub 推送（`git push`）包含大量文件的仓库时，Git 默认极小的 `http.postBuffer` 缓存加上部分代理对 HTTP/2 长流的控制不当，容易触发 `RPC failed; curl 56 Recv failure` 或 `TLS handshake timeout` 错误。

## 判断方法

遇到 Git 操作报错时，按以下三步在三十秒内即可看清故障出在 HTTPS 通道、SSH 通道还是端口残余上：

1. **先区分你的仓库克隆地址是 `https://` 还是 `git@`（SSH）**：
   在项目目录下运行 `git remote -v`。
   - 如果地址是 `https://github.com/...`：问题出在 HTTPS 代理设置、旧端口残留或未开启 TUN 模式。
   - 如果地址是 `git@github.com:...`：问题百分百出在 SSH 22 端口不通或 SSH 未配置 ProxyCommand 代理转发。
2. **检查 `~/.gitconfig` 有没有历史残留代理**：
   运行 `git config --global --get-regexp proxy`。如果屏幕上打印出了一串和当前代理客户端端口号（如 `7890` / `7897`）对不上的旧配置，立刻找到了真凶！
3. **测试浏览器与终端的差异**：
   浏览器访问 `https://raw.githubusercontent.com` 的测试图片或下载 Release 文件是否正常？如果浏览器都裂图，说明是客户端分流规则漏了 `githubusercontent.com` 域名；如果浏览器全正常而终端挂了，说明纯粹是终端没有正确接入代理。

## 诊断步骤

请打开终端，严格按照以下四个步骤进行精准探测：

### 第一步：核查 Git 全局代理配置与终端环境变量残留
在终端（PowerShell / Git Bash / macOS Terminal）执行以下命令，检查当前是否存在冲突或失效的代理变量：

```bash
# 查看 Git 全局及本地仓库配置中的所有 proxy 相关项
git config --list --show-origin | grep -i proxy
```

```powershell
# Windows PowerShell：检查环境变量中是否残留错误代理
Get-ChildItem Env: | Where-Object {$_.Name -match "proxy"}
```

如果发现了指向错误端口（比如旧的 `1080`、`10809`）的配置，必须先清除或更正它们。

### 第二步：探测 GitHub 关键关联域名的代理通畅度
使用 `curl` 指定当前正在运行的代理客户端端口，一次性验证 GitHub 主站、API 与静态资源 CDN 的连通性：

```bash
# 验证主站、Raw 资源站与 API 是否全部可通过代理正常握手（假设本地代理端口为 7890）
curl -I --proxy http://127.0.0.1:7890 https://github.com
curl -I --proxy http://127.0.0.1:7890 https://raw.githubusercontent.com
curl -I --proxy http://127.0.0.1:7890 https://api.github.com
```

如果全部返回 `HTTP/2 200` 或 `301/404`（非连接超时），证明代理客户端与节点完全能完美访问 GitHub 全生态；如果客户端日志显示这些域名中有任何一个走了 `DIRECT`，则需立即修正分流规则。

### 第三步：测试 SSH 22 端口直连与 443 端口备用通道（核心诊断）
GitHub 官方专门提供了一条通过 **HTTPS 443 端口建立 SSH 连接** 的备用域名通道（`ssh.github.com:443`），用来解决 22 端口在企业内网或跨境链路中被阻断的问题。我们在终端测试直连与走代理下的 SSH 通道表现：

```bash
# 测试默认 22 端口连通性（超时设为 5 秒）
ssh -T -o ConnectTimeout=5 git@github.com

# 测试 GitHub 官方 443 端口 SSH 通道是否可达
ssh -T -p 443 -o ConnectTimeout=5 git@ssh.github.com
```

观察结果：如果 `22` 端口超时，而 `ssh.github.com` 的 `443` 端口迅速提示 `Hi username! You've successfully authenticated`，或者我们再为其加上本地代理即可秒连，说明你的网络环境对 22 端口存在明确阻断。

### 第四步：排查 TUN 模式是否正常接管了 Git 进程
如果你已经开启了 [Clash Verge Rev](/tutorials/clash-verge-rev) 的 TUN 模式，但 `git clone` 依然超时，请立即查看客户端“连接（Connections）”面板，搜索 `github.com`。如果没有出现 `git-remote-https.exe` 或 `ssh` 的记录，说明 TUN 模式未能正确接管终端流量（参阅 [TUN 模式异常排查](/troubleshooting/tun-mode-error)），或者你的 `~/.gitconfig` 里残留了旧的错误代理配置强行劫持了 Git 流量！

## 解决方案

根据开发者的不同使用习惯（HTTPS vs SSH、是否愿意长期开 TUN、是否需要兼顾内网 GitLab），提供以下四套工程级标准解法：

### 方案 A：开启客户端 TUN 模式 + 清理所有手动 Git 代理（最省心无感方案）
如果你使用的是现代客户端（Clash Verge Rev / FlClash / v2rayN / sing-box），开启 **TUN 模式** 是解决包括 Git、SSH、npm、pip、cargo、go、docker pull 在内所有开发工具最彻底的方案：
1. 首先在终端执行清除命令，删除所有可能过时冲突的手动 Git 代理设置：
   ```bash
   git config --global --unset http.proxy
   git config --global --unset https.proxy
   ```
2. 确保代理客户端已开启 **TUN 模式**（且 `dns` 开启 `fake-ip`）。
3. 确保分流规则中包含了完整的 `GEOSITE,github,PROXY` 以及 `DOMAIN-SUFFIX,githubusercontent.com,PROXY`、`DOMAIN-SUFFIX,gitlab.com,PROXY`。对于公司内网私有 GitLab（如 `git.company.internal`），将其加入直连规则 `DIRECT` 并放入 `fake-ip-filter` 中。
4. 在此模式下，无论你是 `https://` 还是 `git@`（22 端口），底层数据包都会被 TUN 虚拟网卡无缝接管送入代理，**且完美兼容公司内网 GitLab 直连**！

### 方案 B：不开启 TUN 模式，为 Git 配置精确的域名级条件代理（精准兼顾内网 GitLab）
如果你不想在日常开着 TUN 模式，只想让 Git 单独走本地代理端口，且绝不破坏公司内网 GitLab 的直连访问，千万不要一刀切配全局 `http.proxy`！Git 原生支持**按目标域名精确指定代理**：

```bash
# 仅针对 github.com 域名走本地代理端口（请将 7890 替换为你客户端的真实混合端口）
git config --global http.https://github.com.proxy http://127.0.0.1:7890
git config --global https.https://github.com.proxy http://127.0.0.1:7890

# 如果使用公网 gitlab.com，同样可单独指定
git config --global http.https://gitlab.com.proxy http://127.0.0.1:7890
```

这样配置后，拉取 GitHub 走代理飞快，而拉取公司内网 `http://git.corp.com` 时完全直连，互不干扰！

### 方案 C：彻底解决 SSH（`git@github.com`）超时与 22 端口阻断（全平台通用）
即使不开 TUN 模式，也可以通过修改用户目录的 SSH 配置文件（Windows 位于 `C:\Users\你的用户名\.ssh\config`，macOS/Linux 位于 `~/.ssh/config`），让 SSH 流量乖乖走本地代理，或者切换到官方 `443` 端口隧道：

```text
# 在 ~/.ssh/config 中添加以下配置：

# 方案 1：直接让 GitHub SSH 走本地 SOCKS5/HTTP 代理（需要代理支持，Windows 推荐用 Git 自带的 connect.exe）
Host github.com
    Hostname ssh.github.com
    Port 443
    User git
    # macOS / Linux 下使用 nc 通过本地 7890 端口（SOCKS5）转发：
    # ProxyCommand nc -X 5 -x 127.0.0.1:7890 %h %p
    # Windows Git Bash 下使用自带的 connect 工具通过本地 7890 端口转发：
    # ProxyCommand "C:/Program Files/Git/mingw64/bin/connect.exe" -S 127.0.0.1:7890 %h %p
```

说明：如果你已经开启了代理客户端的 TUN 模式，通常只需保留 `Hostname ssh.github.com` 与 `Port 443` 即可大幅降低 22 端口被墙或断流的风险；如果未开 TUN 模式，取消对应系统那一行 `ProxyCommand` 的注释（注意核对端口和 `connect.exe` 路径），即可让 `git clone git@github.com:...` 稳稳通过代理通道！GitLab（`gitlab.com`）同样支持在 `altssh.gitlab.com` 的 `443` 端口进行 SSH 连接。

### 方案 D：修复大仓库推送失败（`RPC failed`）与图裂问题
1. **解决大仓库 `git push` / `clone` 中途报错 `RPC failed; curl 56`**：增大本地 Git 缓冲区并关闭低效的压缩限速：
   ```bash
   git config --global http.postBuffer 524288000
   git config --global http.version HTTP/1.1
   ```
   （将 Git 强制切回 `HTTP/1.1` 有时能瞬间治好某些代理内核处理大体积 HTTP/2 推送流时的莫名重置！）
2. **修复网页端图片裂开（`raw.githubusercontent.com`）**：在 Clash/Mihomo 扩展配置 `prepend-rules` 中显式补充：
   `- DOMAIN-SUFFIX,githubusercontent.com,🚀 节点选择`
   `- DOMAIN-SUFFIX,githubassets.com,🚀 节点选择`
   `- DOMAIN-SUFFIX,github.io,🚀 节点选择`

### 方案 E：解决 Git LFS 大文件、Homebrew、Go/Rust/Python 生态链联动超时
在实际工程开发里，克隆代码只是第一步，随后的依赖拉取与大文件同步同样极易因为域名或工具链独立机制而报错中断：
1. **Git LFS（大文件存储）下载失败**：许多包含模型权重或二进制资产的仓库依赖 Git LFS，它的底层文件实际存放在 `objects.githubusercontent.com` 或 AWS S3 对象存储桶中，且不走 SSH 通道。哪怕你用 `git@github.com` 成功克隆了仓库，LFS 阶段依然会走 HTTPS 请求！因此必须确保 `githubusercontent.com` 与 `s3.amazonaws.com` 在分流规则中正确指向代理，且未开启 TUN 时终端必须配置好 `HTTPS_PROXY`。
2. **Go / Python / Rust / npm 工具链的独立代理与国内镜像权衡**：对于 `go get`、`cargo`、`pip`、`npm` 等包管理器，如果已经开启了客户端的 **TUN 模式**，只要 `github.com`、`proxy.golang.org`、`crates.io` 等域名命中规则，它们即可无缝直通；如果未开 TUN 模式且不希望日常开发全走海外流量，除了注入终端临时 `HTTPS_PROXY` 变量外，也可以为包管理器配置合规的国内开源镜像源（例如 Go 配置 `GOPROXY=https://goproxy.cn,direct`），仅把直接拉取 GitHub 私有仓库的操作留给代理通道，实现开发效率与流量的最优分配。

## 真实排障案例参考

**案例背景**：一位前端工程师在 Windows 11 上新安装了 Clash Verge Rev 并开启了 TUN 模式，浏览器访问 GitHub 网页流畅无比，甚至能直接在网页下载 Release 安装包；但在 VS Code 终端里执行 `git clone https://github.com/vercel/next.js.git` 时，不到一秒就报错 `Failed to connect to 127.0.0.1 port 10809 after 2045 ms: Couldn't connect to server`。

**排查过程**：明明开启了全局接管的 TUN 模式，为什么 Git 还会试图去连已经根本不存在的 `127.0.0.1:10809` 呢？在终端执行 `git config --list --show-origin | grep -i proxy` 后立刻查明了真相：用户半年前使用过 v2rayN（默认混合端口为 `10808/10809`），当时在 `~/.gitconfig` 里写入了全局代理 `http.proxy = http://127.0.0.1:10809`。后来卸载 v2rayN 改用 Clash Verge Rev（端口为 `7897`）并开了 TUN 模式，但由于 Git 配置文件里死死写着把流量发往 `127.0.0.1:10809`，Git 根本没有尝试直连外部域名，而是直接敲击本地已经死掉的 `10809` 端口，TUN 虚拟网卡连拦截的机会都没有！

**解决结果**：执行 `git config --global --unset http.proxy` 和 `git config --global --unset https.proxy` 清除历史残留配置后，Git 请求立刻正常发出并被 TUN 模式完美接管，大型仓库几秒钟克隆完毕。

## 常见误区与避坑指南

1. **在 Windows PowerShell 中照搬 Linux 的 `export http_proxy=...` 命令**：PowerShell 并不支持 bash 的 `export` 语法！在 Windows PowerShell 中设置临时环境变量必须使用 `$env:HTTP_PROXY="http://127.0.0.1:7890"` 和 `$env:HTTPS_PROXY="http://127.0.0.1:7890"`，否则命令会直接报错或完全不生效。
2. **用 `http://` 去连客户端的纯 `socks5` 端口（或反过来）**：在配置 Git 或 SSH `ProxyCommand` 时，要注意看清协议。如果使用 Clash/Mihomo 的 `mixed-port`（混合端口，如 `7890`），它同时兼容 HTTP 和 SOCKS5；但如果使用的是 v2rayN，通常 `10808` 是 SOCKS5 而 `10809` 是 HTTP，混填协议会导致握手直接失败。
3. **忘记配置 `NO_PROXY` 环境变量导致本地开发服务瘫痪**：如果你在系统环境变量里全局设置了 `HTTP_PROXY` 和 `HTTPS_PROXY`，务必同时设置 `NO_PROXY=localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8`，否则本地调试的微服务、Docker 内部通信甚至数据库连接都可能被错误地送进代理端口！
4. **在多用户或企业代理环境下忽略了 Git 子模块（Submodule）的协议混用**：许多开源项目的源码主仓库使用 HTTPS 克隆，但其内部引用的 `submodule` 子模块却硬编码使用了 `git@github.com:`（SSH 协议）或相对路径。如果你只为 Git 配置了 `http.proxy` 却没有配置 SSH 的 `ProxyCommand`（或未开启 TUN 模式），执行 `git clone --recursive` 时主仓库会成功，但在拉取子模块阶段依然会卡死报错。
5. **在 PowerShell 或终端里误将“局部临时变量”当成“永久系统生效”**：在终端窗口直接执行的 `export` 或 `$env:` 命令仅在当前打开的这一个终端会话窗口内有效，一旦关闭窗口或者在另一个新开的编辑器终端里运行 Git，代理就会失效。需要长期生效时，要么将其写入用户环境变量或 `~/.zshrc` / PowerShell `$PROFILE`，要么直接启用客户端的 TUN 模式一劳永逸。

## 常见问题解答（FAQ）

**1. 为什么在 GitHub 网页上能正常打开，但 `npm install`、`pip install` 或 `go get` 拉取 GitHub 依赖包时很慢或报错？**
原理与 Git 完全相同：包管理器运行在终端里，不走浏览器的代理逻辑。开启代理客户端的 **TUN 模式** 是最简单的全局解法；如果不愿开 TUN，则需在当前终端临时注入环境变量（`HTTPS_PROXY`），或者为对应的包管理器单独配置代理参数（如 `npm config set proxy ...`）。

**2. 开启 TUN 模式后，使用 WSL2（Windows Linux 子系统）里面的 Git 还是连不上 GitHub 怎么办？**
WSL2 运行在独立的 Hyper-V 虚拟网络中。在 Windows 11 最新版上，可在 Windows 用户目录下创建 `.wslconfig` 文件并配置 `networkingMode=mirrored`（镜像网络模式），让 WSL2 自动无缝共享 Windows 宿主机的 TUN 虚拟网卡与代理；如果是传统 NAT 模式，则需在代理客户端开启“允许局域网连接（Allow LAN）”，并在 WSL2 内部把代理指向宿主机 IP。

**3. 为什么公司内网 GitLab 在开启代理后总是提示 502 Bad Gateway 或找不到主机？**
公司内网 GitLab 域名通常解析为内网私有 IP（如 `10.x.x.x` 或 `172.16.x.x`），公网上的海外代理节点根本不可能访问到你公司的内网！务必在代理客户端的分流规则最顶部添加公司内网域名 `DIRECT` 直连，并将其加入 `dns.fake-ip-filter` 中。

**4. 使用 `ssh.github.com:443` 会有安全隐患或影响 Git 账号权限吗？**
完全不会。`ssh.github.com` 是 GitHub 官方正式提供并长期维护的备用接入域名（文档公开写在 GitHub Docs 中），它使用的密钥验证机制、RSA/Ed25519 指纹校验与常规 22 端口完全一致，安全等级毫无区别。

**5. 为什么用 GitHub Desktop 客户端也提示无法登录或克隆失败？**
GitHub Desktop 底层同样调用了内置的 Git 命令行进程。如果出现登录授权页打不开或克隆失败，请先检查系统里有没有残留的旧 `~/.gitconfig` 代理端口，同时确认代理客户端开启了系统代理（或直接启用 TUN 模式），确保 `github.com` 和 `githubusercontent.com` 均命中代理。

**6. 在终端执行 `git push` 时偶尔提示 `gnutls_handshake() failed` 或 `schannel: failed to receive handshake` 怎么办？**
这两个错误分别对应 Linux 下的 GnuTLS 库与 Windows 下的系统 Schannel 加密库在代理握手阶段遭遇了连接中断。除了排查节点本身的稳定性外，在 Windows 上如果使用了旧版 Git for Windows 自带的 `schannel` 后端遇到兼容性问题，可以在终端运行 `git config --global http.sslBackend openssl` 将其切换为标准 OpenSSL 后端；而在 Linux 环境下遇到代理导致的握手异常，则重点核对终端环境变量里的代理协议头是否为正确的 `http://`（避免误填 `https://127.0.0.1:7890`——本地混合代理端口自身是明文 HTTP 协议，不要在本地回环地址前加 `https://`！）。

**7. 为什么浏览器登录 GitHub 时经常被要求重复进行邮箱验证码二次验证，或者提示账号存在异常活动？**
这通常是因为你在客户端开启了“自动选择（URLTest）”节点模式，导致你的代理出口 IP 在短短几小时内频繁在香港、新加坡、日本和美国之间来回横跳！GitHub 的安全风控系统一旦检测到同一账号在短时间内跨越多个国家登录，就会频繁触发安全警报甚至临时锁定账号。对于需要长期登录 GitHub 账号以及使用 GitHub Copilot 进行日常开发的程序员，强烈建议将 `GEOSITE,github` 规则单独指向一个固定地区（如固定的新加坡或日本稳定节点），切忌放在频繁自动切换地区的测速组里。

**8. GitLab（`gitlab.com`）与 GitHub 在排障上有何核心差异？**
公网上的 `gitlab.com` 同样受 Cloudflare 防护且部分大文件/容器镜像（`registry.gitlab.com`）体积庞大，排查逻辑与 GitHub 一致，但其 SSH 443 端口备用域名为 `altssh.gitlab.com`。如果是企业自建的私有 GitLab 实例，则完全属于内部局域网服务，排障核心在于“必须配置 `DIRECT` 直连并加入 `fake-ip-filter`”，防止其被全局代理规则误抓送到海外节点而彻底失联。

**9. 为什么在配置好代理后，运行 `git clone` 依然提示 `fatal: Authentication failed` 或密码错误？**
这通常已经不再是代理网络连通性故障，而是身份凭据与协议权限问题！自 2021 年起，GitHub 已经全面禁止在 HTTPS Git 操作中使用账号登录密码，必须改为在 GitHub 网页后台生成的 **Personal Access Token（PAT 个人访问令牌）** 或使用 Git Credential Manager（GCM）进行 OAuth 网页授权；如果使用的是 SSH 方式（`git@github.com`），出现 `Permission denied (publickey)` 则说明本机尚未生成并向 GitHub 账号添加对应的公钥（`~/.ssh/id_ed25519.pub`），与代理节点无关。

**10. 在 macOS 上使用 Homebrew（`brew install`）安装或更新软件包时，如何确保稳定走代理？**
Homebrew 本身基于 Ruby 与系统 `curl` 下载源码包和 Bottled 二进制包（大量托管在 GitHub Releases 和 `ghcr.io`）。如果开启了客户端 TUN 模式，确保分流规则中把 `ghcr.io` 与 `githubusercontent.com` 加入代理即可自动接管；如果未开 TUN 模式，可以在运行 `brew` 命令前在当前终端注入 `export ALL_PROXY=http://127.0.0.1:7890`（以及 `HTTP_PROXY` / `HTTPS_PROXY`），同时确保没有配置过时的第三方国内镜像源导致版本校验冲突。

**11. 从 GitHub Container Registry（`ghcr.io`）拉取 Docker 镜像超时，为什么在终端设置了 `HTTPS_PROXY` 还是没用？**
因为终端 `docker pull` 命令只是一个前端客户端，真正执行网络拉取的是后台常驻的 `dockerd` 守护进程！仅在当前终端设置环境变量对 `dockerd` 毫无影响。在 Linux 上需通过 `systemctl edit docker` 为守护进程配置 `HTTP_PROXY` / `HTTPS_PROXY` 并重载服务；在 Windows/macOS 使用 Docker Desktop 时，则需进入其图形界面设置中的 **Resources -> Proxies** 填入本地代理地址，或者直接启用代理客户端的 TUN 模式接管。

**12. 执行 `git clone` 大型仓库到一半时，突然报错 `curl 18 transfer closed with outstanding read data remaining` 怎么办？**
这个报错的含义是“服务器已经关闭了 HTTP 传输通道，但本地 Git 预期还有未读取完的剩余字节”，通常发生在克隆包含大量历史提交的庞大仓库且代理节点在晚高峰发生短暂抖动断流时。解决方案有三步：第一，切换到丢包率更低的专线节点（如支持全线 `1x` IPLC 专线的 [边缘节点](/brands/bianyuanjiedian)），避免公网晚高峰中途断流；第二，执行浅克隆 `git clone --depth 1 目标仓库地址`，仅拉取最新一次提交的快照，传输体积往往能缩小 90% 以上；第三，若必须拉取完整历史，可先用浅克隆拉下来，再执行 `git fetch --unshallow` 分步补全历史记录。

**13. 使用 GitHub 官方命令行工具 `gh auth login` 或 `copilot` CLI 授权登录时超时失败怎么办？**
`gh` 命令行工具在浏览器授权回调之后，终端进程本身依然需要直接向 `api.github.com` 发起 HTTPS 验证请求。如果你未开启 TUN 模式，且仅配置了 `git config --global http.proxy`，`gh` 工具并不读取 Git 的 `.gitconfig` 代理设置！此时必须在当前终端明确注入 `HTTPS_PROXY=http://127.0.0.1:7890`（注意端口与客户端一致），或者直接开启客户端的 TUN 模式，即可让 `gh` 与其他所有终端 CLI 工具一并顺利完成授权。

## 相关知识与延伸阅读

- 彻底解决所有命令行工具不走代理的底层架构：[TUN 模式原理与配置详解](/knowledge/tun-mode)
- 避免公司内网与海外代码库分流冲突：[代理分流规则完全指南](/knowledge/routing-rules)
- 客户端实战配置指南：[Clash Verge Rev 教程](/tutorials/clash-verge-rev) ｜ [v2rayN 教程](/tutorials/v2rayn)
- 关联故障专题：[TUN 模式异常排查](/troubleshooting/tun-mode-error) ｜ [AI 网页能开但 API 连不上](/troubleshooting/ai-web-ok-api-fail)

## 参考资料与更新日志

- **参考标准**：GitHub 官方文档《Using SSH over the HTTPS port》、Git Official Documentation (`git-config` HTTP proxy 规范)、OpenSSH `ProxyCommand` 规范。
- **更新日志**：
  - 2026-12-18：完成 GitHub 与 GitLab 开发者专项排障指南，新增 `~/.gitconfig` 域名级条件代理写法、`ssh.github.com:443` 转发配置与旧端口残留案例。
