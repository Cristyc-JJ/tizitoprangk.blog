<script setup lang="ts">
interface GraphStage {
  step: string;
  title: string;
  subtitle: string;
  nodes: { label: string; href: string }[];
}

const STAGES: GraphStage[] = [
  {
    step: '01',
    title: 'DNS 解析与防泄漏',
    subtitle: '决定域名归属与分流起点',
    nodes: [
      { label: 'DNS 与 Fake-IP 原理', href: '/knowledge/dns' },
      { label: 'DNS 解析失败排查', href: '/troubleshooting/dns-resolution-fail' },
      { label: 'DNS 污染与泄漏排查', href: '/troubleshooting/dns-pollution-leak' },
    ],
  },
  {
    step: '02',
    title: 'TCP / TLS 传输握手',
    subtitle: '决定连接建立与伪装安全性',
    nodes: [
      { label: 'TCP 连接异常诊断', href: '/troubleshooting/tcp-connection-error' },
      { label: 'TLS 握手失败排查', href: '/troubleshooting/tls-handshake-fail' },
      { label: '跨境网络路径影响', href: '/knowledge/cross-border-path' },
    ],
  },
  {
    step: '03',
    title: 'HTTP / 应用层与网络线路',
    subtitle: '决定晚高峰连续性与跨境质量',
    nodes: [
      { label: 'IEPL 专线原理', href: '/knowledge/iepl' },
      { label: 'IPLC 专线原理', href: '/knowledge/iplc' },
      { label: 'BGP 多线接入', href: '/knowledge/bgp' },
      { label: 'IPLC vs IEPL 对比', href: '/knowledge/iplc-vs-iepl' },
      { label: '晚高峰拥堵与线路质量', href: '/knowledge/peak-congestion' },
    ],
  },
  {
    step: '04',
    title: '现代代理协议与倍率',
    subtitle: '决定传输效率、抗干扰与真实扣流',
    nodes: [
      { label: 'VLESS 协议', href: '/knowledge/vless' },
      { label: 'Trojan 协议', href: '/knowledge/trojan' },
      { label: 'Shadowsocks', href: '/knowledge/shadowsocks' },
      { label: 'Hysteria2 协议', href: '/knowledge/hysteria2' },
      { label: 'TUIC 协议', href: '/knowledge/tuic' },
      { label: '节点倍率与订阅', href: '/knowledge/node-multiplier' },
    ],
  },
  {
    step: '05',
    title: '全平台客户端与分流',
    subtitle: '决定规则执行、TUN 接管与终端代理',
    nodes: [
      { label: 'Clash Verge Rev', href: '/tutorials/clash-verge-rev' },
      { label: 'Shadowrocket', href: '/tutorials/shadowrocket' },
      { label: 'Stash', href: '/tutorials/stash' },
      { label: 'v2rayN', href: '/tutorials/v2rayn' },
      { label: 'sing-box', href: '/tutorials/sing-box' },
      { label: 'TUN 模式与分流规则', href: '/knowledge/tun-mode' },
    ],
  },
  {
    step: '06',
    title: '全链路故障诊断中心',
    subtitle: '针对具体症状按步骤定位根因',
    nodes: [
      { label: '连上但打不开网页', href: '/troubleshooting/connected-no-internet' },
      { label: '全节点超时排查', href: '/troubleshooting/all-nodes-timeout' },
      { label: '低延迟但网页很慢', href: '/troubleshooting/low-ping-slow-web' },
      { label: 'AI 网页通但 API 失败', href: '/troubleshooting/ai-web-ok-api-fail' },
      { label: 'GitHub/GitLab 异常', href: '/troubleshooting/github-gitlab-error' },
    ],
  },
];
</script>

<template>
  <section class="kg-root">
    <div class="kg-flow-hint">
      全链路技术图谱：<code>DNS → TCP → TLS → HTTP / 网络线路 → 代理协议 → 客户端 → 故障诊断</code>
    </div>

    <div class="kg-grid">
      <article v-for="s in STAGES" :key="s.step" class="kg-stage-card">
        <div class="kg-stage-head">
          <span class="kg-step">{{ s.step }}</span>
          <div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.subtitle }}</p>
          </div>
        </div>

        <div class="kg-nodes">
          <a v-for="n in s.nodes" :key="n.href" :href="n.href" class="kg-node-pill">
            {{ n.label }} →
          </a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.kg-root {
  margin: 20px 0;
}

.kg-flow-hint {
  background: var(--lo-bg-glacier);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-md);
  padding: 12px 16px;
  font-size: 0.88rem;
  margin-bottom: 18px;
}

.kg-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.kg-stage-card {
  background: var(--lo-bg-card);
  border: 1px solid var(--lo-border);
  border-radius: var(--lo-radius-lg);
  padding: 18px;
  box-shadow: var(--lo-shadow-sm);
}

.kg-stage-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.kg-step {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--lo-primary-soft);
  color: var(--lo-primary);
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kg-stage-head h3 {
  margin: 0 !important;
  font-size: 1.04rem !important;
}

.kg-stage-head p {
  margin: 2px 0 0 !important;
  font-size: 0.8rem;
  color: var(--lo-text-sub);
}

.kg-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.kg-node-pill {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--lo-text-body);
  background: var(--lo-bg-pearl);
  border: 1px solid var(--lo-border);
  border-radius: 999px;
  padding: 5px 12px;
  text-decoration: none !important;
}

.kg-node-pill:hover {
  border-color: var(--lo-primary);
  color: var(--lo-primary);
}

@media (max-width: 768px) {
  .kg-grid {
    grid-template-columns: 1fr;
  }
}
</style>
