<script setup>
import { withBase } from 'vitepress'

const steps = [
  {
    num: '01',
    icon: 'box',
    accent: 'mint',
    title: '把服务部署起来',
    description: '用 Docker 拉取镜像并挂载数据目录，或在本地安装依赖后启动。Linux 下推荐 host 网络模式，让服务可以访问组播网络。',
    link: '/guide/installation',
    linkLabel: '查看部署方式'
  },
  {
    num: '02',
    icon: 'radar',
    accent: 'sky',
    title: '完成第一次巡检',
    description: '登录后配置可用的 UDPXY / rtp2httpd 地址，在首页录入频道地址或上传 TXT / M3U，开始批量检测并生成频道结果。',
    link: '/guide/quickstart',
    linkLabel: '跟着快速开始做'
  },
  {
    num: '03',
    icon: 'play',
    accent: 'violet',
    title: '播放、回看与分发',
    description: '在结果页筛选与整理频道，试试内置播放器与回放规则；需要接入其他播放器时，再生成专属直链或订阅接口。',
    link: '/guide/usage',
    linkLabel: '打开使用手册'
  }
]

const resources = [
  { icon: 'book-open', title: '完整 WIKI', note: '功能与配置逐项详解', link: '/WIKI' },
  { icon: 'code', title: 'API 参考', note: '认证、参数与返回约定', link: '/api/' },
  { icon: 'history', title: '回放规则', note: '规则格式与社区贡献', link: '/replay-rules/' },
  { icon: 'life-buoy', title: '问题排查', note: '常见问题与定位思路', link: '/guide/faq' }
]

const repository = 'https://github.com/CGG888/channel-sentinel'
</script>

<template>
  <section id="start" class="sn-section sn-start">
    <div class="sn-container">
      <header class="sn-section-head">
        <div>
          <p class="sn-eyebrow">从这里开始</p>
          <h2 class="sn-title">三步，让频道信号<br />尽在掌握。</h2>
        </div>
        <p class="sn-lead">
          准备好网络环境与一个可用的转发服务，剩下的交给频道哨兵。无需云端账号，你的频道库留在自己的机器上。
        </p>
      </header>

      <div class="sn-steps">
        <article v-for="step in steps" :key="step.num" class="sn-step" :class="`accent-${step.accent}`">
          <span class="sn-step-num">{{ step.num }}</span>
          <span class="sn-step-icon"><SiteIcon :name="step.icon" :size="24" :stroke-width="1.65" /></span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
          <a class="sn-text-link sn-step-link" :href="withBase(step.link)">
            {{ step.linkLabel }}
            <SiteIcon name="arrow-right" :size="16" />
          </a>
        </article>
      </div>

      <div class="sn-resources">
        <span class="sn-resources-label">还需要更多？</span>
        <a v-for="item in resources" :key="item.title" class="sn-resource" :href="withBase(item.link)">
          <span class="sn-resource-icon"><SiteIcon :name="item.icon" :size="19" /></span>
          <span>
            <strong>{{ item.title }}</strong>
            <small>{{ item.note }}</small>
          </span>
        </a>
      </div>

      <div class="sn-cta">
        <div class="sn-cta-content">
          <p class="sn-cta-kicker">SIGNAL READY</p>
          <h2>下一路好频道，现在开始守护。</h2>
          <p>
            免费、开源、可自托管。把频道哨兵部署到你的服务器或家庭实验室，让每一次巡检都有迹可循。
          </p>
          <div class="sn-cta-actions">
            <a class="sn-btn sn-btn-primary" :href="withBase('/guide/installation')">
              <SiteIcon name="box" :size="19" :stroke-width="1.8" />
              <span>开始部署</span>
            </a>
            <a class="sn-btn sn-btn-secondary" :href="repository" target="_blank" rel="noopener noreferrer">
              <SiteIcon name="code" :size="18" />
              <span>在 GitHub 查看源码</span>
              <SiteIcon name="arrow-up-right" :size="15" />
            </a>
          </div>
          <div class="sn-cta-meta">
            <span>当前版本 v2.0.1</span>
            <i></i>
            <span>Node.js 18+ · Docker · MIT 许可</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
