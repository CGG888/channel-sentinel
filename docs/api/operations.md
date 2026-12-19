# 配置、持久化、规则与运维

本页汇总管理类接口，实际路由位于 `src/routes/config.js`、`persist.js`、`webdav.js`、`logs.js`、`system.js`、`player.js`、`cdn.js`。路径省略统一前缀 `/api`。

::: warning 管理接口不是稳定的公开 API
这些端点主要服务于内置管理界面，字段与返回结构会随版本和界面一起演进。除下文特别说明的放行规则外，请携带有效登录 Cookie。调用修改类接口前先备份；不要把它们直接暴露到公网。
:::

## 配置与设置

| 方法与路径 | 作用 |
| --- | --- |
| `GET /config/logo-templates`、`POST /config/logo-templates` | 读取 / 保存台标模板。 |
| `GET /logo` | 获取台标图片或台标相关响应，由界面传入名称、范围等参数。 |
| `GET /config/fcc-servers`、`POST /config/fcc-servers` | 读取 / 保存 FCC 服务器配置。 |
| `GET /config/udpxy-servers`、`POST /config/udpxy-servers` | 读取 / 保存 UDPXY / rtp2httpd 服务器配置。 |
| `GET /config/group-titles`、`POST /config/group-titles` | 读取 / 保存分组标题。 |
| `GET /config/group-rules`、`POST /config/group-rules` | 读取 / 保存分组规则。 |
| `GET /settings` | 读取聚合设置，供设置页面初始化。 |
| `POST /settings/update` | 更新界面提交的设置字段。 |
| `POST /settings/rename-group` | 重命名分组。 |
| `GET /config/proxies`、`POST /config/proxies` | 读取 / 保存组播、单播等代理服务器配置。 |
| `GET /config/app-settings`、`POST /config/app-settings` | 读取 / 保存应用级设置，包括对外导出相关选项。 |
| `GET /config/epg-sources`、`POST /config/epg-sources` | 读取 / 保存内网、外网 EPG 源配置。 |

字段会随前端版本扩展。修改前可从对应 `GET` 读取当前结构或先备份；不要把整个设置对象当作跨版本稳定接口。

### CDN 相关

| 方法与路径 | 作用 |
| --- | --- |
| `GET /cdn/list` | 获取 CDN 列表及检测结果。 |
| `POST /cdn/test` | 重新检测所有 CDN。 |
| `POST /cdn/custom`、`DELETE /cdn/custom` | 添加 / 删除自定义 CDN。 |
| `PUT /cdn/settings` | 更新 CDN 设置。 |
| `GET /cdn/selected` | 获取当前选中的 CDN，主要供内部使用。 |

## 备份与旧版数据

数据默认位于 `data/channel_sentinel.db`，运行中可能存在 WAL / SHM 伴随文件。不要只复制主文件来代替一致性备份；优先使用界面的 SQLite 备份 / 恢复流程。恢复会覆盖业务数据，操作前保留当前数据库的额外副本。

以下路由均位于 `src/routes/persist.js`：

| 方法与路径 | 作用 |
| --- | --- |
| `POST /save`、`POST /load`、`POST /delete` | 旧版 JSON 配置的保存、加载与删除入口。 |
| `GET /list`、`POST /load-version`、`POST /delete-version` | 列出历史版本、加载指定版本、删除指定版本。 |
| `GET /backups`、`POST /load-backup` | 列出旧版备份、加载旧版备份。 |
| `POST /preview-backup` | 预览备份内容，供恢复前核对。 |
| `POST /restore-backup`、`POST /delete-backup` | 恢复 / 删除旧版备份。 |
| `POST /sqlite-backup` | 触发 SQLite 备份。下载或管理具体备份时还需结合界面实际请求与返回。 |
| `GET /sqlite-backups` | 列出 SQLite 备份。 |

旧版 JSON 迁移与存储诊断另有以下入口（`src/routes/system.js`）：

