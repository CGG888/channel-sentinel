<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.7 }
})

// A small, self-contained line-icon set. All marks inherit currentColor so the
// same icon can adapt to each feature accent and to light screenshots.
const icons = {
  signal: '<path d="M4.5 14.5a9 9 0 0 1 15 0"/><path d="M7.7 11.6a5.4 5.4 0 0 1 8.6 0"/><path d="M12 17V4"/><circle cx="12" cy="17.8" r="1.5" fill="currentColor" stroke="none"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3"/><path d="M12.5 15H17"/>',
  'arrow-right': '<path d="M4.5 12h15"/><path d="m13.5 6 6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="m12 12 6.4-6.4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  history: '<path d="M3.4 12a8.6 8.6 0 1 0 2.8-6.3L3 8.2"/><path d="M3 3.5v4.9h4.9"/><path d="M12 7.2V12l3.2 2"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.2 5.8 3.8-5.8 3.8V8.2Z"/>',
  share: '<circle cx="18" cy="5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="19" r="2.7"/><path d="m8.4 10.7 7.2-4.2"/><path d="m8.4 13.3 7.2 4.2"/>',
  shield: '<path d="M12 3 5 6v5c0 4.4 2.9 8.2 7 10 4.1-1.8 7-5.6 7-10V6l-7-3Z"/><path d="m9 12 2.1 2.1 4.1-4.2"/>',
  'book-open': '<path d="M12 6c-2-1.6-4.6-2-8-1.5V19c3.4-.5 6-.1 8 1.5 2-1.6 4.6-2 8-1.5V4.5C16.6 4 14 4.4 12 6Z"/><path d="M12 6v14.5"/>',
  code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.6 4.5-3.2 15"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1Z"/>',
  'life-buoy': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="m5.7 5.7 3.5 3.5"/><path d="m14.8 14.8 3.5 3.5"/><path d="m18.3 5.7-3.5 3.5"/><path d="m9.2 14.8-3.5 3.5"/>',
  box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z"/>',
  check: '<path d="m5 12.5 4.3 4.3L19 6.8"/>',
  x: '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
  zoom: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m20 20-4.3-4.3"/><path d="M10.8 8v5.6"/><path d="M8 10.8h5.6"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>'
}

const inner = computed(() => icons[props.name] || icons.signal)
</script>

<template>
  <svg
    class="sn-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g v-html="inner" />
  </svg>
</template>
