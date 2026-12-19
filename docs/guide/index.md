# 认识频道哨兵

::: tip 一句话
频道哨兵（Channel Sentinel）是一套基于 Node.js、Express、SQLite 与 ffprobe 的 **开源自托管 IPTV 工作台**。它不提供频道源，而是帮你把已经拥有的组播 / 单播源体检、整理、播放并分发给其他工具。
:::

![检测结果工作台](/screenshots/results.webp)

## 为什么需要它

一个可用的 IPTV 频道库通常要同时维护几件事：

- 地址是否仍然在线，画质参数有没有变化；
- 同一频道有多条线路时，怎样保留人工整理好的名称、分组与台标；
- 内网经 UDPXY / rtp2httpd 转发能看，外网经代理后地址应该怎样拼；
- 回看需要哪种时间格式，运营商规则变化后如何更新与回退；
- 如何把结果交给电视、手机或其他播放器，同时不让频道库暴露给所有人。

频道哨兵将这些问题收拢为一条工作流：**体检 → 整理 → 播放 / 回看 → 导出**。

## 核心模块

| 模块 | 你可以做什么 |
| --- | --- |
| 首页 · 检测 | 配置 UDPXY / rtp2httpd、FCC 服务器，录入单播或组播地址，生成检测范围并批量探测。 |
| 结果 · 频道库 | 查看在线状态、分辨率、帧率、编码；按状态、类型、分组、关键词筛选；编辑元数据、批量操作。 |
| 播放器 | 观看直播，查看 EPG 节目单；在支持的回看源上选择节目回看；桌面端与移动端采用不同布局。 |
| 播放器直链接口 | 生成 TXT、M3U、JSON、TVBox 与 Xtream 风格链接，可带在线状态、范围、协议与回看格式参数。 |
| 回放规则中心 | 管理基础地址规则与时间格式规则；从规则库更新、提交社区规则、创建快照、命中观测与回滚。 |
| 设置与运维 | 配置网络、代理、台标模板、EPG 源、应用设置；管理数据备份、WebDAV、日志与版本更新。 |

## 它是怎样工作的

```text
浏览器 / 外部播放器 / 订阅客户端
                │
                ▼
      频道哨兵（Express）
       ├─ 认证、配置、频道元数据
       ├─ ffprobe 流体检 → 状态 / 编码 / 画质参数
       ├─ 内外网地址拼接 → 回放规则引擎
       ├─ 导出 TXT / M3U / JSON / TVBox / Xtream
       └─ SQLite（data/channel_sentinel.db）
                │
                ▼
     UDPXY / rtp2httpd / 代理 / 上游 HLS / EPG 源
```

频道哨兵负责探测和控制面，不内嵌组播转发器。要让浏览器播放 `rtp://` 组播，需要网络里已有 UDPXY、rtp2httpd 或类似服务。单播 HTTP(S) / HLS 地址是否可播，取决于上游可达性、编码与浏览器解码能力。

## 技术栈

- **后端**：Node.js、Express、SQLite（`sqlite3`）、Sharp、svg-captcha。
- **探测与播放**：ffprobe、mpegts.js、hls.js；播放器由页面直接驱动 MSE。
- **文档**：VitePress，主题与页面源文件位于 `docs/.vitepress/`，构建产物部署至 GitHub Pages。
- **交付**：Docker 镜像发布到 GHCR 并同步 Docker Hub；GitHub Actions 负责质量门禁、发布与文档部署。

## 下一步

1. [部署安装](/guide/installation)：选择 Docker 或本地 Node.js。
2. [快速开始](/guide/quickstart)：登录、配置转发服务并完成第一次检测。
3. [界面与工作流](/guide/usage)：熟悉频道库和设置。
4. [播放、回看与导出](/guide/playback-export)：理解内 / 外网地址与订阅参数。
5. [数据、备份与更新](/guide/operations)：保护你的频道库。

## 使用边界

本项目只提供工具，不附带任何直播源、回看源、EPG 地址或可用订阅。请仅检测和管理你有权使用的信号，并遵守当地法律、网络运营商条款与第三方服务条款。项目以 [MIT License](https://github.com/CGG888/channel-sentinel/blob/main/LICENSE) 开源。
