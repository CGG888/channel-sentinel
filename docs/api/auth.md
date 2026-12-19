# 认证、会话与系统

## 会话接口

### `GET /api/captcha`

生成一张新的图形验证码，返回 SVG 图片，并设置 HttpOnly 的 `captcha_id` Cookie（约 5 分钟有效）。浏览器中点击验证码图片即可刷新。调用方需保留 Cookie 才能在登录时关联答案。

### `POST /api/login`

请求体：

```json
{
  "username": "admin",
  "password": "your-password",
  "captcha": "图形验证码"
}
```

验证 Captcha、账号与密码。成功后设置 HttpOnly 的 `auth_token` 会话 Cookie（持久 Cookie，约十年有效）；后续请求由该 Cookie 鉴权。凭据或验证码错误时返回 `success:false` 与提示信息；该接口对业务失败使用 HTTP 200 JSON，不应只看状态码。

### `POST /api/logout`

清除认证 Cookie。随后访问受保护页面会重新跳转登录页。

### `GET /api/auth/check`

检查当前 Cookie 是否已登录。无需登录即可调用，用于前端决定跳转或渲染用户信息。

### `POST /api/auth/update`

修改当前账号密码：

```json
{
  "username": "admin",
  "password": "new-password",
  "oldPassword": "old-password"
}
```

需要有效登录会话；新密码满足的校验以服务端 `auth-service` 为准。修改后请妥善保存新凭据。

## 系统信息

### `GET /api/system/info`

登录中间件放行的系统接口，适合用来确认服务已启动与读取当前版本、运行状态等基础信息。不要依赖它获取任何秘密；它不返回配置中的密码或令牌。

### `GET /api/system/storage-status`

返回当前存储状态（SQLite 模式、可读 / 可写情况等）；存储指标、修复与旧数据导入见[持久化与运维](/api/operations)。

## GitHub 关联与规则贡献

贡献功能使用一个 GitHub OAuth Worker。默认地址为 `https://github-oauth.channel-sentinel.top`，部署者可通过环境变量 `GITHUB_OAUTH_WORKER_URL` 替换。关联的令牌加密保存在 SQLite 中。**不关联 GitHub 也可以使用检测、播放、导出、回放等本地功能。**

### `GET /api/auth/github/status`

返回关联状态。成功响应字段示意：

```json
{
  "success": true,
  "linked": false,
  "username": null,
  "linkedAt": null
}
```

已关联时 `linked:true`，并带 GitHub 用户名与关联时间。

### `GET /api/auth/github/begin`

开始 OAuth。可选查询参数 `redirect_uri` 指定完成后返回的页面（省略时使用 `http://localhost:3000`，部署在其他地址时应显式传入）。服务端生成随机 `state` 存入应用设置，然后返回 **HTTP 302** 到 Worker 的 `/oauth/begin?state=...&redirect_uri=...`。请在浏览器中跟随跳转；它不是返回 JSON `redirectUrl` 的接口。

### `GET /api/auth/github/callback`

Worker 完成授权后的回调，参数只有 `state`。应用向 Worker `/oauth/token` 换取关联结果，保存加密令牌、用户名、关联时间，返回 `{ linked: true, username }`。`state` 不匹配或不存在时关联失败。

### `DELETE /api/auth/github/disconnect`

清除本地关联信息与令牌，返回断开成功消息。之后提交贡献会得到未关联错误。

### 贡献相关接口

这些接口位于 `src/routes/contributions.js`，完整用法、请求字段与结果见[社区贡献](/replay-rules/community)：

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `POST` | `/api/replay-rules/contributions` | 向规则仓库 issue 提交一条回放规则贡献，并保存本地记录。 |
| `GET` | `/api/replay-rules/contributions` | 列出已有贡献记录。 |
| `GET` | `/api/replay-rules/contributions/:id` | 查看单条贡献。 |
| `GET` | `/api/replay-rules/versions` | 查询规则版本信息。 |

## 示例：用 Cookie 会话调用系统接口

```bash
# 登录后
curl -s -b cookies.txt http://localhost:3000/api/system/storage-status
```

如果得到 `success:false` 或 401，先重新检查 `cookies.txt` 是否来自同主机同端口的登录。生产部署经反向代理后，不要在脚本里把 Cookie 拼进 URL。
