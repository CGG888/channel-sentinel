# 数据、备份与更新

## 数据目录

从 2.0.0 起，SQLite 是唯一的主数据存储。默认目录是运行目录下的 `data/`，在官方镜像中为 `/app/data`。核心内容包括：

| 路径 / 项目 | 作用 |
| --- | --- |
| `data/channel_sentinel.db` | 主数据库：频道、用户、设置、台标模板、代理、FCC、UDPXY、分组规则、EPG 源、贡献记录等。 |
| `data/.secret_key`（或同类密钥文件） | 配置加密所需的本地密钥；与数据库一起备份，但绝不能公开。 |
| `data/channel_sentinel-YYYYMMDD-HHMMSS.db` | 应用创建的历史数据库备份。 |
| `data/logs/` | 按日期滚动的应用日志。 |
| `data/logos/`、`data/epg/`、`data/rules_backups/` 等 | 台标缓存、EPG 缓存与规则快照等运行时资料。 |

`channel_sentinel.db-wal`、`-shm` 是 SQLite WAL 辅助文件。不要在服务运行中直接复制单个 `.db` 文件当作可靠备份，应使用应用的备份功能；完整迁移时可停服务后归档整个 `data/`。

::: danger 不要提交运行时数据
`data/` 可能包含运营网内部地址、WebDAV 与导出凭据、频道库及密钥。它应留在 `.gitignore` 中，不要打进镜像、打包给他人或作为问题附件上传。公开问题前先脱敏日志与截图。
:::

## 版本快照与数据库恢复

在结果页 / 数据库管理区域可以：

1. **备份数据库**：创建带时间戳的 SQLite 快照，不改动当前数据。
2. **选择历史版本**：从备份列表选择要恢复的数据库文件。
3. **预览**：恢复前预览备份中的频道 / 配置概况，确认选择正确。
4. **确认恢复**：必须显式确认；应用从备份恢复主库。
5. **删除备份**：只删除指定历史备份，不删除主库。

