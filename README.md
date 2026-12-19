<div align="center">

<img src="docs/public/logo.png" alt="频道哨兵 Channel Sentinel" width="112" />

# 频道哨兵 · Channel Sentinel

**让每一路信号，都心中有数。**

开源自托管的 IPTV 工作台：从组播 / 单播批量体检、频道整理，到直播、EPG、回放规则，再到多格式订阅导出，把分散的频道信号收进一个清晰的界面。

[![Release](https://img.shields.io/github/v/release/cgg888/channel-sentinel?sort=semver&color=2dd4bf)](https://github.com/CGG888/channel-sentinel/releases)
[![MIT License](https://img.shields.io/badge/license-MIT-2dd4bf.svg)](LICENSE)
[![Docker Image](https://img.shields.io/badge/GHCR-ghcr.io%2Fcgg888%2Fchannel-sentinel-2496ed?logo=docker&logoColor=white)](https://github.com/CGG888/channel-sentinel/pkgs/container/channel-sentinel)
[![Docs](https://img.shields.io/badge/docs-在线文档-60a5fa)](https://cgg888.github.io/channel-sentinel/)

[在线文档](https://cgg888.github.io/channel-sentinel/) · [部署安装](docs/guide/installation.md) · [快速开始](docs/guide/quickstart.md) · [使用手册](docs/guide/usage.md) · [API 参考](docs/api/index.md) · [更新日志](docs/CHANGELOG.md)

</div>

![频道哨兵检测结果工作台](docs/public/screenshots/results.webp)

## 它解决什么问题

频道多了以后，真正费时的不是播放，而是维护：地址散落在 TXT、M3U 和浏览器书签里；组播能不能用要看运营网里的转发服务；内网能看的台换到外网又打不开；回看地址每家运营商都有自己的参数格式。

频道哨兵把这条链路放进一个可自托管的 Web 应用：**批量体检 → 整理频道 → 播放与回看 → 生成订阅**。你的频道库、设置和备份保存在自己的机器上，不需要云端账号。

## 核心能力

| 能力 | 说明 |
| --- | --- |
| 批量体检 | 用 ffprobe 检测组播 / 单播源，记录在线状态、分辨率、帧率与编码；同源再次检测不覆盖人工维护的名称、分组和台标。 |
| 组播与单播 | 支持 TXT、M3U 批量导入；组播可生成 CIDR 与 IP + 端口范围，也可一键生成待检列表。 |
| 内网 / 外网两套视图 | 为 UDPXY、rtp2httpd、FCC 时移服务器及各类代理配置基址；同一份频道库按访问场景改写地址。 |
| 回放规则引擎 | 将「回放基础地址」与「时间占位符」解耦；内置规则支持按省份、运营商、协议与路径匹配，可更新、创建快照与回滚。 |
| 直播与 EPG | mpegts.js 播放经 UDPXY / rtp2httpd 转发的组播，hls.js 播放 HLS；内置播放器展示频道、节目单、回看与线路切换。 |
| 多格式分发 | 生成 TXT、M3U、JSON，并提供 TVBox、Xtream 风格接口；在线状态、内外网范围、协议、回看格式与台标均可带入导出。 |
| 自托管与备份 | 登录与图形验证码、外网导出可选 Token、SQLite 主库、数据库快照、历史数据导入与 WebDAV 远程备份。 |

## 界面一览

<p align="center">
  <img src="docs/public/screenshots/detection.webp" alt="检测配置" width="49%" />
  <img src="docs/public/screenshots/player.webp" alt="直播播放器与 EPG" width="49%" />
</p>
<p align="center">
  <img src="docs/public/screenshots/rules.webp" alt="回放规则中心" width="49%" />
  <img src="docs/public/screenshots/export.webp" alt="播放器直链接口" width="49%" />
</p>

> 截图来自实际界面；频道名称、计数与地址仅用于展示，仓库不附带任何可用源或订阅。

## 快速开始

### Docker（推荐）

仓库提供面向 Linux 的 Compose 配置，使用 `host` 网络模式，让容器可以直接访问运营网中的 UDPXY / rtp2httpd，并把数据保存在宿主机 `./data`：

```bash
docker compose up -d
```

也可以直接运行 GHCR 镜像：

```bash
docker run -d --name channel-sentinel \
  --network host \
  -e TZ=Asia/Shanghai -e PORT=3000 \
  -v "$(pwd)/data:/app/data" \
  --restart unless-stopped \
  ghcr.io/cgg888/channel-sentinel:latest
```

启动后打开 <http://localhost:3000>，使用默认账号 `admin` / `admin` 登录，然后**立即修改密码**。容器内已包含 ffmpeg 与 ffprobe。

### Node.js 本地运行

需要 Node.js 18+、可用的 `ffprobe`（随 ffmpeg 安装，并加入 `PATH`；自动更新还需要 `git`）。

```bash
npm ci
npm start
```

默认监听 `3000`。要换端口：Linux / macOS 使用 `PORT=3001 npm start`，Windows PowerShell 使用 `$env:PORT=3001; npm start`。

首次启动会在仓库下的 `data/` 创建 SQLite 数据库。`data/` 同时保存密钥、日志、台标缓存和规则快照，**不要提交或公开这个目录**。

## 从一次检测到一条播放链接

1. **准备网络**：确认服务器能访问运营网里的 UDPXY / rtp2httpd（例如 `http://<host>:<port>/rtp/<组播地址>:<端口>`），这是播放和检测组播源的前提。
2. **录入并检测**：在首页选择或新增转发服务器，粘贴地址或上传 TXT / M3U；组播范围支持 `IP:端口范围`，点击检测后等待 ffprobe 返回状态、分辨率、帧率与编码。
3. **整理频道**：在结果页筛选、搜索、编辑频道元数据，配置分组规则、台标模板与节目单源。
4. **播放、回看与分发**：在播放器中观看或回看；打开「播放器直链接口」，选择内外网、在线状态、协议与回看格式，复制 M3U / TXT / JSON / TVBox / Xtream 链接给外部播放器或订阅工具。

更完整的操作说明见[使用手册](https://cgg888.github.io/channel-sentinel/guide/usage)、[播放与导出](https://cgg888.github.io/channel-sentinel/guide/playback-export)、[部署安装](https://cgg888.github.io/channel-sentinel/guide/installation)。

## 回放规则

内置规则库 `1.0.0` 包含两类规则：

- **回放基础地址规则**：从直播地址推导回放基址；默认以内网单播直播地址为基线，仅对命中规则的省份 / 运营商 / 协议 / 路径执行改写。可手动覆盖单条频道的回放基址。
- **时间占位符规则**：把起止时间渲染成 `ku9`、`mytv`、`playseek`、`iso8601`、`npt`、`rtsp_range`、`unix_s`、`unix_ms` 等格式；共 15 种格式模板，支持导出别名与多协议约束。

规则文件位于 [`rules/1.0.0/`](rules/1.0.0)，格式、匹配流程与贡献方式见[回放规则文档](https://cgg888.github.io/channel-sentinel/replay-rules/)。

## 项目结构

```text
channel-sentinel/
├── src/
│   ├── index.js            Express 入口、鉴权中间件与静态资源挂载
│   ├── routes/             认证、频道、配置、导出、回放、备份等 HTTP 路由
│   ├── services/           ffprobe 检测、地址拼接、EPG、回放规则、WebDAV 等业务
│   ├── storage/            SQLite 访问层
│   ├── core/ config/       配置、日志与通用基础设施
│   └── utils/              契约测试、服务门禁与运维报告脚本
├── public/                 Web 工作台、播放器、样式与前端脚本
├── rules/                  版本化回放规则与目录
├── docs/                   VitePress 文档站（内容与主题均在 docs 内）
├── data/                   运行时数据（不应提交）
└── .github/workflows/      文档部署、镜像构建、发布与质量门禁
```

技术栈：Node.js、Express、SQLite、ffprobe、mpegts.js、hls.js、Sharp、VitePress。前端为无需构建即可运行的静态页面；文档由 VitePress 构建。详细说明见[项目结构](https://cgg888.github.io/channel-sentinel/PROJECT_STRUCTURE)。

## 质量检查与文档开发

```bash
# 服务与契约测试（不会替你启动业务服务）
npm run test:stream-service
npm run test:auth-service
npm run test:contract:export-proxy

# 文档本地预览（默认 http://localhost:5173/）
npm run docs:dev
npm run docs:build
```

文档生产构建默认使用 `/` 作为 base，以匹配自定义域名 [channel-sentinel.top](https://channel-sentinel.top/)。如需在没有自定义域名的 GitHub Project Pages 镜像上部署，可在构建时设置 `DOCS_BASE=/channel-sentinel/`。部署工作流位于 [`.github/workflows/docs.yml`](.github/workflows/docs.yml)。

## 更新、备份与升级

- **源码部署**：拉取最新 `main` 或 Release tag，重新执行 `npm ci` 并重启进程。应用也提供更新检查与源码仓库内更新入口，Docker 部署请拉取新镜像。
- **Docker 部署**：先备份 `data/`，再 `docker compose pull && docker compose up -d`。
- **版本备份**：结果页的数据库备份会生成 SQLite 快照；恢复前可在界面预览，确认后恢复。详细步骤见[数据与运维](https://cgg888.github.io/channel-sentinel/guide/operations)。
- **v1 → v2**：从 2.0.0 起主存储为 SQLite；升级后可通过内置「旧数据导入」迁移旧版 JSON 数据。

## 使用须知与免责声明

频道哨兵是一套开源自托管的 IPTV **检测与管理工具**，本身不提供、不托管、不推荐任何直播源、回看源、EPG 服务或订阅内容。仓库中的示例、截图与测试数据仅用于功能展示，不代表内置可用资源。

你需要自行准备合法合规的组播 / 单播信号、转发服务与网络环境，并遵守所在地法律法规及服务条款。对于第三方播放器、TVBox / Xtream 兼容性及上游是否提供回看，本项目不作保证。因使用本项目造成的任何直接或间接损失，作者与贡献者不承担责任。

欢迎提交问题、改进文档或通过界面贡献回放规则。项目基于 [MIT License](LICENSE) 开源。

<div align="center">

**下一路好频道，现在开始守护。**

</div>
