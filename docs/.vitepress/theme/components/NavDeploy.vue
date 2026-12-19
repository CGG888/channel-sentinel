<script setup>
import { withBase } from 'vitepress'
</script>

<template>
  <a class="sn-nav-deploy" :href="withBase('/guide/installation')">
    <SiteIcon name="terminal" :size="15" :stroke-width="2" />
    <span>部署</span>
  </a>
</template>
