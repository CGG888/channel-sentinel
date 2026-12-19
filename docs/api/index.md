# API 参考

频道哨兵的后端是 Express 应用，Web 工作台、播放器、日志中心与外部订阅链接使用同一组 HTTP 接口。本参考面向脚本、集成与排错，内容以当前仓库 `src/routes/` 为准。

## 基础约定

- **Base URL**：`http://localhost:3000/api`（端口由 `PORT` 决定）。
- **请求体**：JSON 接口使用 `Content-Type: application/json`；文件上传、导出、代理、SSE 等除外。
- **成功响应**：通常为 JSON 对象并包含 `success: true`，业务字段与它同级，例如 `{"success":true,"count":2,"streams":[]}`。
- **失败响应**：通常为 `{"success":false,"message":"…"}`，HTTP 状态码表示分类（400 参数、401 未认证、403 禁止 / Token、404 不存在、500 服务端错误）。部分旧路由直接返回 `res.json` 或纯文本。
- **请求追踪**：响应头 `X-Request-Id` 可标识请求；也可传入 `X-Request-Id` / `X-Trace-Id`，便于在日志中心检索。
- **敏感信息**：不要记录密码、验证码、Cookie、导出 Token、WebDAV 密码或带真实地址的响应。

## 鉴权：先读这一节

登录后浏览器持有的是 HttpOnly Cookie，不是一个需要手工放到 `Authorization` 的普通会话 Token。脚本可用 Cookie jar：

```bash
# 1. 保存验证码 Cookie 与图片，人工识别验证码
curl -c cookies.txt http://localhost:3000/api/captcha -o captcha.svg

# 2. 用同一个 Cookie jar 登录（把示例值换成真实账号与验证码）
curl -b cookies.txt -c cookies.txt -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your-password","captcha":"AB12"}' \
  http://localhost:3000/api/login

# 3. 携带登录会话访问受保护接口
curl -b cookies.txt http://localhost:3000/api/streams
```

以下边界来自实际中间件与路由配置：

| 范围 | 行为 |
| --- | --- |
| `POST /api/login`、`GET /api/captcha`、`GET /api/auth/check`、`GET /api/system/info` 等 | 登录中间件放行，分别用于登录、刷新验证码、检查会话与读取公开运行信息。 |
| `/api/export/*`、`/api/proxy/*`、`/api/config/*`、`/api/persist*` | **登录中间件放行这些前缀**，由下游路由或独立契约处理访问。外网导出使用 `enableToken` + `securityToken` 校验；不要把存在登录页当作这些接口唯一的访问控制。 |
| 其他 `/api/*` | 通常要求有效登录 Cookie，否则返回 HTTP 401，`apiFail` 包装的 `success:false`。 |
| 业务页面 `/`、`/results`、`/player.html`、`/logs.html` 等 | 未登录时重定向到 `/login.html?redirect=…`。 |

::: danger 不要把“有 Token 选项”误认为全站安全
请把管理后台和内部地址放在可信网络或强制认证的 HTTPS 反向代理之后。外网导出 Token 只覆盖 `scope=external` 的导出，不是通用 API Key。详见[部署与安全](/guide/operations#安全边界)。
:::

## 接口地图

| 主题 | 方法与路径 | 说明 |
| --- | --- | --- |
| 会话 | `GET /captcha`、`POST /login`、`POST /logout`、`GET /auth/check`、`POST /auth/update` | 图形验证码、登录 / 登出、会话检查、修改账号密码。 |
| 系统 | `GET /system/info`、`GET /system/storage-status`、`GET /system/storage-metrics`、`POST /system/update` | 公开运行信息、存储状态 / 指标与源码更新入口。 |
| 频道 | `POST /check-stream`、`/check-http-stream`、`/check-streams-batch`；`GET /streams` 等 | ffprobe 探测、查询、编辑、删除与 FCC。 |
| 配置 | `/config/*`、`/settings`、`/settings/update`、`/settings/rename-group`、`/logo`、`/cdn/*` | UDPXY、FCC、代理、台标模板、分组、EPG、应用设置与 CDN。 |
| 导出 | `GET /export/txt`、`/export/m3u`、`/export/json`、`/export/tvbox`、`/export/xtream` | 订阅与生态适配输出。 |
| 回看 / EPG | `GET /catchup/play`、`GET /catchup/profile`、`GET /epg/programs`、`POST /epg/refresh` | 规则推导、生成回看地址、节目单查询与刷新。 |
| 回放规则 | `/replay-rules/*`、`GET /system/replay-rules/*`、`POST /system/replay-rules/*` | 规则库更新、状态、选择、命中、快照与回滚。 |
| 备份 | `/persist/*`、`/webdav/*` | SQLite / 旧版 JSON 备份恢复、WebDAV 远程备份。 |
| 观测 | `/logs/*`、`/system/ops/*`、`POST /player/log` | 日志、域指标、模块健康与运维治理。 |
| 代理 | `GET /proxy/stream`、`GET /proxy/hls` | 内部转发入口，播放链路使用。 |

## 分主题文档

- [认证、会话与系统](/api/auth)
- [频道检测、EPG 与回看](/api/streams)
- [导出、Token 与直链](/api/export)
- [配置、持久化、规则与运维](/api/operations)

## 自动化建议

1. 先用 `/api/system/info` 探活，再用独立 Cookie jar 登录；不要把验证码流程做成高频自动尝试。
2. 探测与批量检测可能持续较久，给客户端设置足够的超时并避免无限并发；批量任务会占用 ffprobe 与上游转发资源。
3. 把导出接口当只读 HTTP 资源集成到播放器中；变更设置、恢复备份、删除频道、切换规则前先做快照。
4. 不确定字段时，以界面实际发出的请求与 `src/routes/` 源码为准；本页不虚构 OpenAPI 中不存在的字段。
