<script setup>
import { withBase } from 'vitepress'

const features = [
  {
    icon: 'radar',
    accent: 'mint',
    title: '批量体检，快慢有数',
    description: '一次检测多条组播或单播源，读出在线状态、分辨率、帧率与编码。组播与单播同源结果智能合并，保留你手工维护的名称、分组与台标。',
    tags: ['组播 / 单播', 'ffprobe 探测', '同源合并']
  },
  {
    icon: 'layers',
    accent: 'sky',
    title: '内外网，两套视图',
    description: '配置 UDPXY / rtp2httpd、FCC 时移服务器与各类代理，在内网原始地址和外网可访问地址之间切换，一份频道库服务不同网络。',
    tags: ['UDPXY / rtp2httpd', 'FCC', '组播 / 单播代理']
  },
  {
    icon: 'history',
    accent: 'violet',
    title: '回看地址，有据可循',
    description: '回放基础地址规则与时间占位符模板解耦，内置规则库包含 2 条基础规则与 15 种时间格式。支持检查更新、应用版本、快照与回滚。',
    tags: ['规则库', '15 种时间格式', '快照 / 回滚']
  },
  {
    icon: 'play',
    accent: 'aqua',
    title: '直播、EPG 与回看',
    description: '通过 mpegts.js 播放组播转发流、hls.js 播放 HLS，并把节目单、回看、线路切换收进播放器。桌面端与移动端各有顺手的布局。',
    tags: ['EPG 节目单', '直播 / 回看', '移动端适配']
  },
  {
    icon: 'share',
    accent: 'amber',
    title: '一次整理，多端分发',
    description: '生成 TXT、M3U、JSON，并提供 TVBox 与 Xtream 风格接口。内外网范围、在线状态、协议、回看格式与台标都能按需带入导出结果。',
    tags: ['M3U / TXT / JSON', 'TVBox', 'Xtream']
  },
  {
    icon: 'shield',
    accent: 'rose',
    title: '数据与入口，握在手里',
    description: '登录验证码、可选的导出 Token 保护，加上本地 SQLite 备份、恢复与 WebDAV 远程备份。部署在自己的机器上，频道资料不必交给第三方。',
    tags: ['登录 / Token', 'SQLite 备份', 'WebDAV']
  }
]
</script>

<template>
  <section id="features" class="sn-section sn-features">
    <div class="sn-container">
      <header class="sn-section-head">
        <div>
          <p class="sn-eyebrow">不止于检测</p>
          <h2 class="sn-title">把频道的日常，<br />交给一套顺手的工作台。</h2>
        </div>
        <p class="sn-lead">
          从导入、体检、整理到播放与分发，频道哨兵把零散的小工具串成一条可持续的流程。每个环节都看得见、改得动、找得回。
        </p>
      </header>

      <div class="sn-feature-grid">
        <article
          v-for="(item, index) in features"
          :key="item.title"
          class="sn-feature-card"
          :class="`accent-${item.accent}`"
          :style="{ '--reveal-delay': `${index * 55}ms` }"
        >
          <span class="sn-feature-icon">
            <SiteIcon :name="item.icon" :size="25" :stroke-width="1.65" />
          </span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <div class="sn-feature-tags">
            <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
          </div>
        </article>
      </div>

      <div class="sn-section-foot">
        <a class="sn-text-link" :href="withBase('/guide/usage')">
          <span>查看界面与工作流</span>
          <SiteIcon name="arrow-right" :size="16" />
        </a>
      </div>
    </div>
  </section>
</template>
