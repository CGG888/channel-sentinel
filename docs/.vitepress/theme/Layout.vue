<script setup>
import DefaultTheme from 'vitepress/theme'
import NavDeploy from './components/NavDeploy.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <NavDeploy />
    </template>
  </Layout>
</template>
