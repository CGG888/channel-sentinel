# 内置规则与时间格式

本页对应仓库 `rules/1.0.0/`。它帮助你判断当前内置能力是否覆盖你的线路，以及应当选择或贡献哪种格式。**规则描述的是回看 URL 的构造契约，不是可用频道或版权内容的清单。**

## 版本信息

`rules/rules.json` 当前清单为 `1.0.0`，发布日期 2026-03-17，统计为基础规则 2 条、时间格式 15 种。规则文件自身还带有更细的契约版本（内置基础规则为 `2026.03.17-base-contract-v2`，时间规则为 `2026.03.17-time-contract-v2`），便于审核变更。

## 基础地址规则

两条规则均为启用、`priority: 100`、`scope: internal`、`stream_type: unicast`，输出模板 `{live_base}`，查询处理为 `drop_all`，黑名单包含 `starttime`、`endtime`、`begin`、`end`、`playseek`、`npt`。对匹配的线路，它们是「从现有直播地址推导出不带回看时间的回放基址」，不是凭空改变服务器或路径。

| 规则 ID | 适用地区 / 运营商 | 匹配协议 | 路径特征（正则） |
| --- | --- | --- | --- |
| `hn-ct-http-unicast-v1` | 湖南 / 电信 HTTP；城市通配 | `http`、`https` | `^/000000002000/.+/.+\.m3u8$` |
| `gd-ct-rtsp-unicast-v1` | 广东 / 电信 RTSP（测试）；城市通配 | `rtsp` | `^/live/.+/.+\.m3u8$` |

主机正则均为 `.*`，因此**协议与路径**是区分的关键。广东规则在规则文件中标注了「测试」，交付到生产前请结合你的运营商契约与实测结果评估。其他地区、其他路径或经过代理改写的地址可能不命中特殊规则，此时走默认基线（直播 URL 回退）；能否回看最终仍取决于上游服务。

## 时间格式

下表顺序为内置优先级从高到低。`HTTP` 列表示支持 `http` / `https`，`RTSP` 表示只声明 `rtsp`。模板是实际查询片段；除明确标注 ISO / URL 编码外，紧凑时间与派生格式按规则声明的 UTC 基准渲染。

| `fmt` | 优先级 | 协议 | 模板 / 渲染 |
| --- | ---: | --- | --- |
| `ku9` | 100 | HTTP | `starttime={start_utc_yyyymmdd_hhmmss_t}&endtime={end_utc_yyyymmdd_hhmmss_t}` → UTC `yyyyMMdd'T'HHmmss` |
| `mytv` | 90 | HTTP | `starttime={start_utc_yyyymmdd_hhmmss}&endtime={end_utc_yyyymmdd_hhmmss}` → UTC `yyyyMMddHHmmss` |
| `playseek` | 80 | HTTP | `playseek={start_utc_yyyymmdd_hhmmss}-{end_utc_yyyymmdd_hhmmss}` |
| `startend14` | 70 | HTTP | `starttime={start_utc_yyyymmdd_hhmmss}&endtime={end_utc_yyyymmdd_hhmmss}`（与 `mytv` 参数相同，优先级较低） |
| `beginend14` | 60 | HTTP | `begin={start_utc_yyyymmdd_hhmmss}&end={end_utc_yyyymmdd_hhmmss}` |
| `iso8601` | 50 | HTTP | `start={start_iso8601_urlencoded}&end={end_iso8601_urlencoded}` → 对 UTC ISO 8601 做 URL 编码，时间含 `Z` |
| `npt` | 40 | HTTP、RTSP | `npt={start_hhmmss}-{end_hhmmss}` → `HH:mm:ss` |
| `utc_beginend14_ext` | 35 | HTTP | `begin={utc:yyyyMMddHHmmss}&end={utcend:yyyyMMddHHmmss}`；兼容 `utc_beginend` 别名 |
| `rtsp_range` | 30 | RTSP | `npt={start_hhmmss}-{end_hhmmss}`；RTSP 专用条目 |
| `start_end_plain14` | 25 | HTTP | `start={start}&end={end}` → 14 位 `yyyyMMddHHmmss` |
| `unix_s` | 20 | HTTP | `start={start_unix_s}&end={end_unix_s}` → Unix 秒 |
| `timestamp_start_end` | 15 | HTTP | `start=${timestamp}&end=${end_timestamp}`；兼容 `srcbox_start_end` |
| `timestamp_start_duration` | 12 | HTTP | `start=${timestamp}&duration=${duration}` → 起始秒 + 时长秒；兼容 `srcbox_start_duration` |
| `playseek_timestamp` | 11 | HTTP | `playseek=${(b)timestamp}-${(e)timestamp}` → 起止 Unix 秒；兼容 `srcbox_playseek_unix` |
| `unix_ms` | 10 | HTTP | `start={start_unix_ms}&end={end_unix_ms}` → Unix 毫秒 |

> `ku9`、`mytv` 与 `startend14` 模板相同并非错误：保留多个 ID 是为了兼容不同播放器对格式名的引用与各自优先级。自动选择时优先 `ku9`；显式 `fmt=startend14` 也可请求同一形状。

## 怎样选择

- **不清楚用哪种**：保持 `fmt=default` / 缺省，让引擎使用内置默认；或在界面中试 `iso8601`，它对调试最直观。
- **客户端只支持 HTTP**：用 HTTP 格式（如上表除 `rtsp_range` 之外）并选择 `proto=http`。
- **客户端需要 RTSP 回看**：基础线路与客户端都支持时使用 `npt` 或 `rtsp_range` 并选 `proto=rtsp`；不要给仅 HTTP 的客户端导出 RTSP 地址。
- **自定义 `fmt` 返回不支持**：检查规则库中该格式是否启用、当前选择的时间规则版本是否包含它，以及基础地址规则 / 线路是否兼容。运行错误常见标识为 `TIME_FORMAT_UNSUPPORTED`。
- **上游仍拒绝**：地址格式正确并不等于上游授权回看。排查顺序是上游是否提供回看、账号 / 网络权限、回看窗口、参数是否被中转代理改写，最后再考虑贡献新规则。

## 验证一条线路

使用 `/api/catchup/profile` 查看推导但不播放，或 `/api/catchup/play` 得到最终地址；把起止时间替换成脱敏样例值，再对照 `rules/1.0.0/time_placeholder_rules.json` 的模板。例如 UTC `2026-03-17 12:30:00` 的 Unix 秒为 `1773750600`；具体是否处于上游可回看窗口由实际情况决定。

凭猜测修改参数通常没有收益。若你的运营商契约确实不同，请阅读[规则格式](/replay-rules/format)并按照[社区贡献](/replay-rules/community)提供可验证的样例。
