# 部署安装

## 准备什么

| 项目 | 要求 |
| --- | --- |
| 运行环境 | 推荐 Docker（Linux 主机）；也可以直接用 Node.js 18+ 运行。官方镜像基于 `node:22-alpine`。 |
| 探测依赖 | `ffprobe` 必须在 `PATH` 中；官方镜像已安装 ffmpeg / ffprobe。 |
| 网络 | 运行频道哨兵的机器或容器能访问上游单播地址、EPG 源，以及你把地址转换成 HTTP 的 UDPXY / rtp2httpd 等服务。 |
| 浏览器 | 较新的 Chrome / Edge；播放 HEVC、AC-3 等编码还取决于系统解码器。 |
| 数据目录 | 需要一个可写的 `data/`，保存数据库、密钥、日志、台标缓存与规则快照。 |

::: warning 它不会替你提供组播网络
`rtp://`、`udp://` 地址通常不能在普通浏览器里直接播放。请先准备好转发服务或运营网网关，确保类似 `http://<转发服务>:<端口>/rtp/<组播地址>:<端口>` 的地址可达。本项目不包含该转发服务。
:::

## 方式一：Docker Compose

仓库根目录的 [`docker-compose.yml`](https://github.com/CGG888/channel-sentinel/blob/main/docker-compose.yml) 使用 GHCR 镜像、`host` 网络，并挂载数据目录与 `.git`：

```bash
git clone https://github.com/CGG888/channel-sentinel.git
cd channel-sentinel
docker compose up -d
```

访问 `http://<服务器地址>:3000`。查看日志用 `docker logs -f channel-sentinel`。

::: tip 关于 host 网络
`host` 模式让容器直接复用宿主机网络，便于发现并访问运营网内的组播转发服务与回看源，宿主机端口就是容器端口。Docker Desktop 对 host 网络的支持因版本和平台而异；Windows / macOS 上如果无法使用，可改用本地 Node.js，或在 Linux 虚拟机 / 宿主机运行。
:::

### 不想克隆仓库？

```bash
docker run -d --name channel-sentinel \
  --network host \
  -e TZ=Asia/Shanghai -e PORT=3000 \
  -v /srv/channel-sentinel/data:/app/data \
  --restart unless-stopped \
  ghcr.io/cgg888/channel-sentinel:latest
```

- `/srv/channel-sentinel/data` 可换成你自己的绝对路径；目录需要对镜像内的 `node` 用户（通常 UID `1000`）可写。
- 镜像内应用目录是 `/app`，数据路径是 `/app/data`。
- 镜像也发布在 Docker Hub；需要固定版本时使用 Release 对应的 tag，而不是 `latest`。

## 方式二：本地 Node.js

1. 安装 Node.js 18 或更新版本（建议 22 LTS）与 Git。
2. 安装 ffmpeg，并确认终端里执行 `ffprobe -version` 有输出。Windows 请把 `ffprobe.exe` 所在目录加入 `PATH`。
3. 安装依赖并启动：

```bash
git clone https://github.com/CGG888/channel-sentinel.git
cd channel-sentinel
npm ci
npm start
```

默认监听 `0.0.0.0:3000`。换端口示例：

```powershell
# Windows PowerShell
$env:PORT=3001
npm start
```

```bash
# Linux / macOS
PORT=3001 npm start
```

开发时可用 `npm run dev`（nodemon）；生产环境建议用 systemd、PM2 或容器托管 `npm start`。

## 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | HTTP 监听端口。 |
| `TZ` | 镜像未指定时通常为 UTC | 推荐 `Asia/Shanghai`，影响容器日志等本地时间显示。 |
| `GITHUB_OAUTH_WORKER_URL` | `https://github-oauth.channel-sentinel.top` | 贡献规则与 GitHub 关联所使用的 OAuth Worker 地址；仅在使用贡献功能或自建 Worker 时需要调整。 |
| `NODE_ENV` | 未设置 | 镜像设为 `production`。 |

应用没有 `config.json` 或 `config.example.json`。运行时设置通过界面写入 SQLite；文档站的 `DOCS_BASE` 只影响 VitePress 构建，不影响业务服务。

## 首次启动与登录

1. 启动后打开 `http://localhost:3000`，未登录访问业务页面会跳转到登录页。
2. 默认账号和密码均为 `admin`，首次登录需要填写图形验证码（可点击刷新）。
3. 登录后立即在右上角用户菜单修改默认密码。
4. 到「设置 → 应用设置」确认内 / 外网基址、是否启用外网导出 Token、WebDAV 等。

首次运行会在项目根目录（镜像内为 `/app/data`）自动创建 `data/` 与数据库。不要手工创建空的 `channel_sentinel.db`；让应用初始化。

## 反向代理与 HTTPS

需要公网或跨网访问时，建议把频道哨兵放在 Nginx、Caddy 等反向代理之后并启用 HTTPS，同时限制来源 IP。Nginx 的基础示例：

```nginx
server {
    listen 443 ssl http2;
    server_name sentinel.example.com;

    # ssl_certificate / ssl_certificate_key 请按实际证书配置

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 日志中心的 SSE 实时流需要关闭缓冲
    location /api/logs/stream {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_buffering off;
        proxy_read_timeout 3600s;
    }
}
```

导出链接由应用按配置的主机基址生成；经反向代理外部访问时，请确保应用设置中的内外网基址与客户端实际可访问的域名一致。更多安全边界见[数据与运维](/guide/operations#安全边界)。

## 验证安装

```bash
# 系统信息接口无需登录，可用于确认进程已启动
curl http://localhost:3000/api/system/info
```

返回中包含版本与运行信息即可继续。随后阅读[快速开始](/guide/quickstart)。
