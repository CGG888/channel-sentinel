import { defineConfig } from 'vitepress'

// The published site uses the custom domain https://channel-sentinel.top/,
// which serves the Pages artifact from the root. DOCS_BASE can override this
// when building a mirror without the custom domain (e.g. /channel-sentinel/).
const base = process.env.DOCS_BASE || '/'
const repo = 'https://github.com/CGG888/channel-sentinel'

export default defineConfig({
  title: '频道哨兵',
  titleTemplate: ':title · 频道哨兵 Channel Sentinel',
  description: '开源自托管的 IPTV 频道检测、播放与回放规则管理平台：批量体检组播与单播信号，整理频道，生成播放与回看链接。',
  base,
  lang: 'zh-CN',
  appearance: 'force-dark',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${base}logo.png` }],
    ['meta', { name: 'theme-color', content: '#050a13' }],
    ['meta', { name: 'color-scheme', content: 'dark' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:title', content: '频道哨兵 Channel Sentinel' }],
    ['meta', { name: 'og:description', content: '让每一路信号，都心中有数。开源自托管的 IPTV 频道检测、播放与回放规则工作台。' }],
    ['meta', { name: 'og:image', content: `${base}og-image.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],
  themeConfig: {
    logo: { src: '/logo.png', alt: '频道哨兵', width: 32, height: 32 },
    siteTitle: '频道哨兵',
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/', activeMatch: '^/guide/' },
      { text: '回放规则', link: '/replay-rules/', activeMatch: '^/replay-rules/' },
      { text: 'API', link: '/api/', activeMatch: '^/api/' },
      { text: '更新日志', link: '/CHANGELOG' }
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开始使用',
          items: [
            { text: '项目介绍', link: '/guide/' },
            { text: '部署安装', link: '/guide/installation' },
            { text: '快速开始', link: '/guide/quickstart' }
          ]
        },
        {
          text: '使用手册',
          items: [
            { text: '界面与工作流', link: '/guide/usage' },
            { text: '播放、回看与导出', link: '/guide/playback-export' },
            { text: '数据、备份与更新', link: '/guide/operations' },
            { text: '常见问题与排查', link: '/guide/faq' }
          ]
        },
        {
          text: '参考资料',
          items: [
            { text: '完整 WIKI', link: '/WIKI' },
            { text: '回放规则', link: '/replay-rules/' },
            { text: 'API 参考', link: '/api/' }
          ]
        }
      ],
      '/replay-rules/': [
        {
          text: '回放规则',
          items: [
            { text: '引擎概述', link: '/replay-rules/' },
            { text: '规则格式', link: '/replay-rules/format' },
            { text: '内置规则库', link: '/replay-rules/rules' },
            { text: '社区贡献', link: '/replay-rules/community' }
          ]
        }
      ],
      '/api/': [
        {
          text: 'API 参考',
          items: [
            { text: '接口总览', link: '/api/' },
            { text: '认证与系统信息', link: '/api/auth' },
            { text: '频道与检测', link: '/api/streams' },
            { text: '导出与回放', link: '/api/export' },
            { text: '持久化与运维', link: '/api/operations' }
          ]
        }
      ],
      '/': [
        {
          text: '项目资料',
          items: [
            { text: '完整 WIKI', link: '/WIKI' },
            { text: '使用说明', link: '/USER_GUIDE' },
            { text: '项目结构', link: '/PROJECT_STRUCTURE' },
            { text: '更新日志', link: '/CHANGELOG' }
          ]
        }
      ]
    },
    socialLinks: [{ icon: 'github', link: repo }],
    editLink: {
      pattern: `${repo}/edit/main/docs/:path`,
      text: '在 GitHub 上编辑此页'
    },
    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'medium' }
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '文档菜单',
    darkModeSwitchLabel: '外观',
    footer: {
      message: '开源自托管 · 基于 MIT 许可证发布',
      copyright: 'Copyright © 2024–present CGG888 · Channel Sentinel'
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    }
  },
  markdown: {
    lineNumbers: false,
    theme: { light: 'github-dark', dark: 'github-dark' }
  },
  vite: {
    server: { port: 5173 }
  }
})
