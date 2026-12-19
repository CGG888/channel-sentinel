# 播放、回看与导出

## 内网、外网与地址改写

同一个频道在不同网络中需要不同的可访问地址。频道哨兵用 `scope=internal|external` 区分：

- **内网**：组播通常经当前 UDPXY / rtp2httpd 基址转换为 HTTP，再由 mpegts.js 播放；单播保留原始上游地址。EPG 与台标默认使用内网源。
- **外网**：组播按外网组播代理基址拼接；单播可按单播代理改写。是否可播放取决于反向代理、网关或上游本身对外开放。

导出的地址不是把原始 `rtp://` 直接交给浏览器，而是按当前设置生成客户端能够访问的 HTTP(S) 地址。代理、FCC、UDPXY 地址保存在 SQLite，不需要也不存在 `config.json`。

## 内置播放器

播放器根据线路与当前网络选择播放方式：

- 经 UDPXY / rtp2httpd 转换的组播 TS / HTTP 流 → **mpegts.js**；
- HLS 单播或回放 → **hls.js**；
- 浏览器 MSE 只接受部分编码。H.264 / AAC 最通用；HEVC 4K、AC-3 / E-AC-3 等可能需要系统硬解、扩展或会失败。

播放页同时显示频道列表、节目单与播放区；桌面端与移动端布局不同，回看时按节目选择起止时间。若自动播放被浏览器政策阻止，点击播放区域即可。播放失败时可先用浏览器或 `ffprobe` 直接验证改写后的地址。

## EPG 与回看规则

EPG 用于展示频道节目单；回看是上游必须支持的独立能力。**有节目单不等于上游支持回看**，回看失败时按以下顺序排查：

1. 在设置中配置正确的内 / 外网 EPG 源并刷新；
2. 确认频道的回放基址、上游回看路径或参数可被规则推导；
3. 确认起止时间落在上游允许的回看窗口内；
4. 查看规则中心的状态、命中的基础规则与时间格式、`/api/system/replay-rules/hits` 中的错误码；
5. 如运营商规则变化，在规则中心提交贡献、创建新版本快照或回滚。

回看请求最终经 `/api/catchup/profile` 预览、`/api/catchup/play` 生成地址；时间格式与规则的细节见[回放规则](/replay-rules/)。

## 播放器直链接口

结果页的「接口」按钮打开「播放器直链接口」，按当前选择生成可复制的链接卡片：M3U、TXT、JSON、TVBox JSON、Xtream JSON，部分卡片还提供「播放」或「打开」。界面顶部可组合：

| 选项 | 作用 |
| --- | --- |
| 在线状态 | `all` 全部、`online` 在线、`offline` 离线。 |
| 范围 | `internal` 内网或 `external` 外网，影响基址、代理与令牌要求。 |
| 协议 | 如 `http`、`rtsp` 或自动；影响回放格式与地址改写。 |
| 回看格式 | `default` 跟随频道 / 规则默认，或指定时间格式别名。 |
| 输出格式 | 界面中的多种「无回看 / 带参数」M3U、TXT、JSON 卡片由 `fmt` 等参数控制。 |

### 导出端点与参数

所有路径前缀为 `/api`：

| 端点 | 返回 | 主要参数 |
| --- | --- | --- |
| `GET /api/export/txt` | 按分组排列的文本列表 | `scope`、`status`、`stripSuffix`（当前不生效） |
| `GET /api/export/m3u` | M3U 播放列表 | `scope`、`status`、`fmt`、`proto`、`stripSuffix` |
| `GET /api/export/json` | `{ success, count, streams }` | `scope`、`status` |
| `GET /api/export/tvbox` | `{ success, lives: [...] }` | `scope`、`status`；`catchupFmt` 尚未生效 |
| `GET /api/export/xtream` | `{ success, live_streams: [...] }` | `scope`、`status`；`catchupFmt` 尚未生效 |

`scope` 缺省为 `internal`，也接受 `lan` / `内网` 与 `internet` / `外网` 别名，其他值回退为内网。`status` 取 `all`（缺省）、`online` 或 `offline`。TXT 输出 `分组,#genre#` 与 `频道名,地址` 行；JSON 的 `streams[].httpUrl` 会追加清晰度 / 帧率后缀。M3U 在非 `default` 格式下才追加类似 `$组播4K-50fps` 的后缀，`fmt=default` 或 `stripSuffix=1` 时省略；M3U 的回看属性由回看基址与指定时间格式构建，`default` 只原样保留来源已有的 `m3uCatchupSource`。各字段的完整说明见[导出 API](/api/export)。

### M3U 示例

```text
#EXTM3U
#EXTINF:-1 tvg-id="demo-news" tvg-name="新闻综合" group-title="新闻",新闻综合
http://sentinel.example.com:3000/api/export/... # 实际播放地址由应用生成
```

接口生成的 M3U 会根据频道设置携带 `tvg-*`、`group-title`、台标与回看属性；上面只示意结构，不是可用源。是否带质量后缀、台标模板与回看属性取决于请求参数和频道元数据。

### TVBox 与 Xtream 的兼容边界

这两个端点是轻量适配器，`catchupFmt` 当前不会改变输出：

- TVBox 返回 `lives → [{ group, channels: [{ name, logo, urls }] }]`，按分组组织频道，名称、台标与原始 `multicastUrl` 直接写入，不会改写订阅地址或附加回看；
- Xtream 风格端点返回扁平的 `live_streams`，每项包含 `name`、`stream_id`、`stream_icon`、`category_name`、`stream_type`、`stream_url`，其中 `stream_url` 也是原始 `multicastUrl`。

它们适合作为二次转换的数据来源，但不是完整的 TVBox 配置生成器，也不是实现 Xtream 账户、分类、EPG、VOD 等协议的服务器。实际客户端是否接受，请用你的播放器验证。

## 导出 Token

在应用设置中开启外网导出 Token 且已设置令牌后，**`scope=external` 的导出**必须提供匹配的令牌；`scope=internal` 不走这一校验，仍由登录会话或网络边界保护。这是为了方便局域网转发服务 / 播放器直接拉取，并不代表内网导出无需防护。

三种携带方式任选其一：

```text
?token=YOUR_TOKEN
?access_token=YOUR_TOKEN
Authorization: Bearer YOUR_TOKEN
X-Export-Token: YOUR_TOKEN
```

缺失或错误会返回 `403`，正文为 `Access Denied: Invalid Token`。令牌可能出现在 URL、浏览器历史和代理日志中，请始终使用 HTTPS，避免把带令牌的地址发到公开群组或提交到仓库。Token 不能替代对管理后台与外网入口的访问控制。

## 日志里的播放问题

播放器前端事件可通过 `/api/player/log` 回传，并由日志中心查看；导出、回放与代理也分别记录日志。遇到「能导出不能播」时，先区分导出地址是否正确，再验证上游 / 转发服务，最后才怀疑浏览器解码。
