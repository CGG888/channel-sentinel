# 规则格式与约定

规则库由两份 JSON 组成：基础地址规则与时间占位符规则。仓库 `rules/1.0.0/` 是当前分发版本，`rules/rules.json` 是版本清单。自定义或贡献规则时，保持以下契约有助于引擎正确加载与解释。

## 基础地址规则

文件：`rules/<version>/replay_base_rules.json`。

### 顶层结构

```json
{
  "meta": {
    "rules_version": "2026.03.17-base-contract-v2",
    "engine_min_version": "1.0.0",
    "engine_max_version": "2.x",
    "schema_version": "1.0.0"
  },
  "defaults": {
    "fallback_policy": "use_live_url",
    "query_mode": "keep_all",
    "priority_order": [
      "manual_override",
      "default_baseline",
      "region_rule",
      "protocol_rule",
      "fallback_policy"
    ],
    "on_no_match": "use_live_url",
    "error_on_invalid_template": true
  },
  "rules": []
}
```

`meta` 还包含更新时间、说明与变更历史，用于版本识别与审核；`engine_min_version` / `engine_max_version` 声明兼容引擎范围。示例省略非结构性说明，具体值以仓库文件为准。

### `defaults` 的语义

| 字段 | 含义 |
| --- | --- |
| `fallback_policy` / `on_no_match` | 没有匹配规则时采用直播地址作为回退，避免生成不可用地址。 |
| `query_mode` | 默认对原始查询参数的处理方式；`keep_all` 保留，`drop_all` 清理。 |
| `priority_order` | 规则来源的优先顺序：手动设置 → 默认基线 → 地区规则 → 协议规则 → 回退策略。更具体的显式设置优先。 |
| `error_on_invalid_template` | 模板无效时报告错误，不静默输出半成品。 |

### 单条规则的字段

```json
{
  "id": "hn-ct-http-unicast-v1",
  "enabled": true,
  "priority": 100,
  "scope": "internal",
  "region": {
    "province": "湖南",
    "city": "*",
    "operator": "电信http"
  },
  "match": {
    "stream_type": "unicast",
    "protocols": ["http", "https"],
    "host_regex": ".*",
    "path_regex": "^/000000002000/.+/.+\\.m3u8$"
  },
  "transform": {
    "base_from": "live_url",
    "query_mode": "drop_all",
    "query_whitelist": [],
    "query_blacklist": ["starttime", "endtime", "begin", "end", "playseek", "npt"],
    "output_template": "{live_base}"
  }
}
```

上例为节选示意，完整文件还包含 `examples` 等说明。各字段用途：

- `id`：规则唯一标识；`enabled` 控制是否启用；`priority` 数值越大越优先。
- `scope`：适用线路范围；内置两条为 `internal`。`region.province/city/operator` 描述适用地区与运营商，`*` 表示通配。
- `match.stream_type`：线路类型（例如 `unicast`）；`protocols` 为允许的协议；`host_regex` / `path_regex` 对主机与路径做正则约束。正则需正确转义，避免过于宽泛误伤其他线路。
- `transform.base_from`：基础地址来源，`live_url` 表示从当前直播单播地址推导。
- `transform.query_mode`：`keep_all` 保留查询串，`drop_all` 清空后再按白名单 / 黑名单 / 模板处理。内置规则使用 `drop_all` 去掉所有原始查询参数避免把旧的回看参数重复带入。
- `query_whitelist` / `query_blacklist`：在清空后或按模式需要保留 / 移除的参数名列表。由于内置规则同时设置 `drop_all`，不要期望黑名单是唯一起作用的一步。
- `output_template`：输出基础地址模板。内置规则以 `{live_base}` 输出去除查询串的直播地址。贡献前请用多条真实格式样例验证结果，不要凭猜测加入参数。

## 时间占位符规则

文件：`rules/<version>/time_placeholder_rules.json`。

### 默认值与变量

`defaults` 决定：

| 字段 | 内置值 | 含义 |
| --- | --- | --- |
| `default_format` | `iso8601` | 未指定格式或传入别名 `default` 时最终使用的格式。 |
| `timezone` | `UTC` | 渲染时间基准；不要把本地时间直接当作 UTC 填入。 |
| `url_joiner_mode` | `auto` | 依据基础地址是否已有 `?` 自动决定用 `?` 或 `&` 拼接。 |
| `on_unsupported_format` | `error` | 不支持的格式返回错误；运行时错误码如 `TIME_FORMAT_UNSUPPORTED`。 |

`variables` 声明时间变量及语义，例如 `start_utc_yyyymmdd_hhmmss`（UTC 14 位紧凑时间）、`start_iso8601`（ISO 8601，UTC `Z`）、`start_unix_s` / `end_unix_s`（Unix 秒）、`start_unix_ms` / `end_unix_ms`（Unix 毫秒）、`start_hhmmss` / `end_hhmmss`、`duration`（秒）等。时长由起止时间计算，不应由调用方随意传入一个与起止不一致的值。

`export_token_map` 将占位符映射到导出模板语法，例如 ISO 时间 `yyyy-MM-dd'T'HH:mm:ss'Z'`、Unix 秒 / 毫秒以及 `HH:mm:ss`。`placeholder_extensions` 提供 `YmdHMS`、`Ymd`、`HMS` 等模式别名，以及 `${timestamp}`、`{start}` 等运行时 / 导出别名，保证模板与播放器扩展兼容。

### 格式条目

```json
{
  "id": "ku9",
  "enabled": true,
  "priority": 100,
  "protocols": ["http", "https"],
  "template": "starttime={start_utc_yyyymmdd_hhmmss_t}&endtime={end_utc_yyyymmdd_hhmmss_t}",
  "joiner": "query",
  "error_code": "TIME_FORMAT_UNSUPPORTED"
}
```

- `id`：`fmt` 使用的稳定名字；`enabled` 启用；`priority` 越大越优先。
- `protocols`：该格式适用的协议。HTTP / HTTPS 与 RTSP 应分开声明，不能把一种协议的参数格式想当然复用到另一种。
- `template`：只输出时间相关查询片段。例如 `start_utc_yyyymmdd_hhmmss_t` 在 UTC 下渲染为 `yyyyMMdd'T'HHmmss`（中间为字面量 `T`）；`start_iso8601_urlencoded` 会输出 URL 编码后的 ISO 时间。
- `joiner: "query"`：按查询参数与基础地址拼接；引擎结合基础地址已有查询串与 `url_joiner_mode` 决定连接符。
- `error_code`：不支持的格式返回的结构化错误标识。

`aliases` 把常见称呼映射到条目 id，例如 `default → iso8601`、`utc_beginend → utc_beginend14_ext`、`srcbox_start_end → timestamp_start_end`、`srcbox_start_duration → timestamp_start_duration`、`srcbox_playseek_unix → playseek_timestamp`。

## 贡献时的最小验证

1. JSON 可被严格解析（UTF-8，无注释、无尾随逗号、无重复 `id`）。
2. 基础规则的正则只匹配目标线路，不会覆盖其他运营商的相似路径；给出至少一组脱敏输入 / 输出样例。
3. 时间模板的协议、参数名、UTC 换算与时长与上游观测一致；说明来源与验证日期。
4. 在「回放规则 → 规则库」应用候选版本，用 `/api/catchup/profile` 查看推导，再在可用环境中实际打开回看；验证后创建快照。

完整内置值见[内置规则与时间格式](/replay-rules/rules)，提交方式见[社区贡献](/replay-rules/community)。
