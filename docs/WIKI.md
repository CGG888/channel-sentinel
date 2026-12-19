# 完整 WIKI

本页是频道哨兵文档的总索引与速查表。专题细节已拆分到指南、回放规则与 API 参考，避免多份旧手册互相矛盾；`WIKI`、`USER_GUIDE` 等旧入口继续保留。

## 项目是什么

频道哨兵（Channel Sentinel）是一套**开源自托管**的 IPTV 频道检测、播放与回放规则管理工作台。它不提供直播源，而是帮助你管理自己已有的网络与合法频道线路：把分散的组播 / 单播入口整理为可检测、可筛选、可播放、可导出给外部播放器的频道库。

核心边界：

- **自托管**：Node.js / Express 后端 + 静态前端 + 本地 SQLite 数据，不需要频道哨兵云端账号；GitHub 关联只用于规则贡献。
- **真实探测**：ffprobe 读取在线状态、分辨率、帧率与编码；在线不等于有播放授权，也不保证所有客户端都能解码。
- **规则是转换器**：回放规则按运营商契约改写地址，不创造上游回看能力，不绕过鉴权。
- **非公开代理**：播放与导出依附于你配置的转发服务和频道；请自行承担网络与合规责任。

## 文档地图

| 想完成什么 | 从这里开始 |
| --- | --- |
| 安装、Docker、端口与首次登录 | [部署安装](/guide/installation) |
| 录入、检测、整理、播放、导出 | [快速开始](/guide/quickstart) · [界面与工作流](/guide/usage) · [使用说明](/USER_GUIDE) |
| 播放器、回看与 TVBox / Xtream | [播放、回看与导出](/guide/playback-export) |
| 数据位置、备份恢复、WebDAV、更新、安全 | [运维与排错](/guide/operations) |
| 常见错误与定位 | [常见问题](/guide/faq) |
| 回放规则的两层模型与版本 | [回放规则](/replay-rules/) |
| 规则 JSON、模板与贡献 | [规则格式](/replay-rules/format) · [内置规则库](/replay-rules/rules) · [社区贡献](/replay-rules/community) |
| HTTP 集成与脚本自动化 | [API 参考](/api/) · [认证](/api/auth) · [频道](/api/streams) · [导出](/api/export) · [运维接口](/api/operations) |
| 源码布局、技术栈与开发 | [项目结构](/PROJECT_STRUCTURE) |

## 速查：部署与配置

| 项目 | 当前实现 |
| --- | --- |
| 启动命令 | `npm start`；开发样式构建 `npm run build:qier`；访问端口默认 `3000`。 |
| 本地运行依赖 | Node.js 18+（官方容器使用 Node 22）、含 `ffprobe` 的 ffmpeg、可用的网络 / 转发服务。 |
| 容器 | `docker compose up -d`，默认映射端口 3000，数据挂目录 `./data:/app/data`；Linux 组播检测推荐 host 网络（将 `IPTV_PORT` 设在 host 模式可访问的端口）。 |
| 主配置 | Web 界面 → 设置；持久化在 SQLite，不再读取旧版 `data/config.json`、`data/streams.json` 作为活跃配置。 |
| 数据 | `data/channel_sentinel.db`（WAL 模式可能带 `-wal` / `-shm`），通过应用内备份接口获取一致性快照。 |
| 初始账号 | `admin` / `admin`，带图形验证码；首次登录后必须改密码。 |
| 可选环境变量 | `PORT`、`TZ`、`NODE_ENV`、`GITHUB_OAUTH_WORKER_URL`。没有 `DATA_DIR` 或配置目录环境变量。 |

完整示例、卷挂载与反向代理设置见[部署安装](/guide/installation)。

## 速查：首页检测输入

| 输入形态 | 示例形态 | 注意 |
| --- | --- | --- |
| 文本行 | `频道名,http://host/live.m3u8` 或 `频道名,rtp://239.x.x.x:port` | 名称、地址与实际转发规则按界面提示；无效行会被忽略或记录错误。 |
| 直接地址 | `http(s)://…`；经 UDPXY 的 `rtp://…` / `udp://…` | 组播 / RTSP 需要转发服务；端口与协议需匹配。 |
| M3U | `#EXTINF:-1 tvg-name="…" group-title="…",频道名` 后跟地址 | 可保留台标、分组、tvg 名称等元数据。 |
| 范围生成 | `239.x.x.x/24` + 端口；或起止 IP / 端口范围，如 `rtp://239.77.x.x:8000-9000` | 先确认组播网段与端口属于你有权使用的网络，批量扫描会产生真实流量。 |
| 远程文本 | 输入 `http(s)` 文本或 m3u 地址后「网络加载」 | `POST /api/fetch-text` 只接受 http/https 数组；服务端需能访问。 |

