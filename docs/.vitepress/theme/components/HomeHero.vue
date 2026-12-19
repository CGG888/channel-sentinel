<script setup>
import { withBase } from 'vitepress'

const releaseUrl = 'https://github.com/CGG888/channel-sentinel/releases/tag/v2.0.1'

const signals = [
  { icon: 'radar', label: '批量体检', color: '#82ead6' },
  { icon: 'history', label: '回放规则引擎', color: '#78d1f5' },
  { icon: 'play', label: 'EPG 与回看', color: '#9da9ff' },
  { icon: 'share', label: '多格式导出', color: '#ffd08a' },
  { icon: 'shield', label: 'Token 保护', color: '#82ead6' }
]
</script>

<template>
  <section class="sn-hero">
    <div class="sn-hero-aurora" aria-hidden="true"></div>
    <div class="sn-hero-mesh" aria-hidden="true"></div>
    <div class="sn-hero-rings" aria-hidden="true"><span></span><span></span><span></span></div>

    <div class="sn-container sn-hero-grid">
      <div class="sn-hero-copy">
        <a class="sn-release" :href="releaseUrl" target="_blank" rel="noopener noreferrer">
          <span class="sn-release-dot"></span>
          <span>v2.0.1 现已发布</span>
          <SiteIcon name="arrow-right" :size="14" />
        </a>

        <h1 class="sn-hero-title">
          每一路信号，
          <span class="sn-title-grad">都心中有数。</span>
        </h1>

        <p class="sn-hero-lead">
          <strong>频道哨兵 Channel Sentinel</strong> 是一套开源自托管的 IPTV 工作台。从组播 / 单播批量体检，到 EPG 播放、回放规则与多格式导出，把分散的频道信号收进一个清晰的界面。
        </p>

        <div class="sn-hero-actions">
          <a class="sn-btn sn-btn-primary" :href="withBase('/guide/quickstart')">
            <SiteIcon name="terminal" :size="19" :stroke-width="1.9" />
            <span>快速开始</span>
          </a>
          <a class="sn-btn sn-btn-secondary" :href="withBase('/guide/')">
            <span>了解全部能力</span>
            <SiteIcon name="arrow-right" :size="18" />
          </a>
        </div>

        <div class="sn-hero-meta">
          <span>Node.js 18+ / Docker</span>
          <span>SQLite 自托管</span>
          <span>MIT 开源许可</span>
        </div>
      </div>

      <div class="sn-hero-visual">
        <div class="sn-hero-stage">
          <div class="sn-hero-main">
            <div class="sn-window-bar" aria-hidden="true">
              <span class="sn-window-dot is-coral"></span>
              <span class="sn-window-dot is-amber"></span>
              <span class="sn-window-dot is-mint"></span>
              <span class="sn-window-address">channel-sentinel / 检测结果</span>
              <span class="sn-window-live"><i></i>LIVE</span>
            </div>
            <img
              :src="withBase('/screenshots/results.webp')"
              width="2489"
              height="1294"
              alt="频道哨兵检测结果工作台：统计卡片、筛选工具与频道结果表格"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
          </div>

          <div class="sn-hero-float">
            <img
              :src="withBase('/screenshots/export.webp')"
              width="2489"
              height="1282"
              alt="播放器直链接口弹窗，可生成 M3U、TXT、JSON、TVBox 与 Xtream 链接"
              loading="eager"
              decoding="async"
            />
          </div>

          <div class="sn-hero-badge">
            <span class="sn-hero-badge-icon"><SiteIcon name="signal" :size="23" :stroke-width="1.8" /></span>
            <span class="sn-hero-badge-copy">
              <strong>信号体检完成</strong>
              <small>在线状态 · 分辨率 · 帧率 · 编码</small>
            </span>
          </div>
        </div>

        <p class="sn-hero-caption">
          <span></span>
          从一路信号到一条播放链接，都在同一个工作台。
        </p>
      </div>
    </div>

    <div class="sn-signals">
      <div class="sn-container sn-signals-row">
        <span class="sn-signals-lead">为每一路信号而来</span>
        <span v-for="item in signals" :key="item.label" class="sn-signal-item">
          <SiteIcon :name="item.icon" :size="18" :style="{ color: item.color }" />
          {{ item.label }}
        </span>
      </div>
    </div>
  </section>
</template>
