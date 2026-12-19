# 频道检测、EPG 与回看

本页接口位于 `src/routes/stream.js`、`epg.js`、`catchup.js`、`proxy.js` 等文件，挂载于 `/api`。除说明为放行的接口外通常需要登录 Cookie；`/api/proxy/*` 与 `/api/catchup/*` 涉及播放器 / 导出链路，受各自路由与网络边界约束，不应假定匿名公网安全。

## 检测

探测由 ffprobe 完成，可能耗时数秒到更久，失败原因包括上游不可达、超时、格式不支持或转发服务异常。单次结果会按来源与现有频道库合并。

### `POST /api/check-stream`

检测一个经 UDPXY / rtp2httpd 转发的组播源：

```json
{
  "udpxyUrl": "http://192.0.2.10:5140",
  "multicastUrl": "rtp://239.77.0.30:5146",
  "name": "可选频道名"
}
```

`udpxyUrl` 与 `multicastUrl` 必填；服务端将组播地址转为 HTTP 后探测并持久化。缺少参数返回 400。

### `POST /api/check-http-stream`

检测一个单播 HTTP(S) 源：

```json
{
  "url": "http://192.0.2.20/live/index.m3u8",
  "name": "可选频道名"
}
```

`url` 必填。HTTPS、HLS 或其他 ffprobe 可识别流是否能探测取决于环境。

### `POST /api/check-streams-batch`

批量检测组播列表：

```json
{
  "udpxyUrl": "http://192.0.2.10:5140",
  "multicastList": [
    { "name": "示例频道 A", "multicastUrl": "rtp://239.77.0.30:5146" },
    { "name": "示例频道 B", "multicastUrl": "rtp://239.77.0.31:5146" }
  ]
}
```

`multicastList` 必须为数组，否则返回 400；数组元素的格式要注意：

- 推荐使用 `{ "name": "示例频道", "multicastUrl": "rtp://…" }` 对象。
- 字符串元素按**逗号**拆成 `名称,组播地址`，例如 `"示例频道,rtp://239.77.0.30:5146"`；**不能只传一个 `rtp://…` 字符串**，否则会被当成名称、地址为空并被过滤掉。若没有有效地址会返回 400。
- 只接受 `rtp://` 开头的组播地址。该批量入口内部按每批 5 个任务并发探测，全部结束后合并结果；请控制列表规模，避免长时间占用 ffprobe 与转发服务。

### `POST /api/fetch-text`

抓取远程 TXT / M3U 文本供导入解析：

```json
{
  "urls": ["https://example.com/list.m3u"]
}
```

`urls` 必须为非空数组，且每个地址须为 `http://` 或 `https://`。逐项返回 `{ url, ok, status, text }` 等结果，单项失败不一定让整个请求失败。仅应抓取你有权访问的地址，注意服务端网络访问范围。

## 频道库查询与维护

| 方法与路径 | 参数 / 作用 |
| --- | --- |
| `GET /api/streams` | 读取频道。可选 `page`（默认 1）、`pageSize`（上限 500；不传时不分页）与 `fields` 逗号分隔字段投影。 |
| `GET /api/streams/stats` | 返回总数、在线、离线等汇总统计。 |
| `GET /api/streams/reconcile` | 对账现有频道与存储，返回结果。 |
| `POST /api/stream/update` | 更新频道元数据。请求体 `{ udpxyUrl, multicastUrl, update }`，`update` 为字段对象。 |
| `DELETE /api/stream/:index` | 删除当前列表指定索引的一条频道。 |
| `POST /api/streams/batch-delete` | `{ indices: [0, 2] }`，按索引批量删除。 |
| `DELETE /api/streams` | 清空全部检测 / 频道数据。 |
| `POST /api/force-refresh` | 清空检测数据与缓存，让后续检测重新开始。 |
| `POST /api/set-fcc` | `{ "fcc": "…" }`，设置全局 FCC 字符串。 |

删除、清空与强制刷新会影响当前数据，先备份。索引是读取时的位置，批量删除请一次提交基于同一快照的索引。

## EPG 节目单

### `GET /api/epg/programs`

查询当前 scope 下某频道的节目单。查询参数：

| 参数 | 说明 |
| --- | --- |
| `scope` | `internal`（默认）或 `external`。 |
| `epgId` | 指定 EPG 源 / 模板标识（如界面所用）。 |
| `channelId`、`channelName` | 频道标识或名称。 |
| `date` | 日期，按界面约定格式。 |
| `refresh` | `true` 时强制刷新。 |

上游失败时路由通常仍返回 HTTP 200 的 `success:true` 包装，但 `programs: []`、`channel: null` 与 `message` 说明原因；真正异常才返回 500 的 `success:false`。查看节目单时需同时检查 `programs` 是否为空。

### `POST /api/epg/refresh`

`{ "scope": "internal", "id": "…" }`，刷新指定 EPG 数据；失败返回 `success:false`。

## 回看推导

### `GET /api/catchup/profile`

预览指定频道与线路的回放基址 / 完整回放地址模板，不实际开始播放。常用查询参数：

`scope`、`fmt`（`default` 让规则选择，或指定格式）、`proto`（`http` 默认、`rtsp` 等）、`name`、`tvgName`、`resolution`、`frameRate`、`multicastUrl`、`catchupBase`、`startMs`、`endMs`。

### `GET /api/catchup/play`

使用同一组频道与线路查询参数，`fmt` 缺省为 `iso8601`；`startMs` / `endMs` 为回看起止的 Unix 毫秒时间戳。成功时返回最终回看地址；失败请结合响应中的消息与规则命中日志判断是上游不支持、未命中基址规则还是时间格式错误。

示例（占位值）：

```bash
curl -b cookies.txt --get http://localhost:3000/api/catchup/profile \
  --data-urlencode "scope=internal" \
  --data-urlencode "fmt=ku9" \
  --data-urlencode "name=示例频道" \
  --data-urlencode "multicastUrl=rtsp://192.0.2.10/live/demo/index.m3u8" \
  --data-urlencode "startMs=1760000000000" \
  --data-urlencode "endMs=1760003600000"
```

时间参数是否接受还取决于上游回看窗口与命中规则，这里的数字仅示意格式。规则的版本、格式与回滚见[回放规则](/replay-rules/)。

## 代理播放

| 方法与路径 | 说明 |
| --- | --- |
| `GET /api/proxy/stream` | 代理 / 转发播放流，供 mpegts.js 等播放器使用；参数由播放器按线路生成。 |
| `GET /api/proxy/hls` | HLS 代理入口，用于播单与分片的转发改写。 |

这些接口不是开放代理：它们按当前频道与配置工作。若反向代理部署，需要为流式响应关闭缓冲并合理设置超时。
