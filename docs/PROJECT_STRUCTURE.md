# 项目结构

本页帮助你定位源码、文档、构建与部署资产。目录与脚本会随版本演进，重点模块与职责如下（基于当前仓库和合并后的 v2.0.1 工作树）。

## 目录总览

```text
channel-sentinel/
├── .github/workflows/          CI/CD：镜像、发布、规则文档、质量门禁
├── docs/                       VitePress 文档站点（本网站）
│   ├── .vitepress/             当前生效的站点配置与自定义主题
│   ├── guide/                  部署、快速开始、界面、播放导出、运维、FAQ
│   ├── api/                    API 参考
│   ├── replay-rules/           规则模型、格式、内置能力与贡献
│   ├── public/                 logo、favicon、OG 封面与截图
│   ├── WIKI.md / USER_GUIDE.md / PROJECT_STRUCTURE.md   总览与速查入口
│   └── CHANGELOG.md            版本历史
├── public/                     浏览器端工作台（无前端打包步骤即可运行）
│   ├── index.html              首页 / 检测配置
│   ├── login.html              登录
│   ├── results.html            结果与频道管理
│   ├── player.html             直播、EPG 与回看播放器
│   ├── logs.html               日志中心
│   ├── css/                    设计令牌、主题、页面样式
│   ├── js/                     页面逻辑与按职责拆分的模块
│   ├── vendor/                 第三方浏览器库（hls.js、mpegts.js 等）
│   └── docs/                   前端内嵌帮助资源
├── rules/
│   ├── rules.json              规则库版本清单
│   └── 1.0.0/                  内置基础地址规则与时间格式 JSON
├── src/
│   ├── index.js                Express 应用入口、路由与静态资源挂载
│   ├── config/                 运行期配置
│   ├── middleware/             API 响应、错误与请求治理
│   ├── routes/                 按领域拆分的 HTTP 路由
│   ├── services/               探测、导出、回放规则、EPG、CDN、可观测性
│   ├── storage/                SQLite 存储与旧数据读取适配
│   └── utils/                  日志脱敏、冒烟 / 合同测试与治理脚本
├── data/                       运行时数据库、密钥与日志（不应提交真实数据）
├── Dockerfile / docker-compose*.yml / .dockerignore
├── package.json / package-lock.json
├── README.md / LICENSE
└── Sentinel.png / ghcr-downloads.svg
```

根目录下不存在的 `.vitepress/` 不是文档配置；VitePress 命令为 `vitepress build docs` / `preview docs`，所以配置只在 `docs/.vitepress/`。旧的根目录副本与旧版 `docs/images/*.svg` 已移除。

## 请求如何穿过各层

```text
浏览器（public/）
  │  fetch / JSON / SSE / 流式代理
  ▼
Express（src/index.js）
  │  登录会话、路由边界、API 响应包装、请求 ID
  ├─► src/routes/stream.js ──► src/services/stream.js ──► ffprobe / UDPXY 转发
  ├─► src/routes/export.js ──► src/services/export.js ──► 当前范围与规则状态
  ├─► src/routes/catchup.js ──► src/services/catchup.js ──► replay-rules / replay-rules-state
  ├─► src/routes/epg.js ──► src/services/epg.js
  ├─► src/routes/persist.js / webdav.js ──► SQLite 快照与远端
  └─► logs / system / config / proxy / auth …
                           │
                           ▼
             SQLite（data/channel_sentinel.db）＋ 规则库（rules/）
```

服务进程内没有独立的消息队列：多数请求同步或异步处理，批量检测、导出与流代理共享进程资源；长期任务与性能问题应观察日志与 `/api/system/ops/*`。

## 后端模块

### 路由（`src/routes/`）

| 文件 | 主要职责 |
| --- | --- |
| `auth.js` | 验证码、登录登出、会话检查、改密码、GitHub OAuth 关联。 |
| `stream.js` | 检测、频道增删改、批量检测、文本抓取、FCC。 |
| `config.js` / `settings` 相关逻辑 | UDPXY、代理、FCC、台标、分组、EPG 与应用设置。 |
| `export.js` | TXT、M3U、JSON、TVBox、Xtream 导出与 Token 边界。 |
| `catchup.js` / `epg.js` | 回看地址推导与预览、节目单查询 / 刷新。 |
| `proxy.js` | mpegts / HLS 代理转发，供播放器链路使用。 |
| `persist.js` / `webdav.js` | SQLite 快照、历史备份与 WebDAV 远程备份。旧版 JSON 的替换式导入由 `system.js` 的 `/system/import-legacy` 提供。 |
| `contributions.js` | GitHub 关联状态、将规则贡献发送到规则仓库并保留记录。 |
| `replay-rules.js`（system 路由） | 规则库、状态、选择、快照、回滚、命中统计。 |
| `logs.js` / `system.js` / `player.js` | 日志查询与 SSE、运行 / 存储信息、运维报告与开关、播放器日志。 |
| `cdn.js` | CDN 探测 / 管理相关接口。 |

### 服务（`src/services/`）

