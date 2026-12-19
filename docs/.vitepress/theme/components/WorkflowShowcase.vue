<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

const demos = [
  {
    id: 'inspect',
    tab: '巡检体检',
    title: '先看清，每一路信号。',
    description: '在首页配置转发服务与检测范围，录入组播或单播地址。在线状态、分辨率、帧率与编码，一次批量体检后见分晓。',
    bullets: ['组播 CIDR 与 IP + 端口范围', 'TXT / M3U 输入，同源结果智能合并'],
    link: '/guide/quickstart',
    linkLabel: '从首次检测开始',
    image: '/screenshots/detection.webp',
    alt: '频道哨兵首页：RTP2HTTPD 服务器、组播范围检测与批量检测输入区',
    width: 2489,
    height: 1286,
    accent: '#82ead6'
  },
  {
    id: 'rules',
    tab: '回放规则',
    title: '让回看地址，有章可循。',
    description: '按地区与运营商匹配回放基础地址，并与时间占位符模板解耦。可在规则库中检查更新、应用版本，也能查看快照并回滚。',
    bullets: ['基础地址规则 + 时间参数规则', '规则库、命中记录、快照与回滚'],
    link: '/replay-rules/',
    linkLabel: '了解回放规则',
    image: '/screenshots/rules.webp',
    alt: '频道哨兵回放规则中心：规则库、规则贡献、当前版本与快照回滚',
    width: 2489,
    height: 1284,
    accent: '#9da9ff'
  },
  {
    id: 'deliver',
    tab: '播放与分发',
    title: '从屏幕，到你的播放器。',
    description: '内置播放器带节目单与回看入口；在播放器直链接口里按状态、范围、协议与回看格式生成链接，把整理好的频道带给更多设备。',
    bullets: ['HLS.js / mpegts.js 浏览器播放', 'M3U / TXT / JSON / TVBox / Xtream'],
    link: '/guide/playback-export',
    linkLabel: '查看播放与导出',
    image: '/screenshots/player.webp',
    alt: '频道哨兵内置播放器：直播画面、节目单与右侧频道列表',
    width: 2489,
    height: 1290,
    accent: '#78d1f5'
  }
]

const active = ref(0)
const current = computed(() => demos[active.value])

function selectTab(index) {
  active.value = index
}

function onTabKey(event, index) {
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % demos.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + demos.length) % demos.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = demos.length - 1
  else return
  event.preventDefault()
  active.value = next
  const tabs = event.currentTarget.parentElement.querySelectorAll('[role="tab"]')
  if (tabs[next]) tabs[next].focus()
}
</script>

<template>
  <section id="workflow" class="sn-section sn-workflow">
    <div class="sn-container">
      <header class="sn-section-head">
        <div>
          <p class="sn-eyebrow">一条工作流</p>
          <h2 class="sn-title">从一路信号，<br />到一张随时可用的播放列表。</h2>
        </div>
        <p class="sn-lead">
          不是一张静态的功能清单，而是频道哨兵里真实的操作界面。选一个环节，看看巡检、回看与分发如何衔接。
        </p>
      </header>

      <div class="sn-demo-card">
        <div class="sn-demo-stage" :style="{ '--demo-accent': current.accent }">
          <Transition name="sn-demo-swap" mode="out-in">
            <img
              :key="current.id"
              :src="withBase(current.image)"
              :alt="current.alt"
              :width="current.width"
              :height="current.height"
              loading="lazy"
              decoding="async"
            />
          </Transition>
          <div class="sn-demo-sheen" aria-hidden="true"></div>
        </div>

        <div class="sn-demo-copy">
          <div class="sn-demo-tabs" role="tablist" aria-label="频道哨兵工作流演示">
            <button
              v-for="(item, index) in demos"
              :id="`sn-tab-${item.id}`"
              :key="item.id"
              type="button"
              role="tab"
              class="sn-demo-tab"
              :class="{ 'is-active': index === active }"
              :aria-selected="index === active"
              :aria-controls="`sn-panel-${item.id}`"
              :tabindex="index === active ? 0 : -1"
              @click="selectTab(index)"
              @keydown="onTabKey($event, index)"
            >
              <span class="sn-demo-tab-num">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ item.tab }}
            </button>
          </div>

          <Transition name="sn-demo-swap" mode="out-in">
            <div
              :id="`sn-panel-${current.id}`"
              :key="current.id"
              class="sn-demo-panel"
              role="tabpanel"
              :aria-labelledby="`sn-tab-${current.id}`"
              :style="{ '--demo-accent': current.accent }"
            >
              <div class="sn-demo-count">
                <span>{{ String(active + 1).padStart(2, '0') }}</span>
                <i></i>
                {{ String(demos.length).padStart(2, '0') }}
              </div>
              <h3>{{ current.title }}</h3>
              <p>{{ current.description }}</p>
              <ul class="sn-demo-bullets">
                <li v-for="point in current.bullets" :key="point">
                  <span><SiteIcon name="check" :size="12" :stroke-width="2.4" /></span>
                  {{ point }}
                </li>
              </ul>
              <a class="sn-text-link sn-demo-link" :href="withBase(current.link)">
                {{ current.linkLabel }}
                <SiteIcon name="arrow-right" :size="16" />
              </a>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </section>
</template>
