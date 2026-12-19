<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'

const shots = [
  {
    title: '检测结果工作台',
    eyebrow: '频道工作台',
    description: '在线状态与画质参数同屏，支持筛选、搜索、编辑、批量操作与播放。',
    image: '/screenshots/results.webp',
    width: 2409,
    height: 1280,
    alt: '频道哨兵检测结果页，展示统计卡片与多条在线频道'
  },
  {
    title: '直播与节目单',
    eyebrow: '内置播放器',
    description: '直播画面、EPG 节目单与频道列表同屏，回看与多线路切换触手可及。',
    image: '/screenshots/player.webp',
    width: 2409,
    height: 1280,
    alt: '频道哨兵播放器，左侧节目单、中央直播画面与右侧频道列表'
  },
  {
    title: '播放器直链接口',
    eyebrow: '分发与对接',
    description: '按范围、协议与回看格式生成 M3U、TXT、JSON、TVBox 与 Xtream 链接。',
    image: '/screenshots/export.webp',
    width: 2409,
    height: 1280,
    alt: '频道哨兵播放器直链接口弹窗，展示多种导出格式和复制、打开、播放按钮'
  },
  {
    title: '回放规则中心',
    eyebrow: '回看能力',
    description: '管理规则版本与贡献，查看快照并回滚，让回看地址可配置、可追溯。',
    image: '/screenshots/rules.webp',
    width: 2409,
    height: 1280,
    alt: '频道哨兵回放规则弹窗，展示规则库、规则贡献与快照回滚'
  }
]

const selected = ref(null)
const closeButton = ref(null)
let lastFocused = null

const current = computed(() => (selected.value === null ? null : shots[selected.value]))

function open(index) {
  if (typeof document === 'undefined') return
  lastFocused = document.activeElement
  selected.value = index
}

function close() {
  selected.value = null
}

function onKeydown(event) {
  if (selected.value === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    selected.value = (selected.value + 1) % shots.length
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    selected.value = (selected.value - 1 + shots.length) % shots.length
  }
}

watch(selected, (value) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = value === null ? '' : 'hidden'
  if (value === null) {
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus()
    lastFocused = null
  } else {
    nextTick(() => closeButton.value && closeButton.value.focus())
  }
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<template>
  <section id="gallery" class="sn-section sn-gallery">
    <div class="sn-container">
      <header class="sn-section-head">
        <div>
          <p class="sn-eyebrow">界面巡礼</p>
          <h2 class="sn-title">熟悉的操作，<br />也可以赏心悦目。</h2>
        </div>
        <p class="sn-lead">
          每一处界面都为日常运维而设计。点击任意截图放大查看细节，也可用键盘方向键切换、按 Esc 关闭。
        </p>
      </header>

      <div class="sn-gallery-grid">
        <article v-for="(shot, index) in shots" :key="shot.title" class="sn-gallery-item">
          <button
            type="button"
            class="sn-gallery-shot"
            :aria-label="`放大查看：${shot.title}`"
            @click="open(index)"
          >
            <img
              :src="withBase(shot.image)"
              :alt="shot.alt"
              :width="shot.width"
              :height="shot.height"
              loading="lazy"
              decoding="async"
            />
            <span class="sn-gallery-zoom"><SiteIcon name="zoom" :size="17" /></span>
          </button>
          <div class="sn-gallery-meta">
            <span class="sn-gallery-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <div>
              <span class="sn-gallery-tag">{{ shot.eyebrow }}</span>
              <h3>{{ shot.title }}</h3>
              <p>{{ shot.description }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="sn-lightbox">
        <div
          v-if="current"
          class="sn-lightbox"
          role="dialog"
          aria-modal="true"
          :aria-label="`截图预览：${current.title}`"
          @click.self="close"
        >
          <button ref="closeButton" type="button" class="sn-lightbox-close" aria-label="关闭大图" @click="close">
            <SiteIcon name="x" :size="22" :stroke-width="1.9" />
          </button>
          <figure class="sn-lightbox-figure">
            <img
              :key="current.image"
              :src="withBase(current.image)"
              :alt="current.alt"
              :width="current.width"
              :height="current.height"
            />
            <figcaption>
              <span>{{ String(selected + 1).padStart(2, '0') }} / {{ String(shots.length).padStart(2, '0') }}</span>
              <strong>{{ current.title }}</strong>
              <i>{{ current.description }}</i>
            </figcaption>
          </figure>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>