| 文件 | 主要职责 |
| --- | --- |
| `stream.js` | 探测编排、合并结果、持久化与状态维护。 |
| `export.js` | 按范围 / 协议 / 回看模板生成各格式订阅与兼容 API。 |
| `catchup.js` | 将频道线路与规则状态合成回看地址，输出 profile / play。 |
| `replay-rules.js` | 解析规则描述、匹配基础地址规则、渲染时间占位符。 |
| `replay-rules-state.js` | 当前选择、规则版本持久化、命中记录与批量跟踪、快照状态。 |
| `replay-rules-remote.js` | GitHub 规则库版本检查、规则贡献的远端请求。 |
| `epg.js` | 节目单抓取、查询与缓存。 |
| `cdn-manager.js` | CDN 线路探测与状态管理。 |
| `module-health.js` / `ops-observability.js` | 模块健康、域指标、运维诊断。 |

### 中间件、存储与工具

- `src/middleware/governance.js`：`apiSuccess` / `apiFail` 响应规范、请求 ID、治理与观测挂载。
- `src/storage/`：统一存储入口、SQLite 模式选择、配置 / 频道读取适配。
- `src/config/`：运行配置入口。
- `src/utils/`：日志脱敏 `log-mask.js`、文件辅助，以及门禁、合同测试、冒烟测试和治理报告脚本。

## 前端模块

页面为原生 HTML / CSS / JavaScript，静态资源由 Express 直接提供；**修改前端无需单独的构建步骤**（Node 内置依赖 `node_modules` 已随镜像 / 安装就绪）。

- 公共导航、主题切换与交互样式共享 `css/`、`js/bootstrap.js` 等入口。
- 首页检测逻辑、范围生成、输入解析位于 `js/` 及 `js/results/` 等目录；结果渲染与交互拆分为 `result-renderer.js`、`unified-settings.js` 等模块。
- 播放器在需要时才动态加载 HLS / mpegts 等库，具备直链、频道列表、EPG、回看与移动端抽屉布局。
- 修改页面时同时回归登录态、浅色 / 深色主题、移动端布局与真实浏览器控制台错误；文档站的主题与前端工作台样式互不共用。

## 规则与数据

- `rules/1.0.0/replay_base_rules.json`：基础地址规则。
- `rules/1.0.0/time_placeholder_rules.json`：时间格式、变量、别名与模板。
- `rules/rules.json`：当前可用规则版本、发布时间与下载地址。
- `data/`：SQLite 数据库、WAL 文件、快照备份、日志、密钥与配置；真实用户数据**不入库**。数据恢复与迁移见[运维与排错](/guide/operations)。

## 部署与 CI

| 文件 | 作用 |
| --- | --- |
| `Dockerfile` | Node 22 Alpine，安装 ffmpeg / tini 等运行依赖，复制应用与规则，以非 root 用户 `node` 运行，暴露 3000。 |
| `docker-compose.yml` | 默认 Compose：GHCR 镜像、Linux host 网络、数据与 `.git` 挂载，用于界面版本检查。 |
| `docker-compose-dev.yml` / `docker-compose.dockerhub.yml` | 开发与 Docker Hub 镜像的 compose 变体。 |
| `.github/workflows/docker-image.yml` | 构建 / 发布容器镜像。 |
| `.github/workflows/release-on-tag.yml` | 标签发布的构建与发布资产流程。 |
| `.github/workflows/docs.yml` | 构建 VitePress 并通过 GitHub Pages 发布 `docs/.vitepress/dist`。 |
| `.github/workflows/rules-doc.yml` / `issue_notify.yml` / `service-quality-gate.yml` | 规则文档 / 贡献通知 / 服务门禁等维护流程。 |

## 本地开发与常用命令

```bash
npm ci                    # 按 package-lock 安装依赖
npm start                 # 启动服务（默认 3000）
npm run build:qier        # 生成前端样式构建产物（如修改相关源码）
npm run gate:services     # 服务门禁
npm run test:ops-observability
npm run docs:dev          # VitePress 本地开发
npm run docs:build        # 构建文档到 docs/.vitepress/dist
npm run docs:preview      # 预览已构建文档
```

后端开发可用 `npm run dev`（nodemon，入口仍为 `src/index.js`）；生产环境用 `npm start`。文档站发布到自定义域名 `https://channel-sentinel.top/`，默认构建基路径为 `/`；如部署到不带自定义域名的 GitHub Project Pages 镜像，可用 `DOCS_BASE=/channel-sentinel/` 覆盖。CI 文档构建使用 Node 20，建议本地使用 Node 18+；Docker 运行环境提供 Node 22 与 ffmpeg。

## 参与改动时

1. 先读[规则格式](/replay-rules/format)与相关 API 当前字段，不把旧手册中的 `config.json`、`/api/check` 等示例当作真实契约。
2. 后端修改关注 `apiSuccess` / `apiFail`、登录边界、错误脱敏与请求 ID；涉及导出 / 回放同时回归脚本测试与真实输出。
3. 文档或主题修改运行 `npm run docs:build`；新增链接使用真实路径，截图脱敏且不提交个人数据库 / Cookie。
4. 提交前检查 `git status`，只纳入代码、规则、文档与必要资源；许可证与隐私责任见根目录 `LICENSE` 和 [WIKI](/WIKI#法务与安全)。
