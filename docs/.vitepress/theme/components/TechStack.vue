<script setup>
import { withBase } from 'vitepress'

const foundations = [
  'Node.js + Express · API 与 Web 服务',
  'ffprobe · 流媒体参数探测',
  'SQLite · 频道、设置与备份',
  'HLS.js + mpegts.js · 浏览器播放',
  'WebDAV · 远程备份与恢复',
  'VitePress · 文档与 Pages 站点'
]

const layers = [
  { num: '01', title: '接入层', path: 'public/', items: '检测台 · 结果页 · 播放器 · 日志中心', color: '#82ead6' },
  { num: '02', title: '应用层', path: 'src/routes/', items: '认证 · 流检测 · 导出 · 回放 · 持久化', color: '#78d1f5' },
  { num: '03', title: '服务层', path: 'src/services/', items: '流探测 · 回放规则 · 代理与 CDN · 状态协调', color: '#9da9ff' },
  { num: '04', title: '数据层', path: 'data/', items: 'SQLite 数据库 · 密钥 · 备份快照 · 运行日志', color: '#ffd08a' }
]
</script>

<template>
  <section id="architecture" class="sn-section sn-tech">
    <div class="sn-container">
      <header class="sn-section-head">
        <div>
          <p class="sn-eyebrow">技术底座</p>
          <h2 class="sn-title">可靠的工具，<br />来自清晰的分层。</h2>
        </div>
        <p class="sn-lead">
          从前端工作台到 Express API，再到流媒体探测、回放规则引擎与 SQLite 存储，频道哨兵把复杂性留在下层，把清晰交给界面。
        </p>
      </header>

      <div class="sn-tech-card">
        <div class="sn-tech-intro">
          <div class="sn-tech-brand">
            <img :src="withBase('/logo.png')" width="52" height="52" alt="" aria-hidden="true" />
            <div>
              <span>SENTINEL CORE</span>
              <strong>为自托管与日常巡检而设计</strong>
            </div>
          </div>
          <p>
            一套代码、一个进程、一个数据目录。前端无需复杂构建即可运行，后端以模块化路由和服务协同，数据默认保存在本机 SQLite 中，备份与迁移都看得见摸得着。
          </p>
          <ul class="sn-foundations">
            <li v-for="item in foundations" :key="item">
              <span><SiteIcon name="check" :size="11" :stroke-width="2.6" /></span>
              {{ item }}
            </li>
          </ul>
        </div>

        <div class="sn-stack">
          <div class="sn-stack-head">
            <span><i></i> 架构分层</span>
            <code>NODE.JS · EXPRESS · SQLITE</code>
          </div>
          <ol class="sn-layers">
            <li v-for="layer in layers" :key="layer.num" class="sn-layer" :style="{ '--layer-color': layer.color }">
              <span class="sn-layer-num">{{ layer.num }}</span>
              <span class="sn-layer-title">{{ layer.title }}</span>
              <span class="sn-layer-detail">
                <strong>{{ layer.items }}</strong>
                <code>{{ layer.path }}</code>
              </span>
              <span class="sn-layer-dot" aria-hidden="true"></span>
            </li>
          </ol>
          <div class="sn-stack-foot">
            <span><i></i> SELF-HOSTED</span>
            <span>从浏览器到 SQLite，一条清晰的请求路径。</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