| 方法与路径 | 作用 |
| --- | --- |
| `GET /system/storage-status` | 当前存储模式、可用性等状态。 |
| `GET /system/storage-metrics` | 存储指标。 |
| `POST /system/storage-repair` | 受控的存储修复入口；执行前先备份。 |
| `POST /system/import-legacy` | 请求体 `{ sourceDir }`，从该目录（省略时为当前 `data/`）读取 v1 JSON 并写入 SQLite。**这是替换式迁移**：`streams` 与 `appSettings` 会先清表再写入，其他已映射配置列表也被源文件替换；缺少的文件可能用空值覆盖目标。仅在已备份的隔离新实例上执行。详见[数据与运维](/guide/operations#从-v1-旧版-json-导入)。 |

## WebDAV 远程备份

WebDAV 相关路由位于 `src/routes/webdav.js`，用于把快照上传到你自己的 WebDAV 服务，不是实时双向同步。该模块只注册了以下动作路由，没有单独的 `GET/POST /api/webdav/config`；配置的读写走应用设置或界面提交。

| 方法与路径 | 作用 |
| --- | --- |
| `POST /webdav/test` | 测试 WebDAV 连接。 |
| `POST /webdav/backup` | 上传当前数据库快照到已配置的 WebDAV。 |
| `POST /webdav/list` | 列出远端备份。 |
| `POST /webdav/delete` | 删除指定的远端备份。 |
| `POST /webdav/restore` | 从远端备份恢复。 |

WebDAV 密码属于敏感凭据，不要写入日志、截图或仓库。若更换服务器或撤销访问权限，记得检查远端仍保留的备份文件。

## 回放规则

规则接口分成两组，注意实际路径前缀不同：规则库远程更新与库信息使用 `/replay-rules/*`；当前状态、选择与快照使用 `/system/replay-rules/*`。字段与工作流见[回放规则](/replay-rules/)。

| 方法与路径 | 作用 |
| --- | --- |
| `GET /replay-rules/check-update` | 检查 GitHub 规则仓库是否有更新。 |
| `POST /replay-rules/apply-remote` | 应用指定的远程规则版本。 |
| `GET /replay-rules/library` | 获取规则库版本等信息。 |
| `GET /system/replay-rules/status` | 当前生效规则与状态。 |
| `GET /system/replay-rules/catalog` | 可用基础规则、时间格式等目录。 |
| `GET /system/replay-rules/selection`、`POST /system/replay-rules/selection` | 读取 / 保存当前选择的规则。 |
| `GET /system/replay-rules/hits` | 规则命中与调试记录。 |
| `GET /system/replay-rules/snapshots` | 列出快照。 |
| `POST /system/replay-rules/snapshot` | 创建当前规则状态快照。 |
| `POST /system/replay-rules/rollback` | 回滚到指定快照。 |

规则状态持久化在 SQLite，并影响后续回看推导与带回看参数的 M3U 导出。升级或应用远程规则前先创建快照，出现问题时可快速回到已知良好的组合。

## 日志、观测与诊断

实际日志接口位于 `src/routes/logs.js`：

| 方法与路径 | 作用 |
| --- | --- |
| `GET /logs/files` | 列出日志文件。 |
| `GET /logs/download` | 下载日志文件。 |
| `GET /logs/tail` | 读取日志尾部内容。 |
| `GET /logs/level`、`POST /logs/level` | 读取 / 设置当前日志级别。 |
| `GET /logs/domain-metrics` | 域指标。 |
| `GET /logs/module-health` | 模块健康信息。 |
| `GET /logs/stream` | Server-Sent Events（SSE）实时日志流。 |
| `POST /player/log` | 播放器上报诊断日志，用于播放链路排错。 |

系统观测接口使用 `/system/ops/*`，不是 `/system/ops/overview` 等未注册路径：

| 方法与路径 | 作用 |
| --- | --- |
| `GET /system/ops/dashboard` | 运维仪表盘数据。 |
| `GET /system/ops/sop` | SOP 指引数据。 |
| `GET /system/ops/low-frequency-governance` | 低频治理数据。 |
| `POST /system/ops/incident` | 登记事件。 |
| `POST /system/ops/incident/:id/resolve` | 标记指定事件已解决。 |

日志可能包含访问地址、错误堆栈与配置摘要。提交问题时请脱敏；SSE 是长连接，反向代理需关闭缓冲。

## 系统维护

| 方法与路径 | 作用 |
| --- | --- |
| `GET /system/info` | 运行信息，登录中间件放行，可用来确认服务已启动与读取版本。 |
| `POST /system/update` | 触发源码更新流程，来源为配置的 GitHub 仓库。 |

`POST /system/update` 不是对所有部署形态都可用：容器镜像通常应更新镜像 tag 并重建，源码方式可走脚本或界面。存在未提交修改时不要强行覆盖，更新前先备份并查看界面提示。