对应 API 位于 `/api/persist/` 下：`POST /sqlite-backup`、`GET /sqlite-backups`、`GET /backups`、`POST /preview-backup`、`POST /restore-backup`、`POST /delete-backup`。例如备份与列表：

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/persist/sqlite-backup
curl -b cookies.txt http://localhost:3000/api/persist/sqlite-backups
```

恢复属于破坏性操作，请先为当前状态再做一次备份。`/api/persist/load-version`、`/delete-version` 与 `type=json` 等旧接口是 v1 JSON 兼容路径；SQLite 主模式会拒绝用它们加载 / 删除 JSON 版本。

## WebDAV 远程备份

在应用设置中配置 WebDAV 地址、账号、密码、根目录及证书校验策略后，可通过设置界面或 API 操作：

- `POST /api/webdav/test`：测试连通性与认证；
- `POST /api/webdav/backup`：按层级目录上传 SQLite 数据库备份；未成功上传任何文件会返回失败；
- `POST /api/webdav/list`：列出远端备份，用于选择恢复来源；
- `POST /api/webdav/restore`：下载所选备份并恢复 SQLite；
- `POST /api/webdav/delete`：删除远端指定备份。

建议使用专用、最小权限的 WebDAV 账号与 HTTPS。自签证书仅在你信任的内网使用「忽略证书校验」，不要对公网地址关闭校验。

## 从 v1 旧版 JSON 导入

旧版把数据保存在 JSON 文件（如 `streams.json`、`app_settings.json`）。v2 保留了对旧目录的导入能力，但它是**替换式迁移，不是合并**。

1. 先为当前实例单独做一份可验证的 SQLite 备份或完整 `data/` 归档。不要把旧导入当成“增量追加”。
2. 在隔离的新实例 / 新数据目录上迁移。将旧版 JSON 文件放到新实例可读取的位置：可放入其 `data/`，或在导入界面填写旧目录**在服务端进程视角下**可访问的绝对路径（容器内路径与宿主机不同）。
3. 打开「设置 → 应用设置 → 旧数据导入」，确认后执行。接口要求源目录中至少有一份含频道的 `streams.json`，否则会拒绝导入。
4. 查看各类数据的导入数量，重启服务并抽查频道、代理、分组、EPG、台标等，再决定是否切换流量。

后端读取旧目录的 `streams.json`、`app_settings.json`、`logo_templates.json`、`fcc_servers.json`、`udpxy_servers.json`、`group_titles.json`、`group_rules.json`、`epg_sources.json`、`proxy_servers.json` 与 `users.json`，再调用 `syncAll` 写入 SQLite。写入频道和 `appSettings` 时会先清空对应表再插入源数据；其余已映射的配置列表也按源文件替换。**旧目录缺少某个 JSON 文件时，相应数据可能使用空列表 / 默认值，从而清掉目标实例中原有的该类配置。** 因此不要在当前生产库上直接试验，也不要为了“补齐几个频道”而重复执行导入。

旧版 `streams[].raw` 字段不会作为 SQLite 列保留；导入不会删除源目录里的旧文件。对于全新空库，启动时也可能从存在的旧文件回填。确认迁移成功前不要清理任何一份旧数据。

## 日志与观测

导航或访问 `/logs.html` 打开日志中心（需登录）。它提供：

- 基于 SSE 的实时日志流，可按级别、模块、关键字筛选，支持暂停 / 继续 / 清屏与自动滚动；
- 历史日志文件列表、在线查看与下载；
- 日志级别的读取与设置（含保留策略）；
- 域指标、模块健康、流事件、规则命中 / 快照 / 目录等观测接口。

常见接口：`GET /api/logs/stream`、`GET /api/logs/files`、`GET /api/logs/download?file=...`、`GET|POST /api/logs/level`、`GET /api/logs/domain-metrics`、`GET /api/logs/module-health`。反向代理必须关闭 `/api/logs/stream` 的缓冲并允许长连接。

## 更新与回滚

### Docker（推荐）

```bash
docker compose pull
docker compose up -d
```

更新前先备份 `data/` 或创建 SQLite 快照；回滚时把镜像固定回旧版本 tag，再使用匹配的数据库备份恢复。不要用更新后的库直接给旧镜像写入。

### 源码

```bash
git fetch --tags
git checkout <release-tag-or-main>
npm ci
# 重启你的 Node 进程或 systemd 服务
```

应用的更新面板可检查新版本，源码部署时也提供面向 release tag 的更新入口；它会处理本地改动并提示手动重启。生产服务器若存在未提交修改，优先手工备份后按上面的步骤更新，不依赖自动 stash。

## 安全边界

- **管理后台**：登录采用图形验证码与 HttpOnly Cookie，默认 `admin / admin` 仅用于首次进入，必须修改。把管理入口放在可信网络或带额外认证的 HTTPS 反向代理之后。
- **路由保护不是全站一刀切**：登录中间件保护大部分 `/api`，但按设计放行登录、验证码、认证检查、系统信息等入口，并且导出、代理、配置、持久化等前缀存在各自的服务层鉴权或独立令牌 / 权限契约。不要把「隐藏页面」当作唯一安全措施。
- **外网导出 Token**：只保护 `external` 导出；内网 scope 不校验该 Token。使用高熵随机值，不在公共日志贴出带 Token 的完整 URL。
- **凭据存储**：WebDAV 密码、GitHub 关联令牌等敏感设置会加密保存，密钥本地生成。备份 `data/` 等同于备份这些秘密。
- **出网最小化**：关闭不用的 WebDAV / 规则更新 / 贡献功能；不要把调试日志或数据库附件发到公开 issue。
- **升级前备份**：数据库与 `data/` 是自托管资产，任何批量删除、恢复、升级前都先留一份可验证的备份。