## 速查：核心数据与页面

| 页面 / 数据 | 职责 |
| --- | --- |
| `index.html`（首页） | 配置检测、UDPXY / 范围、批量输入与开始巡检。 |
| `results.html`（结果页） | 频道统计、搜索筛选、编辑、批量操作、播放入口与直链接口。 |
| `player.html`（播放器） | mpegts.js / hls.js 播放、频道切换、EPG 节目单与回看、回放线路选择。桌面与移动端使用不同布局。 |
| `logs.html`（日志中心） | 按来源 / 级别筛选、实时日志 SSE、下载与清理。 |
| SQLite 数据库 | 频道库、检测结果、设置、规则状态、快照、关联令牌、备份与日志元信息等。 |

## 速查：回放规则内置能力

- 规则库版本 `1.0.0`（2026-03-17）：**2 条基础规则、15 种时间格式**，位于 `rules/1.0.0/`。
- 基础规则：湖南电信 HTTP 单播路径、广东电信 RTSP 单播路径（测试）；其他线路走默认基线，是否可回看仍取决于上游。
- 时间格式：`ku9`、`mytv`、`playseek`、`startend14`、`beginend14`、`iso8601`、`npt`、`utc_beginend14_ext`、`rtsp_range`、`start_end_plain14`、`unix_s`、`timestamp_start_end`、`timestamp_start_duration`、`playseek_timestamp`、`unix_ms`。
- 默认格式 `iso8601`，时区 UTC；基础地址规则与时间规则可分别选择，支持快照与回滚、命中统计和 GitHub 贡献。

见[内置规则库](/replay-rules/rules)与[规则格式](/replay-rules/format)。

## 速查：导出与 API

| 场景 | 入口 |
| --- | --- |
| 通用导出 | `GET /api/export/m3u`、`/txt`、`/json`；共同参数 `scope`、`status`，仅 M3U 使用 `fmt`、`proto`、`stripSuffix`。 |
| 轻量适配器 | `GET /api/export/tvbox`、`/api/export/xtream`；输出简化结构，当前不生成回看属性，详见[导出 API](/api/export)。 |
| Token | 外网导出开启保护且已设置令牌后，使用 `?token=`、`?access_token=`、`X-Export-Token` 或 `Authorization: Bearer`；缺失 / 错误返回 403，内网范围不检查。 |
| 回看推导 | `GET /api/catchup/profile` 预览、`GET /api/catchup/play` 生成并可播放；`startMs` / `endMs` 为 Unix 毫秒。 |
| 认证 | Cookie 会话（`/api/login` 后 HttpOnly Cookie），不是普通 Bearer 会话；详见 [API 鉴权边界](/api/#鉴权-先读这一节)。 |

所有路径与参数以 [API 参考](/api/)为准。脚本中请使用测试账号或谨慎保存 Cookie，不要提交到仓库。

## 开发者速查

```bash
npm ci
npm start                         # 启动应用
npm run docs:dev                  # 本地文档开发（默认 http://localhost:5173/）
npm run docs:build                # 生产构建：默认根路径 /，匹配自定义域名
DOCS_BASE=/channel-sentinel/ npm run docs:build   # 无自定义域名的 Project Pages 镜像
npm run gate:services             # 服务门禁
```

测试与文档构建不替代真实网络环境验证。修改规则 / 导出 / 代理时，重点回归回放规则合同、鉴权边界、大批量导出与播放器链路。结构见[项目结构](/PROJECT_STRUCTURE)。

## 法务与安全

本项目基于 MIT License 发布，按现状提供、不附带担保。频道源、回放源与转发设施由使用者自行准备并确保合法授权，遵守当地法律、运营商条款与节目版权；请勿提交或公开他人的私密地址、账号、Cookie、Token。详见仓库根目录的 LICENSE 与 README 使用须知。
