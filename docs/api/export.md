# 导出、Token 与直链

导出接口把频道库整理成订阅文件或 JSON 响应，是频道哨兵连接外部播放器的出口。路由位于 `src/routes/export.js`，生成逻辑位于 `src/services/export.js`。

::: tip 先用界面生成链接
推荐在结果页打开「播放器直链接口」，选好在线状态、内网 / 外网范围、协议与回看格式后复制链接。界面会使用当前服务地址组装出可直接打开的 URL；下面的接口说明用于集成、排查或手工调用。
:::

## 访问范围与 Token

`scope` 控制导出地址按内网还是外网改写，也决定是否检查导出 Token。

| `scope` 取值 | 归一结果 | 地址生成 | Token 检查 |
| --- | --- | --- | --- |
| `internal`、`lan`、`内网` | `internal` | 组播使用当前 UDPXY / rtp2httpd 基址；单播保留原始地址 | **不检查** |
| `external`、`internet`、`外网` | `external` | 组播优先使用「组播代理」基址，其次为设置中的外网地址、当前 UDPXY 基址；单播使用单播代理改写 | 仅当 `appSettings.enableToken` 为真且设置了 `securityToken` 时检查 |
| 缺省、其他值 | `internal` | 同内网 | 不检查 |

外网导出开启 Token 后，可用以下任一方式提供令牌（路由按此顺序读取）：

```text
?token=YOUR_TOKEN
?access_token=YOUR_TOKEN
Authorization: Bearer YOUR_TOKEN
X-Export-Token: YOUR_TOKEN
```

缺失或不匹配时，接口返回 **HTTP 403**，正文为 `Access Denied: Invalid Token`。内网范围不做这项检查，仍应通过登录、网络隔离或反向代理保护服务。令牌可能出现在 URL、浏览器历史和代理日志中，请使用 HTTPS，不要把真实令牌写进 issue、README 或截图。

## 共同参数

| 参数 | 适用接口 | 说明 |
| --- | --- | --- |
| `scope` | 全部 | 见上表，缺省 `internal`。 |
| `status` | 全部 | `all`（缺省）或无法识别时不过滤；`online` 仅在线；`offline` 仅离线。 |
| `fmt` | M3U | 回看格式，缺省 `default`；其他值如 `iso8601`、`playseek` 由规则库解析。 |
| `proto` | M3U | 回看基址匹配的协议偏好，缺省 `http`，也可传 `rtsp`。 |
| `stripSuffix` | M3U（TXT 路由也会读取） | 传 `1`、`true` 或 `yes` 去掉 M3U 播放地址末尾的清晰度 / 帧率后缀；当前 TXT 生成器不追加该后缀。 |
| `catchupFmt` | TVBox、Xtream | 路由会读取该参数，但当前轻量生成器并未使用它，详见下文。 |

参数名区分大小写，路由会自行转小写比较取值。TXT、JSON、TVBox 与 Xtream 路由没有 `proto` 或 `fmt` 参数。响应为对应格式的正文；失败时 TXT / M3U 返回 HTTP 500 纯文本 `导出失败`。

## `GET /api/export/txt`

输出适合人工检查或给简易播放器读取的**按分组排列的文本频道列表**。每个分组先输出一行 `分组名,#genre#`，其后每个频道一行 `频道名,播放地址`；频道会按分组与质量规则排序。

```bash
curl -s "http://localhost:3000/api/export/txt?status=online&scope=internal&stripSuffix=1"
```

```text
示例分组,#genre#
示例频道,http://sentinel.example.com:3000/rtp/239.0.0.1:5140
```

地址按所选范围生成：内网组播由当前 UDPXY / rtp2httpd 基址拼接 `/rtp/<原始组播地址>`，没有基址时保留原始地址；外网组播使用组播代理或外网基址。若频道保存了 HTTP 参数，组播导出地址会附带过滤后的参数。

## `GET /api/export/m3u`

输出带频道元数据的 M3U 播放列表，支持 `fmt`、`proto` 与 `stripSuffix`。

- 响应以 `#EXTM3U` 开头；配置了当前范围的 EPG 地址时还会带有 `x-tvg-url`。
- 每个频道输出 `#EXTINF` 与下一行播放地址，包含 `tvg-id`、`tvg-name`、`tvg-logo`、`group-title` 等属性；配置了台标模板时按频道名生成台标 URL。
- 组播与单播地址按 `scope` 改写；若频道有质量标注，**非 `default` 格式且未开启 `stripSuffix`** 时，会在播放地址后追加类似 `$4K-50fps` 或 `$单播-25fps` 的后缀。`fmt=default` 不追加质量后缀。
- `fmt=default` 时，生成器不拼接规则库的回看模板；若来源频道自身已保存 `m3uCatchupSource`，仍会原样输出其 `catchup` 与 `catchup-source` 属性。因此“默认格式”与“绝无回看属性”并不等价。
- 指定其他格式（如 `iso8601`、`playseek`）时，会根据单播直播地址（或元数据匹配到的单播线路）解析回看基址，再由规则库构建 `catchup-source`。匹配不到基址或构建失败时不输出回看属性，直播地址仍会正常导出。当前实现不会把单独的 `catchupBase` 字段直接拼成 M3U 回看模板。

```text
#EXTM3U x-tvg-url="http://epg.example.com/e.xml"
#EXTINF:-1 tvg-id="demo" tvg-name="示例频道" tvg-logo="http://sentinel.example.com:3000/api/logo?name=示例频道&scope=internal" group-title="示例分组",示例频道
http://sentinel.example.com:3000/rtp/239.0.0.1:5140$组播4K-50fps
```

以上是结构示例，不是可直接播放的订阅。实际域名、后缀、台标模板与回看属性取决于部署和频道元数据。

## `GET /api/export/json`

返回经状态筛选、按分组与质量排序的频道数组，统一再包一层成功对象：

```json
{
  "success": true,
  "count": 1,
  "streams": [
    {
      "name": "示例频道",
      "udpxyUrl": "",
      "multicastUrl": "rtp://239.0.0.1:5140",
      "httpUrl": "http://sentinel.example.com:3000/rtp/239.0.0.1:5140$高清-25fps",
      "isAvailable": true,
      "resolution": "1920x1080",
      "frameRate": "25",
      "codec": "h264",
      "tvgId": "demo",
      "tvgName": "示例频道",
      "logo": "",
      "groupTitle": "示例分组",
      "catchupFormat": "",
      "catchupBase": "",
      "httpParam": ""
    }
  ]
}
```

`streams[].httpUrl` 与 M3U 一样按范围改写，并追加清晰度 / 帧率后缀；M3U 专用的 `stripSuffix` 不适用于此接口。原始 `udpxyUrl`、`multicastUrl` 与回看相关字段也会原样带入，便于自行转换。示例值仅用于说明结构。

## `GET /api/export/tvbox`

这是**轻量的 TVBox 风格 JSON 输出**，不是完整的 TVBox 配置生成器。当前实现读取 `scope`、`status` 并忽略 `catchupFmt`，不会把播放地址改写为订阅 URL，也不会生成回看模板。

```json
{
  "success": true,
  "lives": [
    {
      "group": "示例分组",
      "channels": [
        {
          "name": "示例频道",
          "logo": "http://sentinel.example.com:3000/api/logo?name=示例频道&scope=external",
          "urls": ["rtp://239.0.0.1:5140"]
        }
      ]
    }
  ]
}
```

`urls` 直接取频道的 `multicastUrl`；没有时将为空字符串。`logo` 指向频道哨兵自身的 `/api/logo`，`scope` 决定返回内网还是外网范围的台标。请根据客户端实际支持的字段做二次适配或验证，不要假设它等同于完整的在线接口。

## `GET /api/export/xtream`

这是**简化的 Xtream 风格直播列表**，不是兼容完整 Xtream Codes 协议的服务器：没有账号登录、分类、EPG、VOD 或 `player_api.php` 等方法路由。当前实现只返回一个 JSON 列表，读取 `scope`、`status` 并忽略 `catchupFmt`。

```json
{
  "success": true,
  "live_streams": [
    {
      "name": "示例频道",
      "stream_id": 1,
      "stream_icon": "http://sentinel.example.com:3000/api/logo?name=示例频道&scope=internal",
      "category_name": "示例分组",
      "stream_type": "rtp",
      "stream_url": "rtp://239.0.0.1:5140"
    }
  ]
}
```

`stream_id` 从 1 开始按本次输出顺序编号；`stream_type` 在 `stream_url` 为 `http://` 或 `https://` 时是 `http`，其他为 `rtp`。`stream_url` 直接取 `multicastUrl`，也不会附加回看信息。需要完整协议能力时，请在频道哨兵之外自行转换。

## 导出与回看的边界

- 回看是**频道 / 上游线路的能力**，不是导出接口凭空创建的。只有解析到回看基址并成功构建模板时，M3U 才会带上相应属性。
- 导出的 `fmt` / `proto` 只影响 M3U 回看基址与模板的解析；TVBox、Xtream 当前不使用这些参数。
- 时间格式的可用取值、规则版本、命中与回滚请见[回放规则](/replay-rules/)。

## 相关阅读

- [播放、回看与导出](/guide/playback-export)：界面中的完整使用流程。
- [回放规则概览](/replay-rules/)：基址、时间格式与版本管理。
- [认证、会话与系统](/api/auth)：管理后台登录与导出 Token 的区别。
