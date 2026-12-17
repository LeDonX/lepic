# LePic 进度与协作看板

| 项 | 内容 |
|---|---|
| 版本 | v0.1 |
| 更新日期 | 2026-12-08 |
| 维护规则 | **每个会话开始先读本文件，结束前必须更新** |

---

## 1. 使用协议

1. 会话开始时：读 `04-Task-Plan.md` + 本文件，确认要做的任务状态为 `todo` 且依赖已完成
2. 只领一个任务（最多两个强相关任务），把状态改为 `doing` 并写会话标识
3. 结束前：状态改为 `done` / `blocked`，在"会话记录"追加一条
4. 若改动共享文件（`shared/ipc-contract.ts`、`styles/tokens.css`、DB 迁移），必须在记录中注明
5. 若发现设计与现实不符，先改文档再改代码

状态定义：

| 状态 | 含义 |
|---|---|
| `todo` | 未开始，可领取 |
| `doing` | 进行中，禁止其他会话领取 |
| `blocked` | 被前置或风险阻塞，需写明原因 |
| `done` | 已按验收标准完成 |

---

## 2. 任务状态板

### 文档（已完成）

| ID | 产出 | 状态 |
|---|---|---|
| D-01 | 01-PRD.md | done |
| D-02 | 02-UX-Design.md（含组件清单与 token） | done |
| D-03 | 03-Architecture.md | done |
| D-04 | 04-Task-Plan.md | done |
| D-05 | 05-Conventions.md | done |
| D-06 | 06-API-Contract.md + fixtures | done |
| D-07 | 07-Progress.md | done |
| D-08 | 08-Dev-Setup.md | done |
| D-09 | 09-Test-Cases.md | done |
| D-10 | 10-UI-Shell-Plan.md（界面外壳重构技术方案） | done |

### M0 骨架

| ID | 任务 | 状态 | 会话 | 备注 |
|---|---|---|---|---|
| T-01 | electron-vite + React + TS 初始化 | done | 2026-11-03/3 | 用户本地人工验证通过；架构展示已改为 platform + arch |
| T-02 | ESLint/Prettier/strict/别名 | done | 2026-11-03/4 | 依赖 T-01 |
| T-03 | electron-builder NSIS x64 | done | 2026-11-03/13 | NSIS 免管理员 + portable 已产出并烟测启动；纯净 Win11 安装验收待人工 |
| T-04 | 单实例与窗口基础 | done | 2026-11-03/12 | 单实例锁 + 1280×860/1024×720 + 暗色默认；双开聚焦与外观待本地人工确认 |

### M1 网络内核

| ID | 任务 | 状态 | 会话 | 备注 |
|---|---|---|---|---|
| T-05 | hostmap + host-resolver-rules | done | 2026-11-03/8 | `config.json` 可读写；注入覆盖两站主站与 files/assets；映射失效可回退直连（DR-013） |
| T-06 | 每站点 session | done | 2026-11-03/9 | 统一 `sessions.ts`；两站分区隔离且跨启动保留；未覆盖默认 UA（DR-011） |
| T-07 | HTTP 层（限速/重试/错误分类） | done | 2026-11-03/10 | 令牌桶 2 req/s；Result + AppError；yande `ses.fetch`、konachan CF 通道（DR-010） |
| T-08 | **CF 通行证 spike** | done | 2026-11-03/6 | `cloudflare.ts` 已实现并烟测：首次访问自动过 CF、clearance 可复用；konachan 走窗口内 fetch（DR-010），不覆盖 UA（DR-011） |
| T-09 | 代理支持 | done | 2026-11-04/42 | `config.json#network.proxy` 直连/HTTP/SOCKS5；`resolveProxy` 复检 + 启动探测，失败回退并横幅提示（DR-039） |
| T-10 | 网络单测 | done | 2026-11-03/11 | `tests/mock/server.ts`（随机端口 + `/__stats`）；TC-13~17 集成用例 6 条 |

### M2 搜索闭环（yande）

| ID | 任务 | 状态 | 备注 |
|---|---|---|---|
| T-11 | 查询解析器 | done | 2026-11-03/14；02 §2.4 语法全覆盖，17 条单测 |
| T-12 | moebooru 适配器 | done | 2026-11-03/15；归一化 + page/id 游标分页，10 条 fixtures 单测 |
| T-13 | SQLite 初始化 + 迁移 001 | done | 2026-11-03/16；P-05 已验证（ABI 130）；迁移幂等 + 事务回滚有单测与 Electron 烟测 |
| T-14 | 搜索页 + 虚拟网格 | done | 2026-11-03/17；IPC + 虚拟网格 + 无限滚动，单测覆盖去重与入参校验 |
| T-15 | 标签联想 | done | 2026-11-03/18；`tags:suggest` + 本地缓存优先 + 300ms 防抖 + chip 补全，新增单测 21 条 |
| T-16 | R18 默认关闭 | done | 2026-11-03/19；`config.json` 的 `content.allowExplicit` 默认 false，自动附加 `-rating:e`（DR-023） |

### M3 浏览与状态

| ID | 任务 | 状态 | 备注 |
|---|---|---|---|
| T-17 | 查看器 | done | 2026-11-03/22 | 缩放/拖动/切图/Esc/自动加载原图与字节进度（DR-028）；D/F/O 延后（DR-024）；dev Referer 裂图已修（DR-025） |
| T-18 | 已看标记 + post_views | done | 2026-11-03/28 | 迁移 002 + `views:mark` / `views:list`，乐观变暗与重启恢复；失败回滚并提示（DR-029） |
| T-19 | 三态角标 | done | 2026-11-04/30 | `shared/badges.ts` + `BadgeStack`（✓ 接线 T-18，↓/★ 留插槽）；rating 色点移入信息条右下角 |
| T-20 | 隐藏已看 + 补页 | done | 2026-11-04/33 | 渲染层过滤 + `onUnderfilled` 自动补页，上限 5（DR-031）；关闭开关即时恢复 |
| T-21 | 收藏 | done | 2026-11-04/34；迁移 003 + `favorites:toggle` / `favorites:list` + ★ 角标 + 收藏页 |
| T-22 | 清除浏览记录 | done | 2026-11-04/36 | 设置页最小入口 + 二次确认；`views:clear` 事务清理 `post_views` 与 `favorites`，`views:updated` 即时刷新（DR-033） |

### M4 下载

| ID | 任务 | 状态 | 备注 |
|---|---|---|---|
| T-23 | 下载队列 | done | 2026-11-04/37：迁移 004 + 状态机 + 并发 1–6 + 暂停/恢复/取消 + `downloads:*` IPC（DR-034） |
| T-24 | 断点续传 | done | 2026-11-04/38 会话 | `Range`/206 追加/200 回退/416 完成 + 重启续传；`bytes_done` 回填（DR-035） |
| T-25 | md5 校验与命名 | done | 2026-11-04/40：迁移 005 + 入队模板渲染 + 非法字符清洗 + md5 校验 + md5/同名去重（DR-037） |
| T-26 | 下载页 | done | 2026-11-04/39：`DownloadsPage` + `TaskList`/`TaskRow`/`ProgressBar` + 暂停/恢复/重试/取消 + 查看器进度条（DR-036，提前于 T-25） |
| T-27 | 批量入口 | done | 2026-11-04/41：多选 + 查询级 + >50 张确认 + ≤100 分片入队 + 汇总提示（DR-038） |

### M5 双站与发布

| ID | 任务 | 状态 | 备注 |
|---|---|---|---|
| T-28 | konachan 适配 + CF 通道 | done | 2026-11-05/61：新增 `getSiteAdapter(site)` 统一路由（复用 moebooru，yande 走 `ses.fetch`、konachan 走 CF 通道），搜索/榜单/联想 handler 按入参站点取适配器；搜索页与榜单页新增站点切换，榜单标签跳搜索携带来源站点；`IMAGE_HOSTS` 与 CSP 补 konachan 域（DR-057）；P-02/P-04/P-27 待真实网络人工复验 |
| T-29 | 榜单页 | done | 2026-11-04/44：热门固定 40 条，日/周/月按日期；补齐 `posts:rankings` 适配器与 IPC（DR-041）；P-18 待人工验证 |
| T-30 | 设置页 | done | 2026-11-04/43：网络（代理 + IP 映射）/ 下载（目录、模板、并发）/ 内容（R18）/ 隐私四组（DR-040） |
| T-31 | 错误态与空态 | done | 2026-11-05/56 会话：统一错误码引导 + 下载/设置页 ErrorState + 重试（DR-052）；P-24 待人工目视 |
| T-32 | 打包验收 | done | 2026-11-05/57：按当前源码重建 `Bluu Setup 0.1.0.exe` / `Bluu 0.1.0.exe`，依赖完整（DR-053）；用户回报人工验收清单全部通过（纯净 Win11 x64 免提权安装、启动、搜索→查看→收藏→下载→设置、退出与卸载均正常） |
| T-33 | 文档同步 | done | 2026-11-05/58：02/03/06 按当前代码核对并补变更记录，04 §5 逐项标注覆盖情况（DR-054）；未改业务代码 |

### P1

| ID | 任务 | 状态 |
|---|---|---|
| T-34 | 诊断页 | done | 2026-11-06/70：新增 `diag:run`（`{site}` → `Result<DiagReport>`）与主进程六项诊断（DNS/TCP/TLS/代理/CF/磁盘）；诊断页支持站点切换、逐项状态/建议/耗时与复制报告（DR-067）；真实网络与窗口观感待 P-34 人工验证 |
| T-35 | 自动更新 | done | 2026-11-05/69：新增 `electron-updater` 与 `main/update/service.ts` 状态机，设置页「关于与更新」手动检查/下载/重启安装；仅 NSIS 安装版（开发模式与便携版返回 `unsupported`），`autoDownload=false`、`autoInstallOnAppQuit=true`；`electron-builder.yml` 增加 `publish.provider=github`（DR-066）；TC-45 真机升级待验证 |
| T-36 | 搜索历史 | done · 2026-11-05/59 |
| T-37 | 标签黑名单 | done | 2026-11-05/60：`Settings.content` 持久化 + 搜索拼接 `-tag`（与显式 `-tag` 去重）+ 榜单本地过滤 + 设置页编辑与提示（DR-056）；konachan 真实生效随 T-28；P-26 待人工目视 |
| T-46 | konachan 首访优化 | done | 2026-11-06/71：app ready 后后台预热 CF 通道（`prewarmKonachan()`）、cookie 轮询 1s→400ms、搜索/榜单首屏显示 Cloudflare 验证提示（DR-068）；P-35 待人工验证 |
| T-47 | 关注动态 | done | 2026-11-06/72、74：收藏页新增「关注动态」子页签，支持关注任意标签/画师、启动与手动刷新、未读红点与计数（DR-069）；最初的聚合/分组视图已由 T-55 改为时间轴/标签（DR-072）；会话 72 实施、会话 74 收尾，lint / typecheck / test 全绿；P-36 待人工验证 |
| T-55 | 关注动态浏览改版 | done | 2026-11-06/76：时间轴按日期分组展示当日新增作品，标签页每个关注只占一行 + 宽度自适应 + 查看更多/收起（DR-072）；lint / typecheck / test 全绿；P-36 补人工确认项 |
| T-56 | 系统代理跟随模式 | done | 2026-11-06/84：代理新增 `system`（跟随系统），映射 Electron `setProxy({mode:'system'})` 读取 Windows 系统代理，免填端口；默认仍 `direct`，`system` 不做不可达回退（DR-078）；lint / typecheck / test 全绿；P-40 待窗口内验证 |
| T-57 | 慢请求期间允许切站 | done | 2026-11-06/85：搜索页站点 tab 不再因 loading 置灰，切站递增请求序号作废在途响应并立即放开 loading（DR-079）；修复 wallhaven 直连悬挂时无法切回 yande / konachan；lint / typecheck / test 全绿；P-41 待窗口内验证 |
| T-58 | 空查询首页与切站切换视图 | done | 2026-11-06/89：空查询按能力表加载站点首页（yande/konachan 24h 热门单页、wallhaven 24h toplist），启动即加载默认站点首页；切站按普通页面切换处理，丢弃上一站点列表并回到新站点首页，不自动重搜旧关键词（DR-085 / DR-086 / DR-087）；lint / typecheck / test 全绿；P-43 待窗口内验证 |
| T-59 | 榜单并入首页 | done | 2026-11-06/90：删除独立榜单页与导航项，导航收敛为六页；首页工具条新增热门/日/周/月与日期（仅 `rankings` 站点），默认热门即启动首页，提交关键词后隐藏、清空回车恢复；移除 App 层 `externalQuery` 与 `RankingPage`（DR-088）；lint / typecheck / test 全绿；P-44 待窗口内验证 |
| T-60 | 诊断并入设置 | done | 2026-11-06/91：删除独立诊断页与导航项，导航收敛为五页；诊断 UI 组件化为 `components/DiagnosticsPanel`（含样式模块），作为设置页末端「诊断」分组，保留站点切换、六项检测、逐项建议/耗时与复制报告（DR-089）；lint / typecheck / test 全绿；P-45 待窗口内验证 |
| T-61 | 首页翻页到底与加载条抖动修复 | done | 2026-11-06/92：追页失败后暂停触底自动重试（保留错误条与「重试」，手动重试解锁）；合并后无新增条目即停止追页；底部加载提示改为固定高度常驻槽位、不再 sticky 覆盖末行（DR-090）；lint / typecheck / test 全绿；P-46 待窗口内验证 |
| T-62 | 榜单期选择与默认期 | done | 2026-11-06/93：日榜保留日期选择器，周榜改为「年 + 周数」（ISO 8601，请求取该周周一日期），月榜改为「年 + 月份」；切换榜类默认上一个完整周期（昨天 / 上周 / 上月），当年只到当前周/月；计数行显示当前期（DR-091）；lint / typecheck / test 全绿；P-47 待窗口内验证 |
| T-63 | 期榜返回量与翻页 | done | 2026-11-06/94：实测 `popular_by_day/week/month` 固定返回 40 条且忽略 `limit`/`page`，期榜端点改为 `/post.json?tags=date:<单日或区间> order:score&limit=100&page=N`（日=单日、周=周一..周日、月=1日..月末）；同步更新单测与 02/03/06/09 文档（DR-092）；lint / typecheck / test 全绿；P-48 待窗口内验证 |
| T-64 | 查看器只加载预览图 | done | 2026-11-07/97：查看器只加载 sample，原图不随打开或放大加载，仅在下载时由下载队列按 `fileUrl` 获取；移除原图快照、进度与失败提示（DR-104，取代 DR-103）；lint / typecheck / test 全绿；P-50 待窗口内验证 |
| T-65 | 查看器缩略图占位 | done | 2026-11-21/98：`ZoomLayer` 新增 `previewSrc`，sample 就绪前先显示结果页 `previewUrl`，就绪后替换为 sample；三级品质为缩略图 → sample → 原图（原图仅下载）（DR-105）；lint / typecheck / test 全绿；P-51 待窗口内验证 |
| T-66 | 每日壁纸铺满布局 | done | 2026-11-27/113：8 张 Bing 壁纸改为固定 4×2 网格，行列随窗口等分铺满内容区，图片 `object-fit: cover` 裁切填充、无留白与纵向滚动；卡片不再固定 16:9，日期 / 版权压缩为单行（DR-116）；实测 Bing 接口仅保留最近 8 天，不做整月与月份选择；lint / typecheck / test 全绿；P-56 待窗口内验证 |
| T-67 | 原生半透明毛玻璃窗口 | blocked | 2026-11-30/116：改为非透明无边框窗口 + 系统原生圆角（`roundedCorners`），移除 setShape，Acrylic 不再铺成直角方块；窗口圆角 8px，两套原有渐变与三个动态光斑保留；已启动真实窗口截图验证四角与无方块残留；test 538 项通过；全量 lint / typecheck 仍被仓库其他文件既有错误阻断（本次改动文件无报错） |
| T-68 | 视频参考流动渐变背景 | blocked | 2026-12-03/134：首次最大化深灰帧已独立复现，修复后首次与连续共三轮最大化采样无深灰，三项检查通过（55 文件 / 538 项）。P-57 待完整应用桌面确认（DR-136 / DR-137） |
| T-69 | 图库视觉规范与浏览动效 | blocked | 2026-12-04/142：收藏按钮已改为单个玫瑰红五角星并重绘轮廓，成功时仅星形轻弹；lint / typecheck / test 全绿（55 文件 / 538 项）。P-58 待完整应用桌面目视确认（DR-143） |
| T-70 | 作者与上传者字段 | done | 2026-12-08/143：moebooru 适配器把 `author` 写入 `post.uploader`，并用 `api_version=2&include_tags=1` 取得标签类型（热门另按 id 列表补取）；详情「更多信息」新增作者 / 上传者，收藏 / 下载快照保留 `uploader`；lint / typecheck / test 全绿（55 文件 / 542 项）；P-59 待窗口内与 konachan 真机确认（DR-144） |
| T-71 | 自研安装器（Tauri v2，离线单文件） | done | 2026-12-18/146：`installer/` 安装器 + 界面化卸载器（Tauri + WebView2，复用安装器 UI 风格，卸载确认 / 进度 / 完成） + 单文件外壳，支持自定义目录、进度、快捷方式、卸载注册表、`--updated` 自动更新、`--quiet` 静默卸载与旧 NSIS 迁移；GUI / 静默 / 更新 / 卸载实测通过，P-61 待真机与自动更新链路验收（DR-146 / DR-147） |

### M6 多源壁纸接入（规划）

| ID | 任务 | 状态 | 会话 | 备注 |
|---|---|---|---|---|
| T-48 | 多源适配架构 | done | 2026-11-06/75 | 能力表 `SITE_CAPABILITIES`（4 站）+ `SiteAdapter`（search 必选、rankings/suggestTags 可选）+ 第三方站点走普通 `ses.fetch` + 下载 `{md5}` 回退 `site_id` + 图片域名/CSP（DR-070）；界面入口隐藏归 T-53；lint / typecheck / test 全绿 |
| T-49 | 图库服务密钥设置 | done | 2026-11-06/77 | `Settings.providers` 持久化 wallhaven key；设置页「图库服务」掩码编辑 + 未配置状态；保存前 trim、非空 key 校验且报错不回显密钥（DR-071）；lint / typecheck / test 全绿 |
| T-50 | wallhaven 接入 | done | 2026-11-06/78 | 新增 `main/sites/wallhaven.ts`（`/api/v1/search` + `X-API-Key`，R18→purity、1080P+→atleast、排序/page，401→CONFIG、429→RATE_LIMITED）；`Post`/收藏/已看/下载与搜索类 IPC 站点标识扩到 `AnySiteId`；同日提前落地 T-53 的 wallhaven 搜索与收藏入口（未配置 key 置灰）；lint / typecheck / test 全绿（DR-073）；P-37 待人工验证 |
| T-51 | pexels 接入（已取消） | cancelled | 2026-11-06/80 | 原实现已在会话 80 完成（DR-075），会话 88 因 pexels 不再开放 API 申请整体移除（DR-084）；P-38 关闭 |
| T-52 | Bing 每日壁纸页 | done | 2026-11-06/81 | 新增 `main/sites/bing.ts`（`HPImageArchive.aspx?format=js&idx=0&n=8&mkt=zh-CN`，`urlbase` 拼 400x240 预览与 1920x1080 原图，`enddate` 作 id 与本地零点 `createdAt`，版权文案写入 `source`）；新增 `daily:list` IPC（入参 `{site}` + zod 校验 + 能力缺失 CONFIG）与独立「每日壁纸」页（8 张卡片日期倒序、查看器复用查看与下载、首次激活才请求）；`SITE_CAPABILITIES` 增加 `daily` 能力位驱动导航入口（DR-076）；11 条适配器单测 + 4 条 handler 单测；lint / typecheck / test 全绿；P-39 待人工验证 |
| T-53 | 多源 UI 收尾 | done | 2026-11-06/82 | 能力表驱动搜索/榜单/收藏/每日入口、最小分辨率筛选、空查询热门、收藏页含 wallhaven/bing、posts 快照补 source、1024 宽导航换行；DR-077（pexels 分支后于 DR-084 移除） |
| T-54 | 测试与文档同步 | done | 2026-11-06/83 | 09/06/02/03 已补两站契约、fixtures、TC-49~TC-52 与能力表；lint/typecheck/test 全绿 |

### M7 亮色外壳重构（新设计，2026-11-20）

| ID | 任务 | 状态 | 备注 |
|---|---|---|---|
| T-38 | 主题与玻璃背景 | done | 2026-11-20/96：亮色 token 默认 + 两套底色预设（`data-bg-preset`）+ `GlassBackground` 三光斑 + 设置页「外观」分组（暗色置灰），`config.json#appearance` 持久化（DR-093 / DR-094）；后按用户反馈复刻 fund-tracker 原动效参数并新增动效三档（DR-102）；lint / typecheck / test 全绿；P-49 待窗口内验证 |
| T-39 | 应用壳层与响应式 | done | 2026-11-21/99：新增 `AppShell` / `Sidebar` / `TitleBar` / `PageCard` 与 `navigation.ts`；侧栏五项直接位于玻璃背景、展开 180 / 收起 68、标题栏右侧开关记忆（localStorage）、进入 < 1100px 自动收起、右侧白卡随侧栏联动；移除旧顶部导航与 `app-shell` 样式（DR-095）；lint / typecheck / test 全绿；P-49 待窗口内验证 |
| T-40 | 首页工具栏 | done | 2026-11-21/100：新增 `HomeToolbar` / `SiteSelect` / `RankingTabs` / `TimeControl`，固定站点 → 搜索 → 榜单 → 时间单行不换行；时间控件常显、热门禁用，日=当天、周=日期范围（默认本周一至周日）、月=年+月；切站丢弃榜单与时间回首页；隐藏排序 / 评级 / R18 / 分辨率入口但保留能力，隐藏已看移到计数行右侧（DR-096 / DR-106）；期榜入参改为 `RankingPeriod`；lint / typecheck / test 全绿；P-52 待窗口内验证 |
| T-41 | 跨列瀑布流网格 | done | 2026-11-21/101：新增 `shared/layout-metrics.ts`（14px / 240px / 3 跨度 / 2.4 / 520px）与 `shared/masonry.ts`（skyline、跨度 1/2/3、等比不裁切、每批 1 张 2 列卡、全景退回 1 列）；新增 `MasonryGrid`（可视纵向区间虚拟化、追加不重排、列数变化按首张可见卡保持滚动、距底 300px 加载），首页结果区接入；`PostCard` 新增 `fill` 由槽位定高、信息条浮底；收藏页暂留 `PostGrid`（T-44）；DR-107；lint / typecheck / test 全绿；P-53 待窗口内验证 |
| T-42 | 卡片交互与 hover 浮层 | done | 2026-11-27/102：`PostCard` 改纯图片，新增 `HoverMeta`（宽 × 高 + 首个画师、不显示站点）与 `shared/hover-meta` 纯函数；已看 / 收藏 / 角标 / 多选 / 右键不变，计数行固定 12px（DR-098 / DR-108）；lint / typecheck / test 全绿；P-54 待窗口内验证 |
| T-43 | 覆盖式详情 | done | 2026-11-27/103 ~ 110：`ImageViewer` 重构为 `DetailOverlay` / `DetailInfoPanel` / `DetailQueue`，白卡内绝对覆盖（DR-099）；图片居中、信息栏覆盖图片、队列水平居中（DR-109）；移除顶部信息条、队列与信息栏仅靠近控件本体时显示（DR-110 / DR-111）；顶部居中液态玻璃 `×`（DR-112 / DR-113）；右侧箭头避让（DR-114）；信息面板收窄为 260px、低频信息进二级菜单、操作移右下（DR-115）；lint / typecheck / test 全绿（538 条），build 通过；P-55 待窗口内验证 |
| T-44 | 其余页与空错态 | done | 2026-11-27/111：五页统一「玻璃背景 + 单张白卡」（`PageCard` 已覆盖，补齐页标题 24px、页脚间距与每日卡圆角 / hover）；`EmptyState` / `ErrorState` 增加内联 SVG 简化插画（不引外链）；标签联想与搜索历史改圆角浮层 + 强调色 hover；首页确认无大标题（DR-100）；lint / typecheck / test 全绿；P-49 待人工验证 |
| T-45 | 收尾与文档同步 | done · 2026-11-27/112 | 02 §12 / §14 token 与组件清单按实现回写（字号 / 间距 / 圆角 / 光斑 / 底色、补 `PostGrid` / `ImageProgress` / `DiagnosticsPanel`）；09 新增 §3.9 TC-54~TC-60 与 §4 M7 人工验收；lint / typecheck / test 全绿（DR-101） |

---

## 3. 决策记录

| ID | 决策 | 理由 | 影响 |
|---|---|---|---|
| DR-145 | 窗口最大化状态持久化：新增 `src/main/window-state.ts`，把 `{ maximized }` 读写到 `userData/window-state.json`；`maximize` / `unmaximize` / `close` 时同步落盘，启动创建窗口后在 `ready-to-show` 里先 `maximize()` 再 `show()`，避免窗口模式闪现一帧 | 用户反馈「启动后设置最大化，下次打开仍是窗口模式」。窗口记忆若并入 `config.json`，设置页保存会按 `Settings` 形状整体回写并丢掉该字段，故单独落盘；读取或写入失败一律回落窗口模式，不阻断启动与退出 | `src/main/window-state.ts`（新增）、`src/main/index.ts`、`tests/unit/window-state.test.ts`；只记忆最大化，不记忆窗口宽高与位置；P-60 待实机重启复验 |
| DR-142 | 晴空玻璃的设置开关采用玻璃滑块，水平拖动跟手，松开后归位，点击和键盘仍可切换。卡片、详情工具栏和信息面板的收藏按钮共享星芒动效，收藏成功时播放，取消和失败时跳过 | 用户选定示例 04、08。当前应用的拖动滑块对应设置页的二元开关；收藏沿用星标与现有响应状态 | `Switch`、共享收藏按钮及其调用方；两项动效尊重减少动态效果设置 |
| DR-143 | 收藏状态只显示重新绘制的圆润五角星，移除星芒粒子；亮色玻璃主题使用玫瑰红，暗色主题使用高对比浅玫瑰色；成功收藏时仅五角星轻弹一下 | 用户反馈收藏只保留五角星，要求调整颜色与星形轮廓 | `renderer/components/ui/Icon.tsx`、`FavoriteButton.module.css`、收藏色 token；收藏成功动效只变换五角星本体 |
| DR-144 | 作者与上传者按 moebooru 字段接入：`author` → `post.uploader`；作者取首个 `type=artist` 标签，标签类型由 `/post.json` 的 `api_version=2&include_tags=1` 返回的 `tags` 表提供；`popular_recent` 不认 `api_version`，热门页用 `id:a,b,…`（只保留一个 `id:` 前缀，重复前缀只命中第一条）再取一次类型；站点不支持 v2 时按数组降级、标签全部 general | 2026-12-08 实测 yande `/post.json?api_version=2&include_tags=1` 返回 `{posts, tags}`（`anmi: artist`）且含 `author`；`popular_recent` 同参数仍返回数组；konachan 受 CF 限制未直接抓包，按同源引擎与官网属性清单实现，需真机确认 | `shared/models.ts`（`Post.uploader`）、`main/sites/moebooru.ts`、收藏 / 下载 IPC 快照 zod、`DetailInfoPanel`「更多信息」、`fixtures/yande/posts-safe-v2.json`、`moebooru.test`；P-59 |
| DR-146 | 安装器采用自研方案：Tauri v2 + WebView2 绘制界面，离线内嵌 win-unpacked 压缩包与卸载器，安装到 per-user 目录并写 HKCU 卸载键与快捷方式。windows-gnu 需要 `WebView2Loader.dll` 与 exe 同目录，故最外层用无依赖单文件外壳释放到 `%LOCALAPPDATA%\lepic-installer\runtime` 后启动；自动更新兼容 electron-updater：`--updated [/S] [--force-run]` 静默覆盖、打包生成 `app-update.yml` 与 `latest.yml`，并识别清理旧 NSIS 卸载键；卸载器保留 `%APPDATA%\lepic` 用户数据 | 用户选择自研安装器（Tauri v2、离线单文件、完整安装流程）。本机无 MSVC/Windows SDK，只能走 GNU 工具链，Tauri 的 WebView2 动态导入要求同目录 DLL；同时要兼容现有 electron-updater 自动更新链路 | `installer/`（`src-tauri/`、`ui/`、`uninstaller/`、`launcher/`）、`scripts/build-installer.mjs`、`package.json`（`installer` 脚本）、`eslint.config.mjs`、`.gitignore`；P-61 |
| DR-141 | 导航项与开关始终使用一行两列，图标固定在收起宽度对应的第一列，标签在第二列。展开后标签短暂淡入，收起时立即隐藏；方向箭头随侧栏宽度转向，减少动态效果时直接切换 | 收起时标签仍占据网格位置，切为单列后生成隐式第二行，图标被推到上方；切换网格与内边距还会造成横跳。用户补充需要轻量动画 | `Sidebar.tsx`、`Sidebar.module.css`；P-58 增加动画中的图标居中与文字显隐检查 |
| DR-140 | 侧栏展开后显示菜单文字，开始收起时立即隐藏。各入口与开关共用图标列；设置仍在最下方，开关继续只显示方向图标 | 用户明确需要显示菜单文字。更新 DR-139 对展开态文字的处理 | `Sidebar.tsx`、`Sidebar.module.css`；P-58 补侧栏检查 |
| DR-139 | 设置固定在侧栏最下方，纯图标的展开与收起开关在其上方。菜单两种状态均只显示图标，保留无障碍名称；所有菜单项与开关以同一侧栏宽度过渡居中 | 用户要求设置放在最下方、切换按钮只保留图标，并消除切换时的文字与不一致动画 | `Sidebar.tsx`、`Sidebar.module.css`；P-58 补侧栏检查 |
| DR-138 | 收起侧栏时以各按钮的实际可用宽度居中图标。底部开关沿用侧栏按钮的布局、图标槽及玻璃态，在两种状态下均显示方向图标 | 用户截图显示收起态图标偏右，底部开关图标不可见。原有固定内边距未考虑按钮和侧栏边框，同时底部开关的共享样式与侧栏尺寸规则冲突 | `Sidebar.tsx`、`Sidebar.module.css`；P-58 补侧栏检查 |
| DR-137 | 最大化期间约每 16 ms 重设 DWM 客户区边距，沿用既有 250 ms 刷新窗口与末次刷新，保留系统最大化转场 | 独立 Electron 窗口实测首次最大化约 190 ms 时 Acrylic 由 RGB (87,159,53) 降为深灰 (28,30,34)，同步刷新一次也会重现。持续短时刷新在探针中保持背景颜色稳定 | `src/main/index.ts`；P-57 增补冷启动首次最大化的过渡帧检查 |
| DR-136 | LePic 重新获得焦点时复用原生 Acrylic 窗口刷新，沿用当前帧及 250 ms 后两次重设 DWM 客户区边距，并继续推送窗口状态 | 用户报告另一个程序最大化后切回 LePic，毛玻璃退成深灰。现有 `focus` 处理只推送窗口状态，切回前台可以不经过 LePic 自身的最大化或还原事件 | `src/main/index.ts`；P-57 增补遮挡后切回与连续切换复验 |
| DR-135 | 瀑布流宽度取滚动区内画布的实际宽度，小窗口使用细竖滚动条 | Electron 800×560 缩窗截图中第三列被裁切且出现横向滚动条；画布需要响应滚动条与窗口引起的可用宽度变化 | `MasonryGrid.tsx`、`styles/index.css`；沿用列数、跨度和排序规则 |
| DR-134 | Acrylic 窗口上使用共用玻璃面板与控件；图卡悬停轻浮、镜面反光；详情由触发卡片位置墨水开合，返回、信息和队列使用固定可见入口 | 用户指定视觉规范升级，保留现有图片布局，提升图标辨识度与操作可发现性 | `docs/11-Visual-System.md`、渲染层；替代 DR-111 / DR-112 的隐式热区交互，保留站点数据流及浏览队列 |
| DR-133 | `pnpm dist` 改为 `pnpm build && electron-builder --win`，打包前强制构建 | 原脚本只打包不构建；`electron-vite dev` 不产出 `out/renderer` 且会覆盖上一次 build 结果，先 `pnpm dev` 再 `pnpm dist` 时安装包缺少渲染层文件，启动只有空白窗口 | `package.json`；打包产物必须同时包含 `out/main`、`out/preload`、`out/renderer` |
| DR-132 | `electron-builder.yml` 增加 `electronDownload.mirror: https://npmmirror.com/mirrors/electron/` | 国内直连 GitHub 下载 Electron 33.4.11 二进制时 `connect ETIMEDOUT 20.6.7.17:443`，打包在 packaging 阶段失败；npmmirror 镜像实测 200 可达 | `electron-builder.yml`；仅影响打包时 Electron 二进制的下载来源，不改运行时行为；首次打包会自动下载对应版本 zip |
| DR-131 | `electron-builder.yml` 增加 `npmRebuild: false`，打包不再触发 `@electron/rebuild` / node-gyp 重编原生模块 | 本机没有 Visual Studio，`electron-builder --dir` 重编 better-sqlite3 失败，且失败前已删除原有 `.node`，导致 `pnpm dev` 报「数据库初始化失败 / Could not locate the bindings file」；better-sqlite3 官方提供 Electron 33（ABI v130）预编译，可直接复用 | `electron-builder.yml`；打包直接使用 `node_modules` 内的 Electron 版 `better_sqlite3.node`；全新环境首次打包前需先用 `prebuild-install`（runtime=electron）准备该文件 |
| DR-130 | 去掉启动时调用 PowerShell 的行为：`removeNativeWindowBorder` 不再 spawn `powershell.exe` 做 P/Invoke，改为用 koffi 3.4.0（N-API 预编译）在进程内加载 `dwmapi.dll` 并调用 `DwmSetWindowAttribute(DWMWA_BORDER_COLOR = DWMWA_COLOR_NONE)`，去边框效果不变；FFI 加载或调用失败时静默回退系统默认边框 | 用户反馈每次启动电脑管家都提示应用在调用 PowerShell，行为敏感；该调用仅为 DR-126 去 1px 系统边框，非功能必需。koffi 为纯进程内 FFI，不产生任何子进程 | `src/main/index.ts`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`（`allowBuilds.koffi: true`）；`electron-builder.yml` 既有 `asarUnpack: '**/*.node'` 已覆盖 koffi 原生模块，主进程不再依赖 `node:child_process` |
| DR-129 | 深色系统主题下减弱玻璃高光：`WindowState` 增加 `systemDark`（主进程启动时把 `nativeTheme.themeSource` 临时切到 `system` 读 `shouldUseDarkColors`，读完立即还原为 config 主题），渲染层写入 `data-system-dark`；该状态下顶部亮线 `0.78 → 0.34`、左右 `0.30 → 0.12`、底部 `0.07 → 0.10` | 用户反馈「系统在深色主题时顶部高光过于显眼」；Acrylic 跟随系统深色把玻璃压暗，白色 1px 亮线对比过强。由于 `themeSource` 被 config 固定为 light，渲染层 `prefers-color-scheme` 反映不了系统主题，只能由主进程读取后经既有 `windowState` 通道下发 | `src/shared/ipc-contract.ts`、`src/main/index.ts`、`src/renderer/components/AppShell.tsx`、`GlassBackground.module.css`；仅启动时读取一次，运行中切换系统主题需重启生效；实测临时切换法在深色系统下读到 `SYSTEM_DARK=true`、还原后恢复 light |
| DR-128 | 最大化 / 全屏时隐藏玻璃边缘高光：`GlassBackground` 增加 `:global(html[data-window-maximized='true']) .root::after { display: none }` | 用户反馈「全屏应该不显示高光边缘」；窗口贴住屏幕边缘时顶部亮线会贴着屏幕边框，显得突兀。沿用 AppShell 已写入的 `data-window-maximized`（最大化与全屏都为 true），无需新增状态 | `GlassBackground.module.css`；恢复窗口后高光自动回来，不改变圆角与底色逻辑 |
| DR-127 | 增加玻璃边缘高光：`GlassBackground` 增加 `::after` 叠层，顶部 `inset 0 1px 0 rgba(255,255,255,0.78)` 亮线、左右 `0.30` 内反光、底部 `rgba(37,41,54,0.07)` 暗线，`border-radius: inherit` 跟随窗口圆角 | 用户建议「增加高光边缘会不会更像玻璃面板」；去掉系统边框后窗口缺少边缘定义，一层克制的内高光既补回边界又强化玻璃厚度 | `GlassBackground.module.css`；不改变底色、光斑与圆角；P-57 观感确认 |
| DR-126 | 去掉窗口 1px 系统边框：主进程创建窗口后调用 `DwmSetWindowAttribute(DWMWA_BORDER_COLOR = DWMWA_COLOR_NONE)`（用一次隐藏的 PowerShell P/Invoke）；同时回滚验证阶段临时移除的 `clip-path` / `--radius-window` 圆角裁切 | 用户反馈窗口有灰色边框。逐像素采样确认四边最外层均为 1px 灰色（左 170/上 178/右 175/下 146），先在渲染层移除圆角裁切验证后仍存在，判定为 Windows 11 为每个窗口绘制的系统边框（跟随系统深色模式偏灰），Electron 无对应 API；实测设置 `DWMWA_COLOR_NONE`（rc=0）后四边灰线消失 | `src/main/index.ts`（新增 `removeNativeWindowBorder`）；仅 Windows 生效，调用失败自动回退系统默认边框；圆角仍由渲染层 `clip-path` 控制；P-57 待重启复验 |
| DR-125 | 标题栏窗口按钮：32×30 → 40×32、图标 14 → 16、按钮间距 2 → 4；标题栏加 `margin-right: -16px` 抵消外壳内边距，再 `padding-right: 5px`，使按钮上边距（(42−32)/2 = 5px）与右边距相等 | 用户反馈右上角按钮偏小、位置需要「上边距与右边距相等」；原实现上边距 6px、右边距 16px，明显右偏 | `TitleBar.module.css`、`TitleBar.tsx`；标题栏高度 42px 与窗口 IPC 不变 |
| DR-124 | 最终玻璃形态：恢复 `backgroundMaterial: 'acrylic'` 与 `roundedCorners`（去掉 `transparent`），渲染层改为「薄四色底 + 高饱和光斑」——渐变四段回到 `0.30`，光斑 alpha `0.58 / 0.54 / 0.52 / 0.52`、`opacity .82`，根层不再叠加 `backdrop-filter`；中性预设 0.40；噪点层保持移除 | 用户否掉「透桌面」版本（太透），选定彩色通透版：紫 / 蓝 / 粉大面积柔光、整体浅紫、不直接看到桌面。该形态需要 Acrylic 提供亮度与桌面模糊，同时用高饱和光斑盖住 Acrylic 的灰罩；二次 `backdrop-filter` 只会继续压色，故去掉 | `src/main/index.ts`、`src/renderer/styles/tokens.css`、`src/renderer/components/GlassBackground.module.css`；取代 DR-123 / DR-122；光斑几何、动效三档与圆角不变；P-57 需重启窗口复验 |
| DR-123 | （已被 DR-124 取代）透明窗口 + 渲染层自绘薄白玻璃：去掉系统材质、`GlassBackground` 改为 `rgba(255,255,255,0.66) → rgba(243,246,255,0.58)`、删除噪点层、光斑 alpha 降至 0.50 左右 | 实测 Acrylic 在深色壁纸下输出中性灰 `#949494`，试图用自绘玻璃彻底去灰；但失去桌面模糊后透明度过高、整窗偏暗，用户判定「太透」 | `src/main/index.ts`、`GlassBackground.tsx`、`GlassBackground.module.css`、`tokens.css`；由 DR-124 取代 |
| DR-122 | 背景「去灰」初版：设计稿渐变不透明度 68% → 82%，四个光斑 alpha 各提高约 0.1、整体 `opacity` .78 → .82；移除 `GlassBackground` 根层的 `backdrop-filter`（Acrylic 已由 DWM 模糊）。已被 DR-123 取代：提高不透明度会让玻璃更不透明，方向与「通透」相反 | 用户反馈背景「灰蒙蒙」；当时判断为 Acrylic 灰白底透过半透明渐变 + 互补色光斑互相中和 | `src/renderer/styles/tokens.css`、`GlassBackground.module.css`；由 DR-123 取代 |
| DR-121 | 移除 `PageCard` 的纯白底、边框、圆角和阴影，保持其布局容器透明；页面内容直接呈现在毛玻璃渐变背景上 | 用户要求取消纯白面板，只保留毛玻璃窗口和上层内容 | `src/renderer/components/PageCard.module.css`、`PageCard.tsx`；页面结构与内容不变 |
| DR-120 | 背景改为四个紫 / 蓝 / 粉 / 橙大面积模糊色块，以不同轨迹、20–24s 周期缓慢流动，叠加 3% 静态单色噪点；保留两套底色预设、原生毛玻璃和 `system/reduced` 动效停用规则 | 用户提供小红书视频并限定 01:19–01:30 的流动渐变背景；该片段表现为四个柔和色块交叠流动 | `GlassBackground.tsx`、`GlassBackground.module.css`、`styles/tokens.css`；不新增依赖；动效需重启窗口人工观感验收 |
| DR-119 | T-67 二次修正：取消 `transparent: true`，改用非透明无边框窗口 + `roundedCorners`，由 DWM 按系统圆角裁切 Acrylic；删除 setShape 与 22px 圆角逻辑；新增 `--radius-window: 8px`，最大化时置 0；GlassBackground 根层同步圆角 | 用户反馈 22px 弧度过大且圆角外仍有直角方块；透明窗口在 Windows 下按矩形图层合成，setShape 无法裁切 Acrylic 材质 | main/index.ts、styles/index.css、styles/tokens.css、GlassBackground.module.css；已在真实窗口截图确认；P-57 其余项仍需人工复验 |
| DR-118 | T-67 补充：Windows 窗口按 22px 圆角设置原生绘制区域，最大化或全屏时恢复矩形；渲染层同步裁切；两套原有渐变改用 68% 透明色，保留全部动态光斑与减少动态效果设置 | 用户要求整窗四角圆角，并在半透明毛玻璃上保留渐变和动态圆形；仅背景圆角无法裁切系统 Acrylic | main/index.ts、AppShell.tsx、styles/index.css、styles/tokens.css、GlassBackground.module.css；P-57 需重启人工确认 |
| DR-117 | T-67 使用透明 BrowserWindow、透明首帧底色与 Windows Acrylic 材质；根背景透明，GlassBackground 使用 22% 主题底色及背景模糊，保留光斑 | 用户要求窗口背景呈现半透明毛玻璃；原不透明底色遮挡了窗口背后的内容 | main/index.ts、shared/constants.ts、styles/index.css、GlassBackground.module.css；P-57 待重启后人工验证；实际桌面模糊尚未验证 |
| DR-116 | 每日壁纸不实现「最近一个月 + 月份选择」：实测 Bing `HPImageArchive.aspx` 的 `n` 上限为 8（`n=31` 仍返回 8 张）、`idx≥8` 反复返回同一批最旧 8 天，官方接口只保留最近 8 天，无法取整月。改为布局调整：8 张卡片固定 4×2 网格，`grid-template-rows` 与列均为 `1fr`，网格 `flex: 1` 随窗口等分铺满内容区；卡片改为纵向 flex、图片区 `flex: 1` + `object-fit: cover` 裁切填充，取消固定 16:9 与内容区滚动；版权文案压缩为单行，最小 800×560 窗口不溢出 | 用户确认「那就算了」，只要求 8 张壁纸按窗口大小铺满、不留空白；8 张图与任意窗口比例无法同时「等比例 + 无留白」，只能接受按格裁切；固定 4×2 是 8 张图唯一能整除且不留空格的行列组合 | `src/renderer/pages/DailyPage.module.css`（`.content` / `.grid` / `.card` / `.cardOpen` / `.cardImage` / `.cardMeta` / `.cardCopyright`）；02 §1 / §14.1 / §15；无逻辑、IPC、适配器改动；P-56 |
| DR-106 | T-40 实现细节：期榜入参合并为 `RankingPeriod` 判别联合（`popular` / `day+date` / `week+range` / `month+date`），周榜由界面区间直接生成 `date:<开始>..<结束>`，起止同日沿用单日写法；切类默认当期（当天 / 本周一至周日 / 当月），DR-091 的「上一个完整周期」与周数下拉作废；工具栏四项在任何状态（含已提交关键词）都常显，点击榜单类型或时间控件即回到该榜单视图并保留搜索框文本（回车才重新搜索）；隐藏已看开关移到计数行右侧，排序 / 评级 / R18 / 最小分辨率不进入工具栏（`resolutionFilter` 能力与 `queryWithResolution` 保留）；首页移除大标题，计数行改 12px 小字 | 新设计（02 §2.1 / §4）要求工具栏稳定、时间控件不得隐藏，控件显隐会让四项顺序与位置跳动；DR-088「提交关键词后隐藏榜单控件」与「周数下拉 / 默认上一个完整周期」在新设计下无法同时成立。周榜允许任意起止日期，必须由界面传入区间而不是从单日反推 ISO 周；把榜单点击定义为回到榜单视图，避免控件状态与结果区不一致，同时沿用「切站保留搜索框文本但不自动重搜」的既有语义 | `src/shared/rankings.ts`（`RankingPeriod` / `RankingRange` / `defaultRankingPeriod` / `weekRangeOf` / `sameRankingPeriod` / `compareRankingDates`，移除 `defaultRankingDate`）、`src/shared/ipc-contract.ts`（`PostsRankingsInput.period`）、`src/main/ipc/rankings-input.ts`（判别联合 zod + 区间校验）、`src/main/sites/{types,moebooru}.ts`、`src/main/ipc/handlers/posts-rankings.ts`；新增 `components/{HomeToolbar,SiteSelect,RankingTabs,TimeControl}.tsx` + 模块样式、`pages/SearchPage.module.css`；`SearchPage` 重写工具栏与计数行；02 §2.1 / §4 / §14.1 / §15、03 §5 / §7、06 §5、09 用例口径同步；P-52 |
| DR-093 | 视觉基调改为「亮色玻璃壳层 + 右侧不透明白卡」：侧栏直接位于背景上、无独立卡片、无搜索项；明暗双主题但本期只实现亮色，暗色入口置灰标「即将支持」；亮色提供两套底色预设（设计稿粉紫蓝渐变 / 中性白灰 `#fdfbfb → #ebedee`），可一键切换并持久化 | 用户按新设计图确定视觉基准（`design/设计方案.md` + `主界面功能项.png`），并要求先做亮色；两套底色用于适配不同壁纸内容（粉紫较活泼、中性白灰更克制） | `styles/tokens.css`、`shared/theme.ts`、新增 `AppShell` / `GlassBackground` / `PageCard`；02 §1 / §12 / §14.2；旧 `nativeTheme.themeSource='dark'` 改为亮色默认；暗色 token 保留但不可选 |
| DR-094 | 背景光斑直接复用 fund-tracker 登录页参数：3 个光斑 550 / 600 / 500px、`blur(100px)`、`opacity .7`、橘 / 蓝 / 粉、周期 16 / 20 / 14s，只动 `transform`；`prefers-reduced-motion` 下停用动画 | 用户明确要求照搬该实现；只动 transform 可避免每帧重算模糊，保证滚动不掉帧 | `GlassBackground` 组件与 `*.module.css`；02 §12 / §14.2；不新增依赖、不使用外链图片 |
| DR-095 | 外壳：侧栏五项（首页 / 每日壁纸 / 收藏 / 下载 / 设置）、展开 180px / 收起 64–76px、展开收起按钮在标题栏右侧并记忆状态、窗口 < 1100px 自动收起；右侧白卡随侧栏宽度联动；标题栏 42px；窗口默认 1080×720、最小 800×560 不变 | 设计稿要求菜单融入背景层且不覆盖内容卡片；现有窗口尺寸已被 P-42 验证，本次不改 | `AppShell` / `Sidebar` / `TitleBar` / `PageCard`；替换 `App.tsx` 顶部五页导航；02 §1 |
| DR-096 | 首页工具栏固定为「站点下拉 → 标签搜索 → 热门 / 日 / 周 / 月 → 时间控件」，永远单行不换行；时间控件始终显示，热门时禁用、日榜为日期（默认当天）、周榜为日期范围、月榜为年 + 月；切站不保留榜单类型与时间、直接回新站点首页；排序 / 评级 / R18 / 最小分辨率不进入工具栏，能力与代码保留（覆盖 DR-091 的默认上一个完整周期与周数选择，覆盖 DR-088 的切站保留榜单） | 新设计与用户确认：工具栏必须稳定、时间控件不得隐藏；周榜日期范围与月榜年月更直观；排序 / 评级 / R18 / 分辨率属于低频项，避免挤占单行空间 | `SearchPage` 工具条重写为新 `HomeToolbar`；`src/shared/rankings.ts` 周榜改区间入参（ISO 周辅助保留）；02 §2.1 / §4；DR-091 的默认期与周数下拉作废，DR-092 的 `date:` 查询不变 |
| DR-107 | T-41 瀑布流实现细节：列数取 `clamp(3, floor((W + G) / (240 + G)), 6)`、基准列宽 `(W − (列数−1)×G) / 列数`（等分到网格边缘）；全景图（宽高比 ≥ 2.4）放不下 3 列时**退回 1 列**、不降级成 2 列，也不占用 2 列名额；2 列卡取每批**第一张**满足「提升后高度 ≤ `min(可视高×60%, 520px)`」的卡片，不再额外加宽高比门槛（高度上限已隐含比例要求）；批次边界由 `MasonryGrid` 维护（列表追加视为新批次，列表被替换或过滤变短则从 0 重算）；瀑布流卡片用 `post-card--fill` 由外层槽位给定宽高、图片按原比例铺满，信息条暂时浮在底部且不占高度，T-42 再改为 hover 浮层；列数变化时整体重算并按「首张可见卡」恢复滚动位置；`FavoritesPage` 仍用 `PostGrid`，收藏时间轴由 T-44 处理 | 02 §2.2 只给出结果约束，未规定 2 列卡的挑选顺序与 3 列失败后的降级路径；「退回 1 列」是文档明写的行为，不能自行降级为 2 列；卡片若保留 40px 信息条在流内，槽位高度将无法等于 `宽 ÷ 原图比例`，必然裁切或留白，因此 T-41 先让信息条脱离文档流，T-42 再补 hover 语义 | `src/shared/layout-metrics.ts`、`src/shared/masonry.ts`、`src/renderer/components/MasonryGrid.tsx`、`PostCard`（新增 `fill`）、`styles/index.css`、`tests/unit/masonry.test.ts`；02 §2.2；P-49 / P-53 |
| DR-108 | T-42 实现细节：`PostCard` 删除常显信息条、rating 色点与评分，卡片只保留缩略图；新增 `shared/hover-meta.ts#postHoverMeta` 生成尺寸文案（`1920 × 1080`，宽高间保留空格）与首个 `type=artist` 标签名，无画师时只显示尺寸；`HoverMeta` 绝对定位在图片底部渐变上、`pointer-events: none`，仅在 `.post-card:hover` / `:focus-within` 时淡入；多选态仍显示该浮层（仅信息展示，不属于 DR-048 要隐藏的收藏 / 角标 / 勾选控件）；收藏页 `PostGrid` 因共用 `PostCard` 同步变为纯图片卡；结果计数行由 11px 固定为 12px | DR-098 与 02 §2.2 / §6.2 要求卡片无信息条、尺寸与画师按需查看；浮层必须覆盖图片、不占卡片高度，才能保持瀑布流槽位尺寸与滚动稳定性；尺寸与画师挑选是纯逻辑，抽到 `shared` 便于单测 | `src/shared/hover-meta.ts`、`src/renderer/components/HoverMeta.tsx` + `.module.css`、`src/renderer/components/PostCard.tsx`、`src/renderer/styles/index.css`（移除 `.post-card__meta*` / `.post-card__rating*`）、`src/renderer/pages/SearchPage.module.css`、`tests/unit/hover-meta.test.ts`；02 §2.2 / §6.2；P-54 |
| DR-109 | T-43 详情布局修正：图片画布改为绝对铺满白卡并按水平 / 垂直居中；底部图片队列改为 `left: 50%` + `translateX(-50%)` 水平居中；右侧信息栏改为 `position: absolute` 覆盖在图片右侧上方，不再作为 flex 列挤压图片；顶部工具栏与左右箭头改为绝对定位浮层；边缘唤出热区由 48px 扩大到 120px | 用户实测反馈：图片因右侧信息栏与箭头占位而偏左，队列贴左下、边缘触发区太窄。信息栏覆盖图片后，图片以整块白卡为基准居中；扩大热区降低唤出难度 | `src/renderer/components/DetailOverlay.module.css`、`src/shared/viewer.ts#DETAIL_EDGE_HOTZONE`；02 §5.0 / §5.2；P-55 |
| DR-110 | T-43 详情交互修正：移除顶部信息条（计数 / 缩放值 / 关闭按钮），关闭仅保留 Esc 与点击遮罩区域；底部图片队列与右侧信息栏改为仅鼠标悬停详情区域时显示，指针移出即隐藏，不再使用 1s 计时与边缘热区唤出；左右箭头保持常显；随之删除 `DETAIL_CONTROLS_HIDE_MS` / `DETAIL_EDGE_HOTZONE` / `isNearDetailEdge` 及 4 条单测 | 用户反馈顶部信息条不需要，队列与详情应只在 hover 时出现；hover 语义比边缘热区更直接，移除计时与热区后逻辑更简单，也避免了打开后 1s 内控件干扰图片浏览 | `src/renderer/components/DetailOverlay.tsx`、`DetailOverlay.module.css`、`src/shared/viewer.ts`、`tests/unit/viewer.test.ts`；02 §5.0 / §5.2；P-55 |
| DR-111 | T-43 hover 触发区收窄：显隐条件由「整块白卡 hover」改为「指针进入右侧信息栏或底部队列本体外扩 24px 的矩形」；新增 `infoSlot` / `queueSlot` 槽位承载定位与 ref，供 `getBoundingClientRect` 命中检测；两个区域任一命中时信息栏与队列一起显示，移出热区立即隐藏；控件隐藏态仍保留布局尺寸用于命中，但不拦截指针 | 用户反馈整块白卡触发范围过大，鼠标在图片上移动就会弹出面板，期望只在控件附近触发；用矩形外扩而非真实占位层，既不阻断图片拖动，也提供少量容错 | `src/renderer/components/DetailOverlay.tsx`、`DetailOverlay.module.css`；02 §5.0 / §5.2；P-55 |
| DR-112 | T-43 顶部返回按钮：白卡顶部居中新增 36px 圆形返回按钮（`aria-label="返回"`），指针进入白卡顶部约 96px 区域时淡入，移出即隐藏；点击调用 `onClose` 退出详情；按钮绝对定位 `z-index: 30`，隐藏态 `pointer-events: none` 不拦截图片操作 | 用户要求提供明确的退出入口，避免只能依靠 Esc 或点击遮罩；放在顶部中间符合常见看图器习惯，且不影响图片居中 | `src/renderer/components/DetailOverlay.tsx`、`DetailOverlay.module.css`；02 §5.0 / §5.2；P-55 |
| DR-113 | T-43 顶部按钮改为液态玻璃关闭按钮：内容由 `←` 改为 SVG `×`（22px、圆头描边），按钮尺寸 36 → 48px；样式改为半透明渐变 + 18px 背景模糊 + 180% 饱和 + 内高光 + 深色外轮廓与投影，hover 放大 1.06；显隐仍为指针进入顶部约 96px 区域出现、点击退出 | 用户反馈原按钮图标过小、样式不佳，且大量图片为白底时按钮容易看不见；液态玻璃叠加 1px 深色轮廓与投影，保证亮暗背景都有对比，X 号比返回箭头更符合「退出详情」语义 | `src/renderer/components/DetailOverlay.tsx`、`DetailOverlay.module.css`；02 §5.0；P-55 |
| DR-114 | T-43 信息栏遮挡右侧翻页按钮：信息栏显示时右侧箭头左移到 `right: calc(340px + 8px)`，并给 `right` 增加过渡；hover 命中新增右侧箭头自身矩形，避免指针移向箭头时面板收缩导致箭头回弹 | 用户反馈信息栏把下一页按钮挡住；直接抬高 z-index 会让箭头压住面板内容，左移方案保证箭头完整可见、不与面板内容重叠且可点击 | `src/renderer/components/DetailOverlay.tsx`、`DetailOverlay.module.css`；02 §5.2；P-55 |
| DR-115 | T-43 信息面板重设计：宽度 340 → 260px（`--detail-info-width`），常驻仅尺寸、文件大小与标签；评分 / 分级 / 上传时间 / 来源收进「更多信息」弹层；收藏、打开文件夹与下载固定在面板右下，格式菜单改为向上展开；下载进度 / 错误显示在按钮上方；右侧箭头让位距离改用同一宽度变量 | 用户反馈信息栏占位过大，除分辨率 / 大小 / 标签外很少使用；紧凑布局减少对图片的遮挡，高频操作固定在右下更易触达，低频元信息收进二级菜单 | `src/renderer/components/DetailInfoPanel.tsx`、`DetailOverlay.module.css`；02 §5.2；P-55 |
| DR-097 | 结果网格改为纵向跨列瀑布流：基准列宽随容器等分（`clamp(3, floor((W+G)/(240+G)), 6)` 列）、卡片跨度 1/2/3、`宽 = 跨度×基准列宽+(跨度-1)×G`、`高 = 宽 ÷ 原图宽高比`；按结果顺序放入最矮的连续列组（skyline、同高取最左），列底允许参差；每批最多 1 张 2 列卡，3 列仅宽高比 ≥ 2.4 的全景且提升后高度 ≤ `min(内容区可视高×60%, 520px)`；1 列卡不限高；间距统一 14px、卡片之间与网格边缘一致，不裁切、不拉伸、不补白；旧卡固定、新批次只填最矮列、距底 300px 加载；虚拟化按可视纵向区间渲染 | 用户选定 Pinterest 式纵向瀑布流，并要求「卡片不能有留白、间隙与全局图片一致」；列底参差是顺序优先与不裁切、不限高共同作用的必然结果，强行对齐只能靠裁切/拉伸/补白，均被用户否决 | 新增 `MasonryGrid` 取代 `PostGrid` 行虚拟化；`shared/layout-metrics.ts` 新增 masonry token；02 §2.2 / §12 / §14.2；`@tanstack/react-virtual` 仅保留给列表页；P-49 人工验收 |
| DR-098 | 卡片改为纯图片：无信息条、无内边距、无文字留白；左上 ★ 常显，右上角标与多选勾选框 hover / focus-within 显示，已看仅变暗；hover 浮层显示「宽 × 高」，存在 `type=artist` 标签时追加首个画师，不显示站点名 | 设计稿要求「不显示多余文字说明」，尺寸信息改为按需查看；去掉信息条后卡片高度完全由图片比例决定，符合瀑布流排布 | `PostCard` / `HoverMeta`；02 §2.2 / §6.2；评分 / 分辨率不再常显，rating 由设置页 R18 过滤与详情信息面板承载；角标 / 多选 / 右键规则不变 |
| DR-099 | 详情改为页面内覆盖面板：侧栏与外壳仍在，覆盖右侧白卡；打开时顶部工具栏、右侧信息栏、底部队列与左右箭头一起显示，1s 后一起淡出；鼠标靠近任意边缘全部出现；切图沿用当前显隐状态、不重新计时；图片先用结果页缩略图占位，再换更清晰的 sample（原图仍只在下载时获取，DR-104 / DR-105） | 用户确认覆盖式与自动隐藏；一起显隐可避免元素错位，切图不重新计时避免连续浏览时反复闪出 | `ImageViewer` 重构为 `DetailOverlay` + `DetailInfoPanel` + `DetailQueue`；02 §5.0；缩放 / 拖动 / 下载格式 / 收藏 / 关注 / 已下载态与快捷键全部保留 |
| DR-100 | 每日壁纸 / 收藏 / 下载 / 设置统一为「玻璃背景 + 单张白卡」，收藏保持纵向时间轴、每日壁纸布局不变；空 / 错态改用 CSS / 内联 SVG 简化插画；联想下拉与搜索历史按新样式；首页去掉大标题，结果计数改 12px 小字 | 设计稿要求全应用视觉统一；外链插画会破坏离线可用与「网络只走主进程」约束 | `AppShell` / `PageCard` 覆盖五页；`SearchBar` 联想浮层与 `EmptyState` / `ErrorState` 样式；02 §1 / §2.5 / §3 |
| DR-102 | 光斑动效按 fund-tracker `login.css` 原样复刻：橘 `rgba(255,130,0,.35)`、蓝 `rgba(0,120,255,.28)`、粉 `rgba(255,45,85,.28)`，位置 `top/left -10%/-5%`、`bottom/right -10%/-5%`、`top 30%/left 25%`，关键帧含 `translate(120~160px)` 与 `scale(.85~1.2)`；外观新增「动效」三档：跟随系统（默认，读取 `prefers-reduced-motion`）/ 减少动态效果 / 完整动效（后两者为应用内覆盖） | 用户反馈：看不出光斑移动，且设置中没有「减少动态效果」选项。原实现位移仅 60~90px 且无缩放，视觉上近似静止；Windows 关闭动画时 `prefers-reduced-motion: reduce` 直接停用动画，用户也无从改回。三档控制在保留系统偏好的同时，允许在关闭系统动画的机器上恢复动效 | `AppearanceConfig.motion`（`config.json#appearance`）、`src/renderer/theme.ts`（`data-motion`）、`GlassBackground.module.css` / `styles/tokens.css`（原参数与覆盖规则）、`SettingsPage` 外观分组、`tests/unit/theme.test.ts`；02 §9 / §12、04 T-38、07 T-38/P-49 |
| DR-101 | 原 T-38 ~ T-45（`docs/10` 旧外壳方案：顶部导航、状态栏、深色默认）重新定义为 M7 亮色外壳重构八个任务；`docs/10` 仅作历史参考，不再作为实施依据 | 新设计已替代旧外壳方案的视觉与交互前提，沿用编号避免看板断裂 | 04 §2 M7、04 §1 里程碑、07 §2 看板；02 §15 变更记录；后续按 T-38 → T-45 顺序领取 |
| DR-105 | 查看器缩略图占位：`ZoomLayer` 新增 `previewSrc`，取值优先级为 `originalSrc ?? sampleSrc ?? previewSrc`；打开查看器先用结果页 `previewUrl` 占位，sample 就绪后替换；sample 加载中仍显示居中进度条，失败时在缩略图上显示错误与重试 | 用户明确三级品质：结果页缩略图 → 查看器 sample（低于原图）→ 原图（仅下载）。sample 体积大于缩略图、首帧需等待，直接展示空白或进度条不如先复用网格已缓存的缩略图 | `src/renderer/components/ZoomLayer.tsx`、`src/renderer/components/ImageViewer.tsx`；02 §5.1；原图仍只在下载时获取（DR-104 不变），不新增 IPC、不直连新图片域名 |
| DR-104 | 查看器完全不加载原图：移除原图快照与放大触发的按需加载，`ZoomLayer` 的 `originalSrc` 恒为 `null`；原图只在下载时由下载队列按 `fileUrl` 获取；移除原图进度与原图失败提示 | 用户进一步确认：放大也不需要加载原图，只有下载需要。查看器因此只承担 sample 流量，yande 窄链路下放大不再触发大文件下载 | `src/renderer/components/ImageViewer.tsx`；02 §5.1、07 T-64/P-50；取代 DR-103（本行原编号 DR-094，因与新设计 DR-093 ~ DR-102 冲突重编为 DR-104）；T-43 覆盖式详情沿用「只加载 sample」规则。原图在线查看能力不再存在，需要原图时只能下载后用系统查看器打开 |
| DR-103 | 查看器原图改为按需加载（已被 DR-104 取代）：打开详情只请求 sample；`ImageViewer` 以 `${site}:${id}` 作为原图请求键，仅当 `transform.zoom > 1` 时把 `fileUrl` 传给 `useImageSnapshot`，切图后键不匹配即自动失效；原图进度与失败提示只在该图已请求后展示 | 用户反馈：现在打开图片详情就默认开始加载原图，该行为应删除。yande 直连带宽实测仅约 30–90 KB/s，sample 与原图同时下载会互相抢带宽、拖慢详情首屏 | `src/renderer/components/ImageViewer.tsx`；02 §5.1；后续由 DR-104 取代，查看器不再加载原图 |
| DR-092 | T-63 期榜返回量与翻页：`buildRankingPath` 只在热门保留 `/post/popular_recent.json?period=1d`；日/周/月榜改为 `/post.json?tags=<date 表达式> order:score&limit=100&page=N`，其中日榜为 `date:YYYY-MM-DD`，周榜按 ISO 周取周一至周日的区间 `date:<周一>..<周日>`，月榜为 `date:<1日>..<月末>`（月末按实际天数）；`buildRankingPath` 内部用 `rankingDateRange` 归一化，周榜对周内任意一天都换算成同一区间 | 用户反馈：其他平台日周月榜返回的图片不止这么点。会话 94 经代理实测：`popular_by_day/week/month` 无论 `limit`/`page` 如何都固定返回 40 条（`page=1` 与 `page=2` 的字节数、条数、首尾 id 完全相同），这是「图片太少」的真实原因；而 `/post.json` 的 `date:` 单日/区间 + `order:score` 实测可用——单日 2026-10-20 共 83 条（`page=2` 为空），周区间 2026-10-19..25 与月区间 2026-10-01..31 的 `page` 1/2/3 各返回 100 条；两者排序与 `popular_by_day` 的前 40 条大体一致（`date:` + `order:score` 会额外包含 popular 未列出的作品） | `src/shared/rankings.ts`（`rankingDateRange` 与 `buildRankingPath`）、`tests/unit/rankings.test.ts`、`tests/unit/moebooru.test.ts`；02 §4、03 §5.1、04 T-63、06 §5、09 TC-61、07 T-63/P-48；无新增依赖。残余：`order:score` 按当期原始评分排序，与站点 `popular_by_*` 的加权口径可能有个别位次差异；R18 与黑名单仍按页本地过滤，关闭 R18 时每页可见数会少于 100 |
| DR-091 | T-62 榜单期选择与默认期：日榜保留 `<input type="date">`；周榜改为「周历年份 + 周数」两个下拉（ISO 8601，周一为一周开始），请求时换算为该周周一日期；月榜改为「年份 + 月份」两个下拉，请求仍只带 `year`/`month`；切到日/周/月榜时默认上一个完整周期（昨天 / 上周 / 上月），当年只到当前周/当前月，未来期不可选；计数行追加当前期标签（`formatRankingPeriodLabel`）；新增 `isoWeekOf` / `dateFromIsoWeek` / `isoWeeksInYear` / `defaultRankingDate` / `shiftRankingDate` 辅助 | 用户反馈：其他平台日周月榜返回的图片更多；且周榜应选周数、月榜应选月份。原实现把「今天」当作日/周/月的锚点，进行中的当天/本周/本月榜单数据不完整，切换榜类后结果明显偏少；单一日期选择器也无法表达周数与月份。改为按完整期默认并允许选择周数/月份，日/周/月请求参数结构保持不变 | `src/shared/rankings.ts`（周历与默认期辅助）、`src/renderer/pages/SearchPage.tsx`（期选择控件与切类默认值、计数行期标签）、`tests/unit/rankings.test.ts`（ISO 周与默认期用例）；02 §4、04 T-62、09 TC-58、07 T-62/P-47；无新增依赖。残余：周数采用 ISO 8601（周一开头），站点自身的周界若不同，所选周可能有一两天的偏移；热门仍固定 40 条单页 |
| DR-090 | T-61 首页翻页到底与加载条抖动修复：`loadMore` 失败时置 `pagingErrorRef`，触底不再自动重试，仅保留底部错误条上的「重试」（`handleRetry` 清除标记）；追页合并后若无新增条目（站点深翻返回重复页 / 已到底）即 `hasMore=false`；新增 `postsRef` 同步镜像列表，避免与 React 提交时序竞争；`PostGrid` 加载提示改为固定 44px 常驻槽位（`data-loading` 只切换文案与分隔线），移除 `position: sticky`，不再覆盖末行卡片 | 用户反馈：在榜单向下翻到底部没有加载出新图片，「正在加载更多」footer 反复抽搐并导致整页上下闪动。根因是追页未推进后 `hasMore` 仍为 true，用户停留在底部时每个滚动事件都会再次发起请求；`loadMore` 开头 `setError(null)` 会先移除底部错误条、失败后再加回，错误条属于 flex 布局，导致内容区反复伸缩；原 `sticky bottom` 加载条还会覆盖末行卡片 | `src/renderer/pages/SearchPage.tsx`（`pagingErrorRef` / `postsRef`、失败暂停与手动解锁、无新增即到底）、`src/renderer/components/PostGrid.tsx`（常驻固定高度加载槽）、`src/renderer/styles/index.css`（`.post-grid__loading`）；02 §2.2/§2.3、04 T-61、09 TC-60、07 T-61/P-46；无新增依赖。残余：到底与失败暂停都没有额外文案提示，错误条自身承担重试入口 |
| DR-089 | T-60 诊断并入设置：删除独立「诊断」导航页与 `DiagnosticsPage`（含模块样式），诊断 UI 组件化为 `components/DiagnosticsPanel` 并作为设置页末端 `SettingsSection`「诊断」分组；设置页副标题补充「诊断」；诊断行为（站点切换、六项检测、逐项建议/耗时、复制报告、只读不触发 CF）保持不变；导航收敛为五页（首页 / 每日壁纸 / 收藏 / 下载 / 设置） | 用户反馈：诊断放进设置里。诊断属于低频排障入口，与网络代理、IP 映射、下载目录等设置项强相关，放在设置页能减少顶部导航宽度；原页面仅是对六项探测结果的展示，不含独立状态，组件化后嵌入不改变任何 IPC 或探针逻辑 | `src/renderer/App.tsx`（导航与页面收敛）、`src/renderer/pages/SettingsPage.tsx`（末端诊断分组）、新增 `src/renderer/components/DiagnosticsPanel.tsx` 与 `DiagnosticsPanel.module.css`、删除 `src/renderer/pages/DiagnosticsPage.tsx` 与 `DiagnosticsPage.module.css`；02 §1/§10、03、04 T-60、09 TC-59、07 T-60/P-45；无新增依赖。残余：诊断分组位于设置页末尾，需向下滚动；设置页常驻挂载，诊断结果在切换到他页后仍保留（符合预期） |
| DR-088 | T-59 榜单并入首页：删除独立「榜单」页签与 `RankingPage`（含 `RankingPage.module.css`），导航由七页收敛为六页（首页 / 每日壁纸 / 收藏 / 下载 / 设置 / 诊断）；首页工具条新增热门/日/周/月类型按钮与日期选择（仅当前站点具备 `rankings` 能力时显示），首页默认「热门」即启动页内容；切换类型/日期时若处于首页模式则按当前站点重载，已提交关键词时控件隐藏；新增 `search-date` 样式；移除 App 层 `externalQuery` 转发与 `SearchPageProps` | 用户反馈：榜单与搜索功能重复，希望合并成首页。现有首页已承载搜索框、站点切换、网格、查看器、批量下载与收藏，榜单页除类型/日期外全部重复；把类型与日期作为首页工具条即可覆盖原榜单能力，减少一次页面跳转并去掉 App 层为榜单标签跳转准备的外部查询协议。landscape 下工具条在 800 宽仍可换行，日期输入复用分辨率筛选尺寸 | `src/renderer/pages/SearchPage.tsx`（`rankingKind` / `rankingDate` / refs、`listRankings` 按类型与日期、榜单控件、首页空态与计数文案）、`src/renderer/pages/App.tsx`（导航与页面收敛）、`src/renderer/styles/index.css`（`.search-date`）、删除 `RankingPage.tsx` 与 `RankingPage.module.css`；02 §1/§4、04 T-59、09 TC-58、07 T-59/P-44；无新增依赖。残余：榜单类型与日期不持久化，重启回到热门；榜单模式与关键词搜索共用同一列表状态，切换会清空当前列表 |
| DR-087 | 修订 DR-085 的首页内容来源：yande / konachan 首页由当日榜（`popular_by_day`）改为 24 小时热门（`listRankings({kind:'popular'})` → `/post/popular_recent.json?period=1d`），仅取单页（`homePagingEnabled` 在首页 + `ranking` 时返回 false，不再请求第 2 页）；wallhaven 仍为空查询 `sorting=toplist&topRange=1d` | 实测反馈：切到 konachan 首页显示「没有匹配的图片」。实测 `konachan.com/post/popular_by_day.json?year=2026&month=11&day=6` 仅返回 1 条当日未结算（pending）作品（1499 字节），该条又被 R18 过滤后为空；同为 moebooru 的 yande 当日榜正常（40KB），说明是站点侧日榜结算时机差异。`popular_recent period=1d` 两站实测各返回 40 条且含安全评级作品，与 wallhaven 24h 口径一致；该端点不支持 `page`，首页改为单页 | `src/renderer/pages/SearchPage.tsx`（`requestPage` 首页改 `kind:'popular'`、新增 `homePagingEnabled`、`runSearch`/`loadMore` 的 `hasMore`）、`src/shared/sites.ts`（`HomeFeedKind` 注释）；02 §2.1、03 §5、04 T-58、09 TC-56、07 T-58/P-43；无新增依赖。残余：首页只展示 40 条热门，滚动到底后不再加载 |
| DR-086 | 修订 DR-085 的切站语义：切换站点按普通页面切换处理——立即清空上一站点列表并回到新站点首页（24 小时热门 / toplist），不保留旧站结果、不自动重搜搜索框里的旧关键词；搜索页不再维护 `resultSite`，翻页、批量下载、收藏/已看刷新统一使用当前选中站点 `site`；搜索框文本保留，回车提交后才在新站点按关键词搜索 | 用户反馈：切站时不应继续展示上一个站点的内容，应与普通切换页面一致。保留旧结果会让选中态与列表内容不一致，需要额外归属提示才能理解；去掉后状态更简单，也避免翻页/批量操作误用站点归属 | `src/renderer/pages/SearchPage.tsx`（移除 `resultSite` 与归属提示、`handleSiteChange` 重置到新站点首页并清空 `submittedQuery`、标题与 Cloudflare 提示改用 `site`）、`src/renderer/styles/index.css`（删除 `.search-page__source-hint`）；02 §2.1、03 §5、04 T-58、09 TC-56/TC-57、07 T-58/P-43；无新增依赖 |
| DR-085 | T-58 搜索页空查询首页与切站保持结果：新增 `SiteCapabilities.toplist` 与纯函数 `homeFeedFor(site)`（有 `rankings` → 站点热门，有 `toplist` → 24h 热门）；`posts:search` 对 `toplist` 站点放行空查询并保持 R18 过滤，wallhaven 空查询映射 `sorting=toplist&topRange=1d`；搜索页新增 `feedMode`（`search` / `home`）与 `resultSite`：启动即加载默认站点首页，空查询切站加载该站首页；已提交关键词时切站只切换选中态、保留原列表，翻页/批量下载/收藏/已看刷新按 `resultSite` 处理，回车提交才在新站点搜索，标题下提示列表归属（首页来源与切站语义分别由 DR-087 / DR-086 修订） | 用户要求：切站时若搜索框未变动就不要重新搜索，且各站打开即应有首页（yande/konachan 当日推荐、wallhaven 24h 热门）。空查询直接返回空页会让搜索页长期停留在空态，故按能力表推导首页来源；保持旧结果需要区分"请求模式"与"列表归属"，否则翻页与批量操作会误用新站点。`homeFeedFor` 为纯函数便于单测与后续站点扩展 | `src/shared/sites.ts`（`toplist`、`homeFeedFor`）、`src/main/ipc/handlers/posts-search.ts`（空查询放行）、`src/main/sites/wallhaven.ts`（空查询 toplist 路径）、`src/renderer/pages/SearchPage.tsx`（`feedMode` / 启动首页）、`src/renderer/styles/index.css`、`tests/unit/{constants,wallhaven,posts-search}.test.ts`；02 §2.1、03 §5、04 T-58、06 §7、09 TC-56/TC-57；无新增依赖。残余：首页模式不写入搜索历史，属于浏览行为 |
| DR-084 | 移除 pexels：站点已不再开放 API 申请，删除 `sites/pexels.ts`、`SITE_CAPABILITIES` 条目、`curated` 能力与空查询精选分支、设置页 Pexels key 与 `ProvidersConfig.pexelsApiKey`、CSP 图片域名；`AnySiteId` 收敛为 yande/konachan/wallhaven/bing；新增迁移 009 清理 `favorites`/`post_views`/`download_tasks`/`posts`/`subscriptions`/`subscription_posts` 中 site='pexels' 的残留；信息栏「摄影」标注回退为通用「来源」 | 站点已不可申请 key，保留入口只会给出永远不可用的配置项；本地残留记录无对应适配器，需清理避免列表出现未知站点 | 已收藏的 pexels 条目会被删除（不可恢复） |
| DR-080 | 主窗口默认尺寸由 1280×860 下调为 1200×800，会话 87 再下调为 1080×720；最小尺寸由 1024×720 下调为 800×560。启动时用 `screen.getPrimaryDisplay().workAreaSize` 的 90% 收敛默认尺寸（`resolveWindowBounds` 纯函数），最小尺寸也不超过可用区域 | 用户反馈：小屏/高 DPI 下默认 1280×860 超出屏幕，最小 1024×720 又导致窗口无法继续缩小，缩放不灵活；1200×800 仍偏大，故再降到 1080×720。Electron 窗口尺寸是 DIP，按 workArea 收敛可覆盖 1366×768、1920×1080@150% 等场景；下限放宽到 800×560 后瀑布流仍有 3 列，七页导航自动换行不溢出 | `src/shared/constants.ts`（尺寸常量 + `resolveWindowBounds`）、`src/main/index.ts`（启动时读取 workArea）、`tests/unit/constants.test.ts`；02 §1/§12 同步。未引入窗口尺寸持久化，仍不记忆用户上次拖拽结果 |
| DR-079 | T-57 搜索页切站优先于在途请求：移除站点 tab 的 `disabled={loading}`（保留未配置密钥置灰），`handleSiteChange` 在 `loadingRef` 为 true 时先 `requestSeq.current += 1` 作废旧响应、清空 `loadingRef` 与 `loading`，再切站并按当前关键词重搜；旧请求在主进程仍会跑到超时，但结果因序号不匹配被丢弃，不再占用新站点的 UI 状态 | 实测反馈：wallhaven 在未启用系统代理/直连时请求悬挂，旧的切站入口被禁用，用户无法切回 yande / konachan。请求序号机制已存在（DR-057），只需让切站动作越过 loading 并主动作废旧序号，无需新增 IPC 取消协议或依赖主进程 abort；取消主进程请求涉及跨进程协议变更，成本高且旧响应丢弃已足够保证正确性 | `src/renderer/pages/SearchPage.tsx`（站点 tab disabled 条件、`handleSiteChange` 取消分支）；02 §2.1、03 无需变更、04 §2、09 TC-55；无新增依赖。残余：旧请求仍会消耗 wallhaven 速率额度并持续到 20s 超时，但不会影响其他站点 |
| DR-078 | T-56 代理新增 `system`（跟随系统）：`PROXY_MODES` 扩为 `direct/system/http/socks5`；`buildProxyRules` 对 `system` 返回空串；主进程按模式映射 `direct → setProxy({mode:'direct'})`、`system → setProxy({mode:'system'})`、HTTP/SOCKS5 → `fixed_servers`；`system` 视为规则有效，`judgeProxyFallback` 直接判定不回退，且不触发可达性探测；设置页选择「跟随系统」时禁用地址/端口，默认值仍为 `direct` | 用户希望 Clash Verge 等系统代理生效且无需手填端口。Electron 33 原生支持 `mode:'system'`，由 Chromium 读取 Windows 系统代理（含 PAC），无需自建注册表读取或 WPAD 探测；`system` 下 `resolveProxy` 返回 `DIRECT` 可能是系统代理关闭的正常状态，自动回退会覆盖用户意图，因此只展示实际生效模式 | `src/shared/proxy.ts`（模式枚举、标签、`buildProxyRules`、`judgeProxyFallback`）、`src/main/network/proxy.ts`（按模式映射 Electron 配置、`system` 跳过探测与回退）、`src/renderer/pages/SettingsPage.tsx`（禁用地址端口、说明文案）、`tests/unit/proxy.test.ts`（新增 3 条断言）；02 §9、03 §4.5、04 §2、09 TC-54；不加依赖。风险：Clash 异常退出后系统代理残留会导致全部请求失败（不自动回退）、规则分流不可控、PAC 拉取延迟、hostmap 硬编码 IP 可能削弱域名规则；使用 `system`/TUN 时应清空 IP 映射 |
| DR-001 | Electron 33 而非 Tauri | CF 通行、cookie、host-resolver-rules 能力 | 体积 ~150MB |
| DR-002 | 已看标记独立表 `post_views`，点开即标记 | 不与元数据 upsert 冲突；语义明确 | 需补页逻辑 |
| DR-003 | R18 默认关闭，自动附加 `-rating:e` | 合规与默认安全 | 用户可显式开启 |
| DR-004 | 应用内 IP 映射（`--host-resolver-rules`） | 不依赖系统 hosts 与浏览器 DoH | 映射变更需重启 |
| DR-005 | 所有请求走 `ses.fetch`，隐藏窗口过 CF | UA/fingerprint/cookie 一致 | 禁止混用 axios；konachan 为例外，见 DR-010 |
| DR-006 | `rating` 单字符映射为 safe/questionable/explicit | 实测 API 返回 `s/q/e` | 适配器必须转换 |
| DR-007 | `assets.yande.re` 与主站同 IP `198.251.89.183` | 实测 200 且证书有效；旧 `198.98.54.92` 不可用 | 映射表需含 assets |
| DR-008 | `popular_recent` 按固定 40 条处理 | 实测 `limit` 被忽略 | 榜单本地分页 |
| DR-009 | 首版仅 Windows x64 | 用户范围明确 | 不做 32 位/ARM |
| DR-010 | konachan 的 API 请求改走隐藏窗口上下文 fetch（`webContents.executeJavaScript` 内 `fetch`），yande 仍用 `ses.fetch` | 实测：同一 persist session 已有 `cf_clearance` 时，`ses.fetch` 连续 3 次仍 403 挑战页；窗口内 fetch 返回 200 + 3 条 post | 网络层需按站点选择通道；窗口请求串行化并加超时 |
| DR-011 | 不覆盖 Electron 默认 UA | 覆盖为 Chrome 124 UA 后与 Client Hints（Chromium 130）不一致，60s 仍循环挑战；默认 UA 11s 通过 | 取消"统一 UA 覆盖"，T-06 改为保留默认 UA（如需固定，UA 与 CH 版本必须一致） |
| DR-012 | 不调用 `app.disableHardwareAcceleration()` | 禁用 GPU 后挑战页 JS 报错，60s 未取得 clearance；开启硬件加速 11s 通过 | 应用启动不得禁用硬件加速，低配机可能出现挑战变慢 |
| DR-013 | 配置固定存 `userData/config.json`；首次启动写入默认 hostmap，默认启用映射；映射失效时将 `hostmap.enabled` 置 false 并重启即回退直连 | 满足"配置可读写 + 可回退直连"；启动阶段同步读取才能保证 `--host-resolver-rules` 在 app ready 前注入 | 配置改动必须重启生效，后续设置页需提示 |
| DR-014 | `posts.created_at` 采用 INTEGER（epoch 毫秒），修正 03 §6.1 原写的 `TEXT` | 05 §7 规定应用内时间统一 epoch 毫秒 number，06 规定适配器把 API 秒 ×1000；`TEXT` 与全链路类型冲突 | 03 §6.1 同步改为 `INTEGER`；SQLite 的 INTEGER 可容纳该量级毫秒值 |
| DR-015 | T-14 的界面用原生 CSS（新增 `styles/tokens.css`），虚拟网格为等高行虚拟化，未引入 Tailwind 与瀑布流库 | 仓库自 T-01 起就是原生 CSS，T-14 只做搜索页；引入 Tailwind 需要改构建链并重写既有组件，属于无关重构。行虚拟化是 @tanstack/react-virtual 的成熟用法，可满足 1000 项无白屏 | 05 §1 的 Tailwind 约定暂未落地，02 §2.2 的瀑布流视觉暂以等高网格替代；需在后续 UI 任务统一后修订 05/02 |
| DR-016 | T-14 预览图直接使用站点 `preview_url`，CSP `img-src` 白名单加入 `https://assets.yande.re` 与 `https://files.yande.re` | `booru://thumb` 缩略图缓存协议尚未实现（T-17 之后），不放开图片域名则网格全部裂图 | 缩略图缓存任务需把图片地址与 CSP 切回 `booru://`；CSP 仅放行指定域名，未使用通配 `https:` |
| DR-017 | 窗口完全自绘：`frame: false` + 自绘最小化/最大化/关闭按钮 | 用户明确要求；避免 `titleBarOverlay` 的系统按钮样式限制 | 失去 Win11 悬停最大化按钮的贴边菜单（已确认接受）；需自绘按钮与最大化状态事件；拖边分屏待 T-38 实测 |
| DR-018 | 样式改为 CSS Modules（原生 CSS + 作用域），修订 05 §1 的 Tailwind 约定 | 与 DR-015 同路线；Vite 原生支持、零新增依赖；多页面下消除全局类冲突 | 05 §1/§4 已同步；`index.css` 按组件拆分；组件新增 `*.module.css` |
| DR-019 | 主题为亮色默认 + 暗色 + 可扩展预设 + 自定义配色，颜色由 `shared/theme.ts` 生成 CSS 变量 | 未来会有更多预设与自定义强调色；避免在 CSS 写死颜色 | 颜色迁出 `tokens.css`；新增预设/自定义只改 `theme.ts`；持久化与选择器归 T-30 |
| DR-020 | 资源用 lucide-react 图标、自绘 logo/app icon、站点图片为主，不引外链装饰图与在线图标字体 | 无设计资源交付；离线可用、许可干净、体积可控 | 新增 `lucide-react`；`build/` 图标由脚本生成；CSP 不新增域名（遵守 DR-016） |
| DR-021 | 路由用 react-router-dom 的 HashRouter，UI 状态用 zustand | 生产 `file://` 下只有 hash 路由可靠；zustand 为 05 §6 既定 | 新增两项运行时依赖；`App` 改为壳层 + 路由 |
| DR-022 | 布局尺寸单一来源：`shared/layout-metrics.ts` 定义，渲染时注入 CSS 变量 | 虚拟滚动需要 TS 数值，CSS 需要变量，双写会漂移 | `PostGrid` 改读 `LAYOUT_METRICS`；移除 CSS 的 `280px` 硬编码；单测锁定 |
| DR-023 | T-16 的 R18 开关先落在 `userData/config.json` 的 `content.allowExplicit`（默认 `false`），在 `posts:search` handler 拼接查询前应用；暂不实现 `settings:get/set` IPC | 03 §7 的 settings 契约尚未实现，但其归属 T-30；本任务只需持久化与搜索过滤，复用 DR-013 的同步配置读写可避免提前定义整组设置项。过滤规则为：未开启 R18 且用户未显式写 `rating:` / `-rating:` 时追加 `-rating:e`，任何显式 rating token 均不覆盖。编号顺延至 023，避开 `10-UI-Shell-Plan` 待并入的 DR-017~DR-022 | 切换开关需人工编辑 `config.json`（T-30 前无开关 UI）；`PostPage.r18Filtered` 用于渲染层提示"已过滤 R18" |
| DR-024 | T-17 查看器首版只接入缩放/拖动/切图/Esc 关闭/原图加载与标签点击搜索；快捷键 `D`（下载）、`F`（收藏）、`O`（浏览器打开）延后到 T-23 / T-21 | 下载与收藏分别属于 T-23 / T-21，提前接入会产生跨任务半成品；浏览器打开需在主进程调用 `shell.openExternal` 并校验域名，新增 IPC channel 必须先登记 03 §7，超出 T-17 验收 | 02 §5.3 的 D/F/O 键与信息栏"下载/收藏/复制链接/在浏览器打开"按钮暂不出现；后续任务实现时同步补 03 §7 契约 |
| DR-025 | 站点图片统一加 `referrerPolicy="no-referrer"`。实测：`files.yande.re` 对非本站 Referer 返回 307 并跳转到 `https://yande.re/post/show?md5=…`（HTML 页面），导致 `pnpm dev`（源为 `http://localhost:5173`）下查看器 sample 裂图；`assets.yande.re` 预览图不校验 Referer | 06 §1 只记录了图片域名可用，未记录热链校验。开发环境必然带 localhost Referer，不抑制则查看器不可用；每次请求都带 referrer 会让生产环境也依赖站点策略 | 所有远程 `<img>`（PostCard 预览、查看器 sample 与原图）显式声明 `referrerPolicy="no-referrer"`；新增图片组件时同样处理，并在 06 §1 补热链说明 |
| DR-026 | 搜索网格改为自适应比例的虚拟化瀑布流：卡片高度 = clamp(列宽 × 原图高宽比, 140, 420)，列宽 200–260px，按最短列分配；用列内累计偏移 + 按 y 排序索引二分定位可视项，绝对定位渲染，替代等高行虚拟化 | 用户要求按图片原比例展示并限制极值；02 §2.2 原本就是瀑布流；`Post.width/height` 已由适配器提供，可精确计算，无需测量；避免引入第三方瀑布流库 | 仅取代 DR-015 的"等高行虚拟化"部分，原生 CSS 结论不变；`LAYOUT_METRICS` 移除 `post-card-height`；`PostGrid` 需重写；列数变化时滚动锚点可能偏移，需验收 |
| DR-027 | 默认背景采用 CSS 浮动光斑：4 个大尺寸径向渐变圆，静态 `blur`，仅用 `transform` / `opacity` 做 28–42s 漂移与呼吸；不引入 Canvas/WebGL 或第三方背景库 | 用户指定该动效为默认背景；CSS 零依赖、可随主题换色、可用 `prefers-reduced-motion` 降级；只动合成属性，避免重排 | 光斑层 `pointer-events:none`、`aria-hidden`；窗口失焦暂停；Mica 下压低透明度；P4 验证滚动帧率 |
| DR-029 | T-18 新增 IPC `views:list`（`{site, postIds[]}` → 已看 `postIds`）；`views:mark` 返回 `Result<null>`；`post_views` 用迁移 002 单独建表 | 03 §6.2 要求"批量查询已看状态"但 §7 只列了 `views:mark` / `views:stats` / `views:clear`，缺少批量读取通道；重启后网格要恢复变暗必须批量查询。单条 `views:stats` 留给查看器信息栏（02 §5.2），本任务不提前实现。迁移 001 已在用户库应用，只能新增 002，不能改 001 | 03 §7 补 `views:list` 行；重启恢复状态可自动化验证；T-19/T-20 直接复用该通道 |
| DR-028 | 查看器取消 8MB 阈值与"加载原图"按钮：打开即并行加载 sample 与 file，file 就绪后替换；两种图片统一走新 IPC `images:fetch`（主进程 `ses.fetch` 流式读取，事件 `images:progress` 节流报告字节进度），渲染层用 `blob:` 展示并做最多 3 张 LRU 内存缓存；`img-src` 增加 `blob:`。不预取邻居，不再从渲染层直连图片域名 | 用户明确要求自动加载原图并显示明确进度。`<img>` 无法暴露下载字节数；渲染层 `fetch` 受 CORS 限制，只有主进程流式读取能给出真实百分比（05 §2 网络仅在 main）；改用 blob 也顺带规避 DR-025 的 Referer 热链问题 | 新增 IPC 契约（03 §7）与 `blob:` CSP；大图（≤64MB）经 IPC 复制 ArrayBuffer 有内存峰值；切图频繁时旧请求不取消，仅忽略过期结果；后续 T-23 下载器可复用该流式读取 |
| DR-030 | 产品名定为 **Bluu（蓝噗）**：`Bluu` 为 blue 的可爱拉长拼写，中文「蓝噗」取鲨鱼吐泡拟声；品牌角色为原创圆身蓝鲨「噗噗」。`appId` / `productName` / 窗口标题统一为 Bluu / 蓝噗，`author` 为 LeDon；数据库文件改为 `userData/bluu.db`；内部技术命名（`window.booru`、`BooruApi`、`booru://`、IPC 前缀）保持不变 | 用户确定以可爱蓝鲨角色为中心，且希望名字与个人 ID `LeDon` 有关；品牌与领域术语分离可避免全量 API/协议回归，用户可见处仍统一 | Electron `userData` 目录随应用名变为 `%APPDATA%\bluu`；未发布，不写自动迁移代码，旧 `%APPDATA%\booru-desktop` 的 `config.json` 与 `booru.db`（改名为 `bluu.db`）已手工复制；按用户选择不复制 `Partitions`，站点 cookie 与 CF clearance 由应用重新生成；发布前需做 Bluu / 蓝噗 商标与撞名检索 |
| DR-031 | T-20 隐藏已看完全在渲染层派生：`posts` 保留全部已加载数据，`filterUnviewed` 只生成可见列表；视口未填满由 `PostGrid` 检测 `scrollHeight - clientHeight < 300` 主动上报（过滤后不会产生滚动事件）；仅自动补页计入"连续 5 页无未看项"，"已跳过 N 张"的 N 为这 5 页中跳过的已看数量；新页在追加前先 `views:list` 恢复已看 | 02 §2.1 / §6.3 要求独立 toggle、自动补页与计数，但未说明 N 的口径与补页触发方式；若追加后再异步过滤，隐藏模式下已看项会闪现后被移除 | `shared/posts.ts` 新增 `MAX_AUTO_FILL_PAGES`、`advanceFillProgress`、`isAutoFillExhausted`、`filterUnviewed` 并有单测；新增通用 `Switch`（02 §14.1 已登记）；关闭开关即时恢复且不丢弃已加载数据；不改站点查询与 `post_views` |
| DR-032 | T-21 的 `favorites:toggle` 入参由 `{site, postId}` 扩展为 `{site, post}`：收藏时在同一事务内把 Post 快照 upsert 进既有 `posts` 表再写 `favorites`；`favorites:list` 改为 `{site, query?, sort?}`，从 `favorites` 联查 `posts` 快照，标签过滤与排序（`added` / `score`）全部本地完成。迁移 003 只新增 `favorites` 表与 `idx_favorites_added` | 03 §6.1 已有 `posts` 元数据表，但 T-12/T-13 未实现搜索写入缓存，若收藏只存 `(site, post_id)`，重启后收藏页无法渲染卡片；`favorites:list` 原签名缺排序参数，无法满足 02 §8 的"按收藏时间/评分排序"。收藏与已看独立，取消收藏不触碰 `post_views` | 03 §7 契约同步；`favorites:toggle` 失败返回 `Result` 信封；收藏页只读本地，不请求站点；T-22 清除记录需同时清理 `favorites`；`posts` 表暂不存 `source`，收藏页来源字段显示为 — |
| DR-033 | T-22 的 `views:clear` 同时清空对应站点的 `post_views` 与 `favorites`（`site` 缺省为全部站点），返回 `Result<{site, clearedViews, clearedFavorites}>`；成功后主进程广播 `views:updated` `{site}`。清除只删这两张记录表，不动 `posts` 快照、`tag_cache` 与 `schema_migrations` | 03 §7 原写返回 `{ok}` 且未说明收藏，与 05 §4 的 Result 信封及 DR-032 的"清除记录需同时清理 favorites"冲突；05 §6 / 03 §7 已约定 `views:updated` 用于跨页面同步，但直到本任务才落地 | `shared/ipc-contract.ts` 新增 `views:clear` / `views:updated`；设置页为最小入口（当前站点为 yande.re）；搜索页与收藏页订阅事件即时刷新；重复清除幂等返回 0 |
| DR-034 | T-23 的下载队列落地为：迁移 004 建 `download_tasks`；`main/download/queue.ts` 按站点独立并发，`concurrency` 读 `config.json#downloads.concurrency`（1–6，默认 3，非法值回落默认）；`downloads:control` 返回 `{taskId, status}`（`cancel` 后 `status=null`），进度事件载荷固定为 `{taskId, site, postId, status, bytesDone, bytesTotal, error}`；下载目录暂用 `userData/downloads/{site}`，文件名占位 `{postId}.{ext}`；暂停保留 `.part`，恢复/重试从 0 重下；进程重启把 `downloading`/`verifying` 重置为 `queued` 后继续 | 03 §7 原写 `downloads:control` 返回 `{ok}`，无法让界面获知操作后的状态；03 §8 的 `Range` 续传、md5、模板命名、磁盘预检分属 T-24/T-25，提前实现会跨任务返工；设置页未落地（T-30），但并发必须可配，故复用 DR-013 的 `config.json` 读写并新增 `downloads` 分组。占位命名与直接 `verifying→done` 均属临时行为，后续任务不得沿用 | `src/shared/downloads.ts`（状态机/配置/文案）、`src/main/download/queue.ts`、`src/main/storage/downloads.ts`、迁移 004、三个 `downloads:*` handler、preload 新增四个方法；查看器新增 `D` 键与信息栏"下载"按钮（DR-024 落地），状态/失败信息就地展示；`downloading/verifying` 中断任务会自动续跑，未完成校验前不得视为最终文件 |
| DR-035 | T-24 断点续传：`DownloadTransport` 由 `(url, signal)` 改为 `(url, { signal, headers })`；恢复/重试时读 `<dest_path>.part` 大小 `N` 并发 `Range: bytes=N-`；206 追加写并以 `N + content-length` 计算总进度；200（服务器忽略 Range）清空 `.part` 从头写并强制上报一次 0 进度；416 且已有 `.part` 时视为本地文件完整，直接进入 `verifying`；`bytes_done` 在调度（`start`）与恢复（`control.resume/retry`）时先回填为文件大小；暂停落状态前校验本协程仍是活动协程且库中状态为 `paused`，避免"暂停后立刻恢复"被旧协程回写成 `paused` 导致任务卡死 | 03 §8 与 04 T-24 的验收要求"中断 50% 后恢复、不重复下载"；`ses.fetch` 需要显式传 `Range` 头，原 transport 签名没有 header 通道；恢复时若界面闪回 0% 会误导用户；旧协程回写 paused 是实测单测暴露的真实竞态 | `src/main/download/queue.ts`、`src/main/ipc/registry.ts`（新增 `downloadTransport` 透传 headers，图片读取仍用 `imageTransport`）；`downloads-queue.test.ts` 新增 4 条（206 追加、200 回退、416、重启续传），全套 231 条通过；md5（T-25）仍未接入，`verifying` 直接转 `done` |
| DR-037 | T-25 命名与校验：模板在**入队时**渲染（`download_tasks` 只新增 `md5` 列存校验基准，迁移 005 用 `ALTER TABLE`），`{site}/{rating}/{artist}/{copyright}/{character}/{id}/{md5}/{ext}` 未知变量保留原文；`artist/copyright/character` 取该类型首个标签，缺失为 `unknown`；非法字符 `/ \ : * ? " < > |` 与控制字符替换为 `_`，`..`/`.` 段替换为 `_`；渲染结果超过 120 字符时回落到 `{site}/{rating}/{md5}.{ext}` 紧凑路径。md5 校验读 `.part` 后再改名落盘：不一致删除 `.part` 与最终文件并进入 `failed`（TC-27）；旧任务 `md5` 为空时跳过校验。已 `done` 的相同 `site+md5` 与目标路径同尺寸文件视为已下载，`downloads:enqueue` 返回新增的 `skipped` 计数以区分"已跳过"与失败 | 02 §7.3 未写明未知变量、长度超限的具体回落，也未说明 `copyright`/`character` 缺失值；`download_tasks`（迁移 004）没有 md5，无法在重启后续传/重试时校验；改名必须在校验之后，否则失败文件已落盘（TC-27）。入队渲染可让 `dest_path` 在暂停/重启后保持稳定 | 迁移 005 只加 `md5 TEXT` 与 `idx_tasks_md5`；`DownloadTask` 新增 `md5: string \| null`；`DownloadEnqueueResult` 新增 `skipped: number`（03 §7 同步）；`downloadFileName` 占位命名删除，改为 `renderDownloadPath`；查看器在 `skipped > 0` 时提示"该图片已下载，已跳过" |
| DR-047 | 多选开启后，点击卡片主区域（缩略图/信息条）直接切换选中并支持 `Shift` 连选，不再打开查看器；勾选框与收藏按钮仍独立可点；退出多选后恢复"点击打开查看器" | 多选是明确的批量选择态，点击打开详情会打断选择流程并让用户误触；卡片主区域本身已是打开按钮，只需在该模式下替换行为，无需新增热区 | `PostCard` 打开按钮的 `onClick` 按 `onToggleSelect` 是否存在分支，`aria-label` 同步改为"选择/取消选择"；`index.css` 无需改动；02 §7.1 同步 |
| DR-050 | 用户反馈：图片详情页对已下载图片不再显示“下载”，改为“打开所在文件夹”，并提供“重新下载”。查看器切图时调用 `downloads:list` 查找同站点同 `postId` 且 `done` 的任务，命中后保存 taskId；下载进度事件变为 `done` 时立即切换到已下载态。`downloads:enqueue` 新增可选 `force`：跳过 md5/同名已下载判定，复用原任务、丢弃旧 `.part`、把 `bytes_done` 归零后重跑，`finalize` 用新 `.part` 覆盖最终文件；D 键在已下载图片上等同“重新下载” | 用户明确要求已下载图片在详情页快速定位文件，同时保留重下入口；直接复用任务可避免生成 `(1)` 副本并保持记录唯一 | `shared/downloads.ts` 的 `DownloadEnqueueInput` 增加 `force`；`downloads-input.ts` 增加校验；`queue.ts` 的 `enqueue` 支持强制重跑；`ImageViewer` 查询/订阅已下载状态并接线 reveal/force；`InfoPanel` 与 `ImageViewer.module.css` 增加双按钮布局；队列新增 1 条 force 单测 |
| DR-051 | 用户反馈：其他平台下载时提供“原图 / 较小 JPG”两个选项；随后要求不要确认弹窗，改为下载按钮展开二级菜单。`Post` 与 moebooru 归一化新增可选 `jpegUrl` / `jpegFileSize`（`jpeg_url` 与 `file_url` 相同或 `jpeg_file_size` 为 0 表示没有独立压缩版）；`shared/downloads.ts` 新增 `DOWNLOAD_VARIANTS` / `DownloadVariant` / `hasJpegVariant` / `downloadSource`，`DownloadConfig` 新增 `format`（默认 `original`），`DownloadEnqueueInput` 新增 `variant`。查看器信息栏在存在独立 JPG 版本时，把“下载 / 重新下载”按钮变为带 `▾` 的菜单触发器，展开后选“原图 · 体积”或“较小 JPG · 体积”并入队；只有单一版本时按钮直接下载；批量下载沿用设置页新增的“批量默认格式”，D 键未指定格式时同样走该默认值。队列按实际下载地址建任务：URL、字节数、`{ext}` 均取所选变体；独立 JPG 与原图共享站点 md5，故 JPG 任务不写 md5，已完成判定、任务复用与启动折叠都加入 URL 维度，避免两种格式互相跳过或合并 | 用户明确希望像其他平台一样在下载时按画质/体积选择，且更偏好按钮内联展开而非弹窗确认；站点只为 PNG 原图提供独立 JPEG 压缩版，JPG 原图的 `jpeg_url` 与 `file_url` 相同 | `shared/models.ts`、`main/sites/moebooru.ts`、`shared/downloads.ts`、`shared/settings.ts`、`main/ipc/{downloads-input,settings-input,registry}.ts`、`main/download/queue.ts`、`SettingsPage`、`ImageViewer`、`InfoPanel`、`ImageViewer.module.css`；02 §7.1/§7.3/§7.4 与 03 §7 同步；新增单测覆盖归一化、格式选择、入参校验与变体任务分离 |
| DR-049 | 多选态不渲染收藏按钮（`onToggleFavorite !== undefined && !selectMode`），并修正多选样式权重：`.post-card:hover` / `:focus-within` 的揭示规则实为 3 个类的权重（伪类按类计），DR-048 的两类选择器无法覆盖，导致最后点击（保持焦点）的卡片仍露出 ☆；多选规则改为 `.post-card.post-card--select-mode …` 与 hover 规则同权重且靠后覆盖 | 多选只承担勾选，收藏不是该模式的可用操作，保留按钮即使隐藏也无意义；DR-048 的 CSS 覆盖在实测中未生效，根因是选择器权重而非属性值 | `PostCard` 增加 `selectMode` 并为收藏按钮渲染加条件；`index.css` 多选规则提升为双类选择器；02 §7.1 同步；无逻辑与单测改动 |
| DR-048 | 多选期间卡片视觉收敛：只常显已选中项右上角勾选框；收藏 ☆/★、状态角标、hover/focus 揭示与 hover 边框强调全部关闭（`post-card--select-mode`）；未选中项悬停无任何图标出现；退出多选恢复 DR-045 / DR-039 的 hover 规则。DR-047 的"收藏按钮仍可独立点按"随之收窄为仅非多选态 | 上一个被点击的卡片会保持 `focus-within`，导致它的 ☆/★ 与勾选框在鼠标移开后仍然常显，与"多选只突出已选"的预期冲突；多选态的点击目标就是整张卡片，不需要收藏与角标的悬停入口 | `PostCard` 按 `onToggleSelect` 是否存在追加 `post-card--select-mode`；`index.css` 在该类下统一归零收藏/角标/勾选框的 `opacity` 与 `pointer-events`，仅 `[data-selected='true']` 显示勾选框，并用 `:not(.post-card--selected)` 保住选中态边框；02 §7.1 同步；无逻辑与单测改动 |
| DR-046 | 去掉查询级"下载全部结果"按钮；多选改由卡片右键菜单进入，开启后批量操作以悬浮条呈现（固定在右下、状态栏之上），不占结果页布局 | 结果页空间应全部让给图片；查询级一次入队全部已加载项不是本轮必需能力（DR-038 已按可见结果定义），常驻批量条会挤压网格；右键菜单是低频入口的自然位置，关闭后零占位 | 新增 `ContextMenu` 组件；`PostCard`/`PostGrid` 透传 `onContextMenu`；`BatchDownloadBar` 改为 fixed 悬浮并移除 `visibleCount` / `onDownloadAll`；`SearchPage` 增加菜单状态，移除查询级入口；02 §7.1/§14.1 同步 |
| DR-045 | 卡片收藏与已看表达收敛：已收藏 ★ 常显，未收藏 ☆ 仅在 `hover` / `focus-within` 显示；移除右上角已看 ✓ 角标，已看只用缩略图透明度 + 降饱和表达；右上角角标与多选勾选框仍按 DR-039 仅悬停显示 | 收藏是高频正向状态，已收藏需要常显以便识别；未收藏的 ☆ 属于悬停操作，常显会占用图片区域；已看已有"变暗"强表达，再叠 ✓ 角标属于重复编码且干扰图墙 | `PostCard` 不再向 `BadgeStack` 传 `viewed`；`index.css` 收藏按钮增加 hover/focus 揭示，`[data-favorited='true']` 常显；02 §6.2 / §7.1 同步；`BadgeStack` 的 viewed 能力保留但不渲染 |
| DR-039 | T-27 视觉收敛：未 `hover` / `focus-within` 的卡片隐藏右上角状态角标与多选勾选框，左上角收藏 ☆/★ 常显；多选默认关闭，批量条新增"多选/退出多选"按钮，开启后才渲染勾选框，退出时清空选中 | 常驻角标与勾选框在瀑布流中干扰图片浏览，收藏是高频状态需要常显，多选是低频操作应显式开启；隐藏态需保留键盘可达性 | `BadgeStack` 增加外部 class 钩子；`PostCard`/`BatchDownloadBar`/`SearchPage` 增加多选模式状态；`index.css` 增加 hover 揭示与选中态样式；02 §6.2/§7.1 同步 |
| DR-038 | T-27 批量入口：多选以 `site:id` 为键存在渲染层（与 `PostGrid` 行回收解耦），`Shift` 连选从锚点连续并入、其余点击切换单项；查询级入口取当前**可见且已加载**的结果（尊重"隐藏已看"过滤），因 moebooru 不返回总数，首版不提供"前 N 张"输入；超过 50 张（02 §7.5）弹确认，显示数量与按 `Post.fileSize` 求和的预估体积（缺失/0 计入未知），确认后按 `downloads:enqueue` 单次上限 100 分片提交，汇总 `{taskIds, skipped}` 为"已加入/已跳过/失败"，失败按整片计入并继续后续分片；目标目录展示延后至 T-30（当前无读取下载目录的 IPC）；不改 T-25 模板/校验/去重语义，查看器单张路径不变 | 02 §7.1 写"前 N 张，默认 100 张，可改"，与 T-27 的"当前查询全部结果 + 分片 ≤100"冲突，且站点不返回结果总数，无法准确给出"全部"规模；02 §7.5 的"目标目录"依赖尚未落地的 T-30 设置页与目录读取通道；虚拟网格行回收会丢失组件内选中态，选中模型必须提升到 `SearchPage` | 新增 `shared/selection.ts`、`shared/download-batch.ts`（阈值/分片/预估/汇总）、`BatchDownloadBar`、`ConfirmDialog`；`PostCard`/`PostGrid` 增加选中插槽；02 §7.1/§7.5/§14.1 同步；新增单测覆盖分片、预估、汇总与连选 |
| DR-036 | T-26 下载页提前于 T-25 落地（用户明确反馈"点击下载看不见进度、没有暂停/恢复/取消入口"）：新增"下载"导航页，`DownloadsPage` 首次 `downloads:list` + 订阅 `downloads:progress` 增量合并（不轮询），`TaskList`/`TaskRow`/`ProgressBar` 展示进度并用 `downloads:control` 提供暂停/恢复/重试/取消；查看器信息栏下载状态下方同步显示同一进度条；`shared/downloads.ts` 新增 `applyDownloadProgress` / `downloadProgressRatio` / `downloadTaskTitle` / `formatByteSize` 纯函数 | 07 原定顺序为 T-25 → T-26，但 T-25（md5/模板命名）不影响任务列表与控制能力；下载页只依赖 `download_tasks` 与 T-23/T-24 的 IPC，先落地可立即解决用户可见性问题；T-25 完成后页面自动展示新文件名与新路径，无需改页面 | `src/renderer/pages/DownloadsPage.tsx`（新增）、`src/renderer/components/{TaskList,TaskRow,ProgressBar}.tsx`（新增）、`App.tsx`（新增"下载"页签）、`InfoPanel/ImageViewer`（进度条接线）、`tests/unit/downloads.test.ts`（+5 条：合并、未知任务、比例、标题、字节格式化）；T-25 仍为 NEXT_TASK，完成后需按 md5 失败态复验本页 |
| DR-040 | T-30 设置页：新增 `shared/settings.ts` 统一 `Settings` 形状（`hostmap` / `network` / `downloads` / `content`），`downloads` 扩展为 `{concurrency, destinationDir, template}`，空目录回落 `userData/downloads`；`settings:get` 返回 `{settings, defaultDownloadDir}`，`settings:set` 先 zod 结构校验、再语义校验（并发 1–6、目录须 Windows 绝对路径且无非法字符、模板非空且 ≤200 字符、非直连时代理地址/端口合法、IP 映射条目域名/IP 合法且不重复），非法时返回 `CONFIG` 且不落盘、不应用；保存后写 `config.json`、下载队列 `updateConfig` 热更新（仅影响后续入队）、代理立即 `applyProxyConfig` 并回填 `proxyStatus`；IP 映射变化只落盘并返回 `restartRequired`，界面提示重启；R18 沿用 `content.allowExplicit` 即时生效（开启需二次确认）；新增 `SettingsSection` / `IpMapEditor` 组件，设置页四组内各自保存并展示成功/失败反馈 | 03 §7 原仅写 `settings:get/set → Settings`，无法表达默认目录、代理复检结果与重启提示；下载目录/模板此前无配置字段，队列只在启动时读并发，无法支持设置页"保存即生效"；02 §9 的 R18 要求"开启需确认"，需在页面内提供确认层 | 新增 `src/shared/settings.ts`、`src/main/ipc/{settings-input,handlers/settings-get,handlers/settings-set}.ts`；`shared/downloads.ts` 扩展配置并解析；`main/download/queue.ts` 增加 `updateConfig` 与模板兜底；`main/ipc/registry.ts` 接线；`shared/ipc-contract.ts` / `preload` / `SettingsPage` / 新增 `SettingsSection`、`IpMapEditor`；`03 §7/§8`；新增 `tests/unit/settings.test.ts` 与队列热更新用例；`pnpm build` 通过 |
| DR-041 | T-29 榜单页：03 §5/§7 早已定义 `rankings` 与 `posts:rankings`，但代码中 `MoebooruAdapter` 与 IPC 均未实现（07 §6 原写"已注册"有误），本任务一并补齐。IPC 入参日期不能传 `Date`（05 §5），定义 `RankingDate = {year, month, day}`（都可为普通整数），`buildRankingPath` 放 `shared/rankings.ts` 纯函数；端点统一带 `.json`（以 06 §5 实测为准，02 §4/03 §5.1 原写法缺后缀）；热门固定 `period=1d`（02 §4 无周期选择，DR-008 固定 40 条），只取第 1 页不翻页；日/周/月带 `page`，界面以"合并后无新增"判定无更多，避免站点忽略 `page` 时无限翻页；R18 关闭时在 handler 内过滤 explicit 并回传 `r18Filtered`（榜单端点不支持 `tags` 排除）；榜单查看器点击标签通过 App 级回调切到搜索页并立即查询（复用 `SearchPage#runSearch`） | 07 §6 的 NEXT_DEPENDS 与代码不符，不补齐则榜单页无法请求；`Date` 不可跨 IPC 传递；`popular_recent` 的 `limit`/`page` 均被忽略，必须限制为单页；榜单无标签参数，R18 默认关闭只能本地过滤 | 新增 `shared/rankings.ts`、`main/ipc/rankings-input.ts`、`main/ipc/handlers/posts-rankings.ts`、`renderer/pages/RankingPage.tsx` 与 `.module.css`；修改 `shared/ipc-contract.ts`、`preload`、`main/ipc/registry.ts`、`main/sites/moebooru.ts`、`renderer/App.tsx`、`renderer/pages/SearchPage.tsx`（新增外部查询入口）；03 §5/§5.1/§7、02 §4 同步 |
| DR-044 | 用户反馈：下载页需要删除单条任务与清空任务列表。`downloads:delete` 的 `deleteFile` 缺省时只做存在性检查：最终文件不存在则直接删记录并清理 `.part`；存在则返回 `fileExisted:true, removed:false`，由界面弹窗提供“删除文件和记录 / 仅删除记录 / 取消”三个选项。删除运行中的任务先 `abort` 并标记 `cancelled`；与 DR-042 一致，其它任务仍引用同一 `dest_path` 时不删磁盘文件。`downloads:clear` 清空全部记录并清理 `.part`，已下载的最终文件一律保留，界面用二次确认说明该行为 | 用户明确要求删除前校验文件存在性并区分“删文件”与“删记录”；清空列表若静默删文件风险过高，故只清记录并在弹窗中写明 | `shared/downloads.ts` 新增 `DownloadRemoveInput/Result`、`DownloadClearResult`；`main/download/queue.ts` 新增 `remove` / `clear`；新增 `downloads-delete` / `downloads-clear` handler 与 IPC 接线；`DownloadsPage` 增加删除按钮、三选项弹窗、清空按钮与二次确认；`ConfirmDialog` 增加可选 `secondaryLabel`；新增队列 5 条与 handler 5 条单测 |
| DR-043 | 用户反馈：下载文件不要多层目录，且下载页每行提供“打开所在文件夹”。默认模板改为 `{site}/{md5}.{ext}`（所有文件平铺在站点目录下），紧凑回落路径同步去掉 rating；`config.json` 中旧默认模板 `{site}/{rating}/{artist}/{md5}.{ext}` 在 `parseDownloadConfig` 读取时自动迁移到新默认，用户自定义模板保持不变。新增 IPC `downloads:reveal`（`{taskId}` → `Result<null>`）：主进程 `shell.showItemInFolder` 选中最终文件；未完成时选中 `.part`；两者都不存在时用 `shell.openPath` 只打开目录；路径仅来自本地任务表，不接受渲染层传入路径 | 用户明确要求扁平目录与快速定位文件；原有 artist 目录因标签类型未补全恒为 `unknown`，层级没有实际信息量 | `shared/downloads.ts` 改默认模板 + 旧值迁移 + 新增 `DownloadRevealInput`；`shared/ipc-contract.ts` / `preload/index.ts` / `main/ipc/downloads-input.ts` / `main/ipc/handlers/downloads-reveal.ts` / `main/ipc/registry.ts` 接线；`TaskRow` / `TaskList` / `DownloadsPage` 增加按钮；模板与 reveal 单测更新/新增 |
| DR-042 | 下载去重与取消安全（用户实测反馈："打开应用后四个一模一样任务同时下载，删掉一个任务连已下载内容也被清除"）：`enqueue` 对同一 `site + postId` 或同一 `site + md5` 的未结束任务直接复用原任务 id（`failed` 复用并重置 `queued`、沿用 `.part`）；同批重复条目计入 `skipped`；`cancel` 先删任务行，仅当没有其它任务引用同一 `dest_path` 时才删 `.part` 与最终文件；`recover` 启动时按身份/路径折叠历史重复行（保留顺序：已落盘 done > downloading > verifying > paused > queued > 失败，同级取最早创建），只清理无人引用的 `.part`，不删除任何已完成的最终文件；`recover` 即使无中断任务也执行一次 `tick()`，让上次遗留的 queued 任务继续 | 用户实测暴露：重复点击/按键、批量重复项与历史重复行都会让同一图片生成多个任务并发写同名文件；`cancel` 原先无条件 `removeTaskFiles`，多行共享 `dest_path` 时会误删已完成文件；`recover` 只在有中断任务时才调度，纯 queued 遗留任务会卡住 | `main/download/queue.ts` 新增 `findReusableTask` / `collapseDuplicateTasks` / `retentionScore` / `taskIdentity`；`shared/downloads.ts` 注释同步；`tests/unit/downloads-queue.test.ts` 新增 6 条（重复入队复用、同批去重、失败重试复用、取消保留共享文件、折叠 4 条重复行、遗留 queued 自动调度） |
| DR-052 | T-31 错误态统一：新增 `shared/error-guidance.ts#describeErrorGuidance`，按 `ErrorCode` 生成面向用户的下一步引导（网络/超时/限流/CF/解析/本地读写/下载/配置），由 `ErrorState` 统一渲染；下载页与设置页的主数据读取失败改为 `Result` 信封 + `ErrorState` 重试，不再用裸文本。**不新增"打开诊断"按钮**（T-34 诊断页仍为 P1 未实现，避免死按钮）；**429 退避期间不新增主→渲染事件通道**，限流提示落在错误卡片（"请求过快，已自动降速，请稍后重试"），02 §2.5 / 05 §4 的"顶部气泡"改为该实现 | 02 §2.5 要求错误卡片含"打开诊断"、限流走"顶部气泡"，但诊断页与限流事件通道均不存在；为一次性提示扩 IPC 契约会超出本任务范围且增加跨进程耦合。错误码→引导集中在纯函数便于单测，页面只关心 `code`（05 §4） | `shared/error-guidance.ts`（新增）、`renderer/components/ErrorState.tsx`、`renderer/pages/{DownloadsPage,SettingsPage}.tsx`、`tests/unit/error-guidance.test.ts`；02 §2.5 与 05 §4 同步；不改搜索/下载业务语义，不新增依赖 |
| DR-053 | T-32 打包验收前核查发现：`release/` 中 11-03 的两份产物（`Booru Desktop Setup 0.1.0.exe` 与 portable）是在 T-13/T-14 引入 `better-sqlite3`/`zod` 之前打包的，其 `app.asar` 仅 99 项、只有 react/react-dom，没有 `better-sqlite3`、`zod`、`@tanstack/react-virtual`，而 `out/main` 用 `externalizeDepsPlugin` 把这些依赖保留为 `require(...)`，该包启动即会在加载依赖/开库阶段失败，不能用于验收。会话 57 用当前源码执行 `pnpm build` 后重新打包，产物更名为 `Bluu Setup 0.1.0.exe` / `Bluu 0.1.0.exe`（DR-030 的 productName），新 `app.asar` 971 项且 `better-sqlite3` 的 `.node` 已按 `asarUnpack` 解包到 `app.asar.unpacked`；旧名产物已删除以免误装。本机无 Visual Studio Build Tools、GitHub 预编译包直连超时，改用 npmmirror 的 `better-sqlite3-v11.10.0-electron-v130-win32-x64`（Electron 33 = ABI 130）恢复二进制，并以 `pnpm exec electron-builder --win --publish=never "--config.npmRebuild=false"` 打包；**后续换机打包必须确认原生模块为 Electron ABI**，否则会静默打出不可用的包。另记录：未配置应用图标（使用 Electron 默认图标）、未配置代码签名；`nsis.deleteAppDataOnUninstall=false` 且 per-user 安装，卸载后 `%LOCALAPPDATA%\\Programs\\bluu` 随安装目录删除，`%APPDATA%\\bluu` 的用户数据按设计保留，验收时不应把后者当作残留 | 打包验收必须基于当前源码；旧产物缺运行时依赖属事实性缺陷，与 electron-builder 配置无关（T-03 打包时这些依赖尚未加入 `package.json`）。无 VS 环境不能走 `@electron/rebuild`，改用官方 ABI 预编译是当前唯一可复现路径 | 07 §6 的 NEXT_ACCEPTANCE 文件名与残留口径同步修正；`release/` 只保留新产物；T-32 的人工验收清单以新包名为准；后续若需在其它机器打包，先恢复 Electron ABI 二进制或安装 VS Build Tools |
| DR-054 | T-33 文档同步以**当前代码为唯一事实源**，不删除尚未落地的设计意图，而是显式标注"设计目标 / 当前实现"。核对发现并修正：03 §1.2 仍写 Tailwind + Radix + Zustand + electron-log（实际为 CSS Modules、React 本地状态、无日志库）；03 §2 仍写 `booru://thumb` 自定义协议（实际为 `images:fetch` + `blob:`）；03 §3 目录树包含不存在的 `resume.ts` / `naming.ts` / `verify.ts` / `tasks.ts` / `thumbcache.ts` / `diag/` / `renderer/store/` / `konachan.ts` / `tests/e2e/`；03 §6.1 列了未创建的 `sites` / `search_history` 表；03 §7 列了未实现的 `views:stats` / `diag:run` / `cf:manualVerify` / `cf:status`；03 §9 日志落盘不存在；03 §11 声称已配置 CSP 图片白名单与 `will-navigate` 拦截（实际均无）；03 §12 写有 Playwright E2E（实际无）。02 侧修正：外壳为顶部五页导航（AppShell/TopBar/SiteSwitcher 未实现）、网格无 sample 悬停预取、查看器无"复制链接/在浏览器打开"且 `O` 未实现、设置页实为四组（无常规/诊断）、主题暗色默认、光斑未落地。06 补 `jpeg_url` 独立压缩版语义与 `jpeg_file_size`、`popular_by_day/week/month` 端点（未实测）并标注仅启用 yande。04 §5 按已有证据逐项勾选或注明未覆盖原因（konachan、批量 100 张、日志落盘、清除缓存不勾选）。**未改任何业务代码** | 文档与实现长期分叉会让后续会话按错误前提开发（例如按 Tailwind 写样式、调用不存在的 `views:stats`、按旧默认模板验收）；而设计意图（外壳、亮色主题、光斑、缩略图缓存、E2E）仍属于既定方向，不能在同步时直接抹掉。保留设计目标 + 当前实现双栏标注，既满足"与实现一致"，也不丢失规划 | `docs/02-UX-Design.md`、`docs/03-Architecture.md`、`docs/04-Task-Plan.md`、`docs/06-API-Contract.md`（均仅文档，各自补 2026-11-05 变更记录）；`docs/07-Progress.md`（T-33 状态、本 DR、会话 58、§6）；不改源码、不加依赖 |
| DR-055 | T-36 搜索历史：迁移 006 建 `search_history(query TEXT PRIMARY KEY, last_used_at INTEGER NOT NULL, use_count INTEGER NOT NULL DEFAULT 1) WITHOUT ROWID` 与 `idx_search_history_last(last_used_at)`；不按站点分列，当前仅启用 yande 且查询语法两站共享，50 条为全局上限。`shared/search-history.ts` 提供 `SEARCH_HISTORY_LIMIT=50` 与 `normalizeSearchQuery`（trim + 折叠连续空白，空串返回 null）；写入时 `last_used_at` 取 `max(Date.now(), 当前最大值 + 1)`，保证同一毫秒内连续记录也能严格按最近使用排序。新增四个 IPC：`search-history:list`（—→`Result<string[]>`）、`search-history:record`（`{query}`→`Result<string[]>`，UPSERT 后事务内截断到 50 条）、`search-history:delete`（`{query}`→`Result<string[]>`）、`search-history:clear`（—→`Result<{removed}>`）；record/delete 直接返回更新后的完整列表，避免渲染层二次 list 造成竞态。渲染层 `SearchBar` 聚焦且输入为空时展示历史下拉，点击项填入输入框并立即提交，单项 × 删除，顶部“清空”；只在 `runSearch` 首页成功（`ok`）后记录 | 04 T-36 要求“最近 50 条、可复用可清空”，03 §6.1 只有“未建 search_history”的设想，必须落地迁移 006；站点只启用 yande，按站点分列会引入当前无收益的维度；历史属于查询串本身，跨站点复用语法一致 | 03 §6.1 补表并更新“未建”说明，03 §7 补四行；`shared/ipc-contract.ts` / preload / registry / SearchBar / SearchPage / index.css；新增 `storage/search-history.ts` 与 4 个 handler/input；单测覆盖去重、截断、排序、删除、清空与入参校验；不改搜索请求与已看/收藏逻辑 |
| DR-056 | T-37 标签黑名单：`shared/content.ts` 的 `ContentConfig` 新增 `blacklist: string[]`，随 `Settings.content` 写入 `config.json`（旧配置缺失时回落 `[]`）。归一化规则：trim + 小写、按空白/逗号切分、去重、上限 100；空串、含空白、含 `:`（元数据条件）或以 `-` 开头（应为正向标签）视为非法，`settings:set` 语义校验拒绝并返回 `CONFIG`，落盘前再统一小写去重。搜索：在 R18 过滤之后逐项追加 `-tag`，与用户已写的同名 `-tag` 去重（大小写不敏感，用户写法保留），空查询不拼接也不请求，追加数量经 `PostPage#blacklistFiltered` 回传并在搜索页提示。榜单：端点不支持 tags，故先按 R18 丢弃 explicit，再按黑名单丢弃命中任一标签的条目（标签名大小写不敏感），`blacklistFiltered` 只统计后者；R18 关闭的 `r18Filtered` 标记语义不变。配置在每次请求时由 `registry` 读取，保存即生效 | 04 T-37 要求"全局过滤"；`Settings.content` 是现成的持久化入口，无需新 IPC；搜索能用站点查询排除时不应再拉回本地过滤（省流量且翻页一致），榜单端点无 tags 参数只能本地过滤；重复追加 `-tag` 会让查询串膨胀且可能与用户意图冲突；大小写不统一会导致同一标签重复排除或漏排除 | `shared/content.ts`（归一化/切分/拼接/命中判定纯函数，新增 `MAX_BLACKLIST_TAGS`）、`shared/models.ts`（`PostPage.blacklistFiltered`）、`shared/settings.ts`（校验）、`main/ipc/settings-input.ts`、`main/ipc/handlers/{posts-search,posts-rankings,settings-set}.ts`、`main/ipc/registry.ts`、`SettingsPage.tsx` / `.module.css`（黑名单编辑区）、`SearchPage.tsx` / `RankingPage.tsx`（过滤提示）；02 §2.4/§9 与 03 §5.3/§7 同步；新增内容/搜索/榜单/设置单测 |
| DR-057 | T-28 konachan 适配：03 §5 原计划每站一个适配器文件，实际两站共用 `moebooru.ts`，新增 `main/sites/adapters.ts#getSiteAdapter(site)` 按站点缓存单例并注入对应 HTTP 通道（yande `ses.fetch`、konachan 隐藏窗口 CF，DR-010），删除 `sites/yande.ts`。`posts:search` / `posts:rankings` / `tags:suggest` 三个 handler 由"注入单个适配器"改为"注入 `getAdapter(site)`"，`posts:rankings` 移除仅 yande 的限制；IPC 入参与返回结构不变（`site` 本就在契约中）。渲染层在搜索页与榜单页各加一组站点切换（复用收藏页 `site-tabs` 样式），搜索切站后按当前关键词在新站点重搜、榜单切站后按当前入口与日期重载；榜单查看器点标签跳搜索时 `App#searchRequest` 携带来源站点，避免在另一站搜同名标签。`IMAGE_HOSTS` 增加 `konachan.com` / `assets.konachan.com` / `files.konachan.com` 映射（覆盖预览与原图 host 差异，防止未知 host 回落 yande 会话），CSP `img-src` 同步放行；下载任务的站点取 `post.site`，无需改动 | 04 T-28 要求两站搜索、榜单、下载全可用；`moebooru` 是两站的共同 API 结构，复制适配器会带来两份易漂移的解析代码；`posts:rankings` 原先硬编码拒绝 konachan，站点路由必须在 handler 层解决；未知图片 host 默认回落 yande 会让 konachan 图片共用错误会话，故补齐 host 映射。P-02 字段结构与 P-04 图片 cookie 无法离线验证，留待真实网络人工复验 | `main/sites/adapters.ts`（新增）、`main/sites/yande.ts`（删除）、`main/ipc/handlers/{posts-search,posts-rankings,tags-suggest}.ts`、`main/ipc/registry.ts`、`shared/constants.ts`（`IMAGE_HOSTS`）、`shared/sites.ts`（`SITE_LABELS`）、`renderer/index.html`（CSP）、`renderer/App.tsx`、`renderer/pages/{SearchPage,RankingPage}.tsx`、`tests/unit/{posts-search,posts-rankings,tags-suggest}.test.ts`；02 §2.1/§4、03 §3/§5/§7、06 §1、09 §3.2（TC-35）/§4 M5 同步；新增按站点路由单测 |
| DR-058 | 下载目录不可用的错误闭环：`queue.enqueue` 对 `mkdirSync` 单独兜底，抛 `DOWNLOAD`「下载目录不可用，请在设置中选择其他目录」并把目录与系统错误写入 `detail`（此前原始异常被 `downloads:enqueue` 的通用 catch 吞成「加入下载队列失败」）。`settings:set` 在落盘前对非空下载目录执行 `mkdirSync` 可创建性校验，失败返回 `CONFIG`「设置未保存：下载目录不可用（路径）」，不写配置 | 用户配置的 `H:\1\` 外接盘未接入时，入队阶段 `mkdirSync` 抛 ENOENT，界面只看到通用失败，无法判断是盘符还是权限问题；保存时校验可在配置阶段拦截同类问题。目录可能在保存后离线，故入队阶段仍需兜底，不能只做保存校验 | `main/download/queue.ts`、`main/ipc/handlers/settings-set.ts`、`tests/unit/downloads-queue.test.ts`；02 §9 与变更记录同步 |
| DR-059 | 入队前目录校验与选择框：新增 `main/download/destination.ts#createDestinationGuard`，`downloads:enqueue` 在写任务前调用（handler 新增可选 `ensureDestination`，便于单测）。guard 读取配置目录：空串时用默认 `userData/downloads` 并自动创建；自定义目录不存在或指向文件时，通过注入的 `pickDirectory` 弹原生目录选择框，选中后 `mkdir` + 写回 `config.json` + `queue.updateConfig` 热更新再继续入队；取消返回 `DOWNLOAD`「未选择下载目录，下载未开始」，保存失败返回 `CONFIG`。目录校验放在入参校验之后，避免非法请求先弹框 | 用户要求"下载先检查路径是否有效，无效就弹出路径选择框"；仅报错仍需要用户手动进设置页，弹框可直接选到可用目录并写回，减少一步操作；`updateConfig` 保证本次及后续任务立即可用，无需重启 | `main/download/destination.ts`（新增）、`main/ipc/handlers/downloads-enqueue.ts`、`main/ipc/registry.ts`（dialog 接线）、`tests/unit/download-destination.test.ts`（新增）、`tests/unit/downloads-handlers.test.ts`；02 §7.5、03 §3/§7、09 TC-36 同步 |
| DR-061 | 用户报障「下载时选了目录，完成后文件仍在默认目录」并要求设置页也能弹目录框：① 根因不是入队校验失效——guard 已写回设置并热更新队列，新任务会用新目录；实际是已下载图片按 `task.url` 命中 done 任务被跳过、或重新下载沿用旧 `destPath`，所以文件留在旧目录（由 DR-062 修复）。② `settings:get` 读取后设置页草稿常驻不重读，guard 写回后界面仍显示旧值；新增 `settings:destination-changed` 广播同步草稿。③ 设置页下载目录新增「选择文件夹…」，走 `settings:pick-download-dir`，草稿目录可用时作为对话框 `defaultPath`，为空/不可用回退配置目录或默认目录；选择结果进草稿，沿用保存按钮落盘 | 用户预期"选了哪个目录，下载就落在哪个目录；下载时改的目录在设置里可见"；设置页是常驻页面，不会自动重读配置；目录输入框纯手填易打错盘符 | `shared/ipc-contract.ts`（通道与类型）、`preload/index.ts`、`main/ipc/handlers/settings-pick-download-dir.ts`（新增，可注入依赖便于单测）、`main/ipc/registry.ts`（注册 + 写回后广播）、`renderer/pages/SettingsPage.tsx` + `.module.css`（按钮、订阅、反馈）、`tests/unit/settings-pick-download-dir.test.ts`；09 TC-38/39；02 §7.5、03 §7；不加依赖 |
| DR-062 | DR-061 的文件落点修复：`downloads:enqueue` 中，已完成任务（`status='done'`）若 `destPath` 不在当前下载目录下，不再计入"已下载"跳过；改为按当前目录重算目标路径，写回任务（`relocate`：`dest_path/url/md5/bytes_total/updated_at` 更新、状态回 `queued`、`bytes_done` 归零），随后正常下载。旧目录成品文件保留，不删除；旧 `.part` 清理失败不影响迁移。运行中/排队中/暂停任务仍保持原目录（DR-040 不变） | "切换目录后再次下载应落到新目录"，否则用户看到的是旧目录文件；DR-042 的复用只应复用同一目录内的任务 | `main/download/queue.ts`（路径归属判断 + 迁移分支）、`main/storage/downloads.ts`（`relocate`）、`tests/unit/downloads-queue.test.ts`（`updateConfig` 后重新下载迁到新目录）、`tests/unit/downloads-store.test.ts`（`relocate` 落库）；09 TC-37；02 §7.4 |
| DR-065 | 用户报障「点击关闭 18R 后整页向上平移约半屏，顶部导航不可见、下半部分空白」：设置页 `.page` 是内部滚动容器，但 `Switch` 把原生 checkbox 做成 `position:absolute; width:1px; height:1px; opacity:0`，其 label `.root` 未定位，checkbox 的包含块因此是初始包含块（视口）。该绝对定位框的静态位置落在设置页内容深处，逃出 `.page` 的裁剪并计入文档滚动溢出（`body{overflow:hidden}` 只挡用户滚动，挡不住聚焦引起的程序化滚动）；点击 label 使 checkbox 获得焦点时，Chrome 滚动的是整个文档，于是导航被滚出视口、下方露出空白。修复：`Switch.module.css#.root` 增加 `position: relative`，让隐藏 checkbox 以 label 为包含块，不再参与文档滚动区域；长内容仍由设置页自身滚动。本机 Electron 33 无窗口探针（`show:false` + `executeJavaScript`）实测：修复前文档 `scrollHeight 865` / `clientHeight 638`，聚焦隐藏 checkbox 后 `scrollTop 227.2`；修复后 `scrollHeight == clientHeight == 638`、`scrollTop` 保持 0，滚动只发生在设置页容器内 | 用户只看到"页面渲染坏了"，实际是隐藏表单控件定位缺陷，与保存设置、窗口尺寸、渲染进程崩溃无关；`body{overflow:hidden}` 不能让文档免于程序化滚动，必须消除文档级溢出 | `renderer/components/Switch.module.css`（`.root` 加定位）；02 §9 与变更记录、09 TC-43；不改业务逻辑、不加依赖 |
| DR-064 | 用户要求「选择了路径就不需要再生成 `yande` 文件夹，直接把图片保存在设置的路径下」：默认命名模板由 DR-043 的 `{site}/{md5}.{ext}` 改为 `{md5}.{ext}`，下载文件直接平铺在设置的下载目录；`parseDownloadConfig` 把旧默认值（含 DR-043 默认与更早的多层默认）统一迁移到新默认，用户自定义模板原样保留；超长路径的紧凑回落同为 `{md5}.{ext}` | 站点子目录对用户没有价值，用户按设置目录管理文件；`config.json` 里已写入的旧默认值若不迁移，界面/实际路径仍会继续建 `yande` 子目录 | `shared/downloads.ts`（默认模板与旧默认集合、紧凑路径）、`tests/unit/downloads-template.test.ts`（默认与迁移用例）、`tests/unit/downloads-queue.test.ts`（迁移/修复用例路径断言）；02 §7.3/§7.5、03 §8、09 TC-42；不加依赖 |
| DR-063 | 用户报障「把设置里的下载文件夹删掉后，重新下载/普通下载都失败且不弹选择路径」：实测失败任务 `bytes_done=0`、目标在 `...\Camera Roll\yande\`，而两个原图 URL 经 hostmap 直连均 200；Electron 内实测 `ses.fetch` 206 正常、`fs` 打开 `.part` 会抛 `EPERM`/`ENOENT`——失败发生在写盘，且删掉文件夹后 Windows 会立即重建同名"已知文件夹"，`isUsableDirectory` 只看"存在"于是不弹框，错误被吞成通用「下载失败，请重试」。修复：① `isUsableDirectory` 增加可写探测（创建并删除临时探针文件），探测失败即视为不可用→弹选择框；② 队列 `run()` 写盘前 `mkdirSync(dirname(partPath))` 重建父目录；③ 捕获 `ENOENT`/`EPERM`/`EACCES`/`EROFS`/`ENOTDIR`/`ENOSPC` 时调用新增的 `DownloadQueueOptions#requestDestination`（主进程弹目录框并写回配置，并发失败复用同一次弹框），选中后 `store.relocate` 把任务迁到新目录（保留原有相对路径，默认模板下只有文件名）并重新排队，取消才落 `failed`；④ 失败文案区分"下载目录不可用，请重新选择目录"/"磁盘空间不足，请清理或更换下载目录"，网络与 HTTP 错误不弹目录框 | 用户预期"删掉目录后点下载应弹目录框并落到新目录"，而不是无解释失败；删除后 Windows 已知文件夹自愈让"存在性检查"失效；`bytes_done=0` 说明失败在首次写盘而非流传输，通用错误文案掩盖了真实原因 | `main/download/destination.ts`（可写探测）、`main/download/queue.ts`（`requestDestination`、写前建目录、文件系统错误分类、`repairDestination` 迁移重排）、`main/ipc/registry.ts`（`applyDownloadDestination` 抽取、弹框去重接线）、`tests/unit/downloads-queue.test.ts`（迁移重排 + 取消失败 2 条）；02 §7.5、03 §8、09 TC-40/41；不加依赖 |
| DR-060 | 用户报障「`pnpm dev` 关闭窗口后进程不退出，需 Ctrl+C」：T-28 接入 konachan 后，首次 konachan 请求会创建隐藏的 CF 挑战窗口（03 §4.3 / DR-010），该窗口只在 `will-quit` 时销毁；因此关闭主窗口后 `window-all-closed` 永不触发，`app.quit()` 不被调用，主进程与 `electron-vite dev` 持续存活。修复：主窗口 `closed` 时若当前平台非 darwin 直接 `app.quit()`（隐藏 CF 窗口随 quit 一并关闭，`will-quit` 仍负责 `destroy` 与关库）；macOS 保留关窗常驻语义；`window-all-closed` 兜底保留 | 单窗口应用不存在"关掉主窗口但保留其它窗口"的产品语义；仅当用户访问过 konachan 才复现，属于 T-28 引入的回归。此前只在 `window-all-closed` 退出是按"无隐藏窗口"的前提写的，隐藏窗口加入后该前提失效 | `main/index.ts`（主窗口 `closed` 主动 `app.quit()`）；07 本行与会话 64；不改 CF 通道与下载逻辑，不加依赖 |
| DR-039 | T-09 代理落地为 `config.json#network.proxy = {mode: 'direct' \| 'http' \| 'socks5', host, port}`（默认 `direct` + `127.0.0.1:7890`）。app ready 后对两站 session 调用 `setProxy({mode:'fixed_servers', proxyRules})`，再用 `resolveProxy(yande)` 复检；规则非法、复检无法识别或返回 `DIRECT` 时立即回退 `mode:'direct'`。非直连时另用既有 HTTP 客户端探测一次 `/post.json?limit=1`（8s 超时、0 重试），只有 `NETWORK` / `TIMEOUT` 才判定代理不可达并回退，429 / 5xx / CF 视为代理可用。回退原因经新增 `network:status` IPC 读取、`network:status-changed` 事件广播，渲染层在导航下方以 `role=alert` 横幅提示，可手动关闭 | 03 §4.5 只写 `resolveProxy`，只能验证"规则是否被系统采纳"，无法识别"能解析但连不通"的代理；而 §6 `NEXT_MANUAL` 要求不可达代理也回退，故补一次可被既有错误分类约束的轻量探测。03 §7 原本没有代理状态通道，界面无法获知回退原因 | 新增 `shared/proxy.ts`（纯函数：规则组装、配置解析、复检解析、回退判定）与 `main/network/proxy.ts`（应用/复检/探测/回退/状态广播）；`AppConfig` 增加 `network` 分组；preload 新增 `getNetworkStatus` / `onNetworkStatus`；默认直连会显式关闭 Chromium 的系统代理继承。代理编辑入口仍归 T-30（当前手工编辑 `config.json` 后重启生效）；探测请求计入站点令牌桶，但不参与搜索、下载与 CF 通道 |
| DR-068 | konachan 首访体验优化（用户指定）：① `main/index.ts` 在主窗口创建后调用 `prewarmKonachan()`，后台执行 `getCfChannel('konachan').prewarm()`（先 `ensureClearance()` 再 `ensurePage()`），失败静默；② `cloudflare.ts` 的 cookie 轮询间隔由 1s 缩短为 400ms，25s 总超时不变；③ 搜索页与榜单页首屏 `loading` 状态在 `site === 'konachan'` 时追加提示"正在通过 Cloudflare 验证，首次访问可能需要 10~25 秒，请稍候"，复用既有 `.state-view__description` 类，不新增全局样式。CF 挑战本身的 JS 执行时间无法缩短，预热只是把等待从用户点击后移到启动阶段，并把隐藏窗口的生命周期提前到启动（仍由 `will-quit` 销毁，DR-060 不回归） | 用户反馈 konachan 首次访问很慢，且询问是否每次都要等。实测根因是无有效 `cf_clearance` 时需隐藏窗口求解 CF 挑战（10~25s）；cookie 存于 `persist:` 分区，有效期内跨重启复用，但过期/换 IP/UA 不一致会重新挑战。预热收益最大且不改协议实现；轮询 1s 有约 0.5~1s 可省；静态提示用于避免误判卡死。不伪造 cookie、不引第三方镜像 | `src/main/network/cloudflare.ts`（`POLL_INTERVAL_MS=400`、新增 `prewarm()`）、`src/main/network/http-site.ts`（新增 `prewarmKonachan()`）、`src/main/index.ts`（启动预热调用）、`src/renderer/pages/SearchPage.tsx`、`src/renderer/pages/RankingPage.tsx`（首屏提示）；02 §2.5、03 §4.3、09 TC-47/M5；不加依赖 |
| DR-067 | T-34 诊断页落地：新增 IPC `diag:run`（`{site}` → `Result<DiagReport>`），主进程 `main/diagnostics/service.ts` 编排六项 `dns/tcp/tls/proxy/cf/disk`，`probes.ts` 提供 DNS / TCP / TLS 直连探测；hostmap 命中时 TCP/TLS 直连映射 IP、TLS `servername` 仍用站点域名，未命中回退系统 DNS（5s / 8s 超时）。每项独立结算，单项异常只标记该项并附建议，不中断整份报告；每项返回 `durationMs`。CF 只检查 session 中是否已有 `cf_clearance`（yande 跳过），**不主动触发隐藏挑战窗口**，未取得时给警告而不提供手动验证按钮（`cf:manualVerify` 仍为独立任务，03 §7）。磁盘项复用 DR-063 的 `isUsableDirectory`（存在 + 目录 + 可写）；未配置的默认目录缺失时先创建再判定（与 DR-059 首次下载一致，用户配置的目录不会被自动创建）。渲染层新增 `DiagnosticsPage`（顶部导航第六项），复制报告由 `shared/diagnostics.ts#formatDiagReport` 生成纯文本。按 07 §6 验收口径，02 §10 原设计的"限速（最近 5 分钟请求数）"改为"磁盘（下载目录可用性）"，不引入请求计数基础设施；错误卡片暂不加「打开诊断」跳转（DR-052 的延后项） | 07 §6 的 NEXT_ACCEPTANCE 明确六项为 DNS/TCP/TLS/代理/CF/磁盘，与 02 §10 的"限速"冲突，按"规则以 07 最新内容为准"取磁盘；诊断需要可解释、可离线验收，主动触发 CF 挑战会让单次诊断额外等待约 11–25s 并创建隐藏窗口，故只读现有 cookie 状态；请求计数需要改动 HTTP 客户端统计口径，超出 T-34 范围 | `src/shared/diagnostics.ts`（新增：类型、标签、汇总、报告文本）、`src/main/diagnostics/{service,probes}.ts`（新增）、`src/main/ipc/{diag-input,handlers/diag-run}.ts`（新增）、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/ipc/registry.ts`（服务接线与 `diag:run` 注册）、`src/renderer/pages/DiagnosticsPage.tsx` + `.module.css`（新增）、`src/renderer/App.tsx`（导航第六项）、`tests/unit/diagnostics.test.ts`（新增 13 条）；02 §1/§1.1/§2.5/§10/§15、03 §3/§7/§9、04 §5、09 TC-46；不加依赖 |
| DR-069 | T-47 关注动态：新增迁移 007（`subscriptions(site,tag,created_at,initialized,last_seen_post_id,last_checked_at)` + `subscription_posts(site,tag,post_id,first_seen_at,unread)`，均 epoch 毫秒），作品快照复用 `posts`；关注按站点隔离，首次成功拉取最近 20 条全部已读并置 `initialized=1`，之后仅 `post_id > last_seen_post_id` 标未读，单关注保留最近 100 条；刷新按站点串行、同站点并发复用同一 Promise，单关注失败不阻断其它关注，启动后延迟 3s 静默刷新；拉取沿用 `applyR18Filter` + `applyBlacklistFilter`，过滤后无正向标签则跳过；时间线按 `(site,post_id)` 去重、未读取或；取消关注事务内级联删除，`record` 写入前校验订阅存在避免孤儿 | 用户需要关注固定画师/标签并快速看到最近作品；首次拉取必须视为已读，否则会一次性产生 20 条历史未读；`last_seen_post_id=0` 无法区分「首次成功但结果为空」与「从未成功」，故加 `initialized`；同作品被多个关注命中会在聚合视图重复并虚增未读数，必须去重 | 新增 `storage/migrations/007_subscriptions.sql`、`shared/subscriptions.ts`、`main/storage/subscriptions.ts`、`main/subscriptions/service.ts`、`main/ipc/follows-input.ts` 与 6 个 `handlers/follows-*`、`renderer/components/FollowsPanel.tsx` + `.module.css`；改 `ipc-contract.ts`、`preload/index.ts`、`ipc/registry.ts`、`main/index.ts`、`FavoritesPage.tsx`、`TagList.tsx`、`InfoPanel.tsx`、`ImageViewer.tsx`、`PostGrid.tsx`、`PostCard.tsx`、`styles/index.css`；02 §8、03 §3/§6.1/§7、04 §2 P1、09 TC-48；`tests/unit/{db,history}.test.ts` 迁移断言同步更新；不加依赖 |
| DR-072 | 关注动态浏览改版（T-55，用户反馈「一个标签占一屏，想看指定标签得一直翻页」）：把「聚合时间线 / 按关注分组」改为「时间轴 / 标签」两页签。① 时间轴按 `first_seen_at` 的**本地日期**分组（作品快照复用 `posts`，日期取首次发现时间的本地自然日），只渲染有新增作品的日期、跳过空日期，日期内按首次发现时间倒序；每日先以单行卡片展示，列数按容器宽度自适应，若当日作品数超过列数，末位显示「查看全部 N 张」，点击就地展开为完整网格，同一时间只展开一个日期。② 标签页每个关注占一行：行头显示 `#标签`、未读数、作品数与「全部已读 / 取消关注」，行内同样单行 + 宽度自适应 + 末位「查看更多」，点击就地展开为完整网格并提供「收起」。③ 列数算法为 `max(1, floor((容器宽度 - 两侧 12px + 12px) / (200px + 12px)))`，用 `ResizeObserver` 在容器尺寸变化时重算；行内卡片统一 1fr 等宽。④ 不改数据库、IPC 与刷新服务：日期分组是 `buildSubscriptionTimeline` 输出上的纯函数派生，未读仍是"打开即清、分组可全清"。行/展开两种形态共用同一份数据与同一套 `PostCard` 交互 | 用户实际使用时，原分组视图每个标签渲染全部作品（最多 100 条），一个标签就占满一屏，想找某个标签需要长距离滚动；用户更希望"按天回顾当天新增"和"每个标签横向扫一眼、按需展开"。按宽度自适应比固定条数更贴合窗口尺寸变化；就地展开避免丢失当前浏览位置；只做前端派生可把风险限制在渲染层，存储与已读语义保持不变 | `shared/subscriptions.ts`（新增日期分组与日期标签纯函数）、`renderer/components/FollowsPanel.tsx` + `.module.css`（重写两页签布局与列数计算）；02 §8.2、09 TC-53、04 §2 P1、07 本行与 P-36（人工验证口径同步更新）；不改 `storage/`、`subscriptions/service.ts`、`ipc-contract.ts`；不加依赖 |
| DR-070 | 多源壁纸接入的站点抽象（规划，T-48）：不按站点复制适配器，而是把站点抽象为 provider——`SiteId` 扩为 `yande/konachan/wallhaven/pexels/bing`，`shared/sites.ts` 新增 `SITE_CAPABILITIES`（`search` / `rankings` / `suggest` / `needsKey` / `curated`）驱动 UI 与 handler；适配器 `search` 必选，`rankings` / `suggestTags` 改为可选。`Post` 对无对应概念的站点做占位归一化：`md5` 空串、下载身份键改为 `site:id`、`rating` 无分级站点固定 `safe`（wallhaven 按 purity 映射）、`score` 取站点收藏/点赞数、`createdAt` 缺失记 `0` 且界面不显示时间、`tags` 缺失为空数组；下载命名模板新增 `{site}` / `{id}`，`{md5}` 在 md5 为空时回退为 `site_id`，md5 校验仅对提供 md5 的任务执行 | 现有 `SITE_IDS` 的 zod 枚举、`Post` 必填字段、`MoebooruAdapter` 必选方法、收藏页硬编码站点名与 `IMAGE_HOSTS` 都假设"每站都有 md5 + 分级 + 标签 + 榜单"；直接加站会在 8 处以上漏改，能力表把差异收敛为一份声明。占位规则可避免改 `download_tasks` 表结构与既有下载语义 | `shared/{constants,sites,models,downloads}.ts`、`main/sites/{adapters,types}.ts`、`main/ipc/*-input.ts`、`main/download/queue.ts`、`renderer/pages/{SearchPage,RankingPage,FavoritesPage}.tsx`、`renderer/index.html`（CSP）；`download_tasks` 不加列；03 §5、06 §2/§3 同步；新增能力表与占位归一化单测 |
| DR-071 | 第三方图库密钥存放（规划，T-49）：`config.json#providers` 新增 `wallhavenApiKey` / `pexelsApiKey`，随 `Settings.providers` 经 `settings:get/set` 读写；设置页掩码显示、保存前 `trim`、空白视为未配置；未配置时对应站点在搜索页不可选并提示原因；密钥只在本机渲染层与主进程间传递，不写入日志、不进入错误 `detail`、不进入诊断报告 | 现有设置只有 hostmap/content/downloads/network 四组，没有凭证位置；keytar 等系统钥匙串会引入原生依赖与打包成本，与"仅 Windows x64、单机应用"现状不符；`config.json` 本身已是明文配置，威胁模型以本机用户为准 | `shared/{settings,providers}.ts`、`main/ipc/settings-*`、`SettingsPage.tsx` + `.module.css`、`main/sites/{wallhaven,pexels}.ts`；02 §9、03 §7/§11 补凭证处理说明；新增设置解析与校验单测 |
| DR-073 | T-50 wallhaven 适配：`GET /api/v1/search` 固定带 `categories=111`，`atleast` 由 `width:` 下界映射（≥3840→3840x2160、≥2560→2560x1440、≥1920→1920x1080，其余按 16:9 推导偶数高），`sorting` 由 `order:` 映射（score→relevance、fav→favorites、random→random）。R18 关闭（handler 追加 `-rating:e`）→ `purity=100`；开启且无 rating 意图 → `111`；显式 `rating:` 按位合并（safe/questionable/explicit → `1/1/1` 位序）。站点字符串 id 以 base36 解码为安全整数作为本地身份键，`md5=''`，下载命名回退 `wallhaven_<id>`；`score` 取 `favorites`、`tags=[]`、`created_at` 按 UTC 转毫秒。未配置 key 直接返回 CONFIG（不请求）；HTTP 401 映射为密钥无效的 CONFIG（不重试），429 保留 RATE_LIMITED 并给出 wallhaven 文案。密钥通过 `setProviderKeySource` 每次请求读取，设置保存后无需重启 | wallhaven 的查询语法与 moebooru 不同，`rating/width/order` 不能原样拼进 `q`；purity 是唯一可表达 R18 的开关，必须在适配器内映射。字符串 id 与本地 `Post.id`（number）及收藏/下载主键不兼容，base36 在 6 位长度内不会溢出安全整数。401 若沿用通用 NETWORK 文案，用户无法判断是密钥问题；429 保留自动退避语义但补充站点来源 | 新增 `main/sites/wallhaven.ts`、`tests/unit/wallhaven.test.ts`；`shared/constants.ts`（`isSiteId` / `isAnySiteId`）、`shared/{models,downloads,ipc-contract}.ts`、`main/sites/adapters.ts`、`main/ipc/registry.ts`、7 个 `ipc/*-input.ts`、`main/storage/{downloads,favorites,views,history,tags}.ts`、`main/download/queue.ts`、`renderer/components/{FollowsPanel,ImageViewer}.tsx`（关注入口对非 booru 站点收敛）；06 §2/§3 待 T-54 补契约 |
| DR-066 | T-35 自动更新落地：只支持 **NSIS 安装版**，便携版（`PORTABLE_EXECUTABLE_DIR` 存在）与未打包的 `pnpm dev` 返回 `unsupported`，明确提示而非报错。用 `electron-updater` 的 `autoUpdater`，`autoDownload=false`、`autoInstallOnAppQuit=true`、`allowPrerelease=false`；electron-builder 增加 `publish.provider=github`（`owner: LeDonX`、`repo: bluu-wallpaper`，仓库后于 2026-11-06 改名为 `lepic`），打包时生成 `app-update.yml`，检查更新走 GitHub Release 的 `latest.yml`。检查/下载/安装全部由用户在设置页「关于与更新」手动触发（PRD FR-18 为手动检查），状态经新增 `updates:get-state` 读取与 `updates:status` 广播（`idle/checking/not-available/available/downloading/downloaded/error/unsupported`）；下载进度按事件实时刷新。安装调用 `quitAndInstall(false, true)`，重启后生效。更新失败只展示中文提示，不影响现有功能 | 未签名、未配置图标的安装包无法离线验证真实升级链路，但客户端流程、状态机与 IPC 可先落地并有单测；T-35 验收要求 `检查更新、下载、重启生效`，必须有可见的手动入口；便携版没有安装器上下文，electron-updater 的 NSIS 流程不适用，需显式区分；仓库地址已由 `git remote` 确认，无需把更新源做成用户可编辑配置 | `package.json`（新增依赖 `electron-updater`）、`electron-builder.yml`（`publish`）、新增 `shared/updates.ts` / `main/update/service.ts`、`shared/ipc-contract.ts`、`preload/index.ts`、`main/ipc/registry.ts`（服务实例化与 4 个 handler）、`SettingsPage.tsx` + `.module.css`；02 §9、03 §3/§7/§10、04 §5、09 TC-44/45；新增 `tests/unit/updates.test.ts` |
| DR-074 | 产品名定为 **LePic**（用户反馈 Bluu / 蓝噗 不满意，确认不设中文名；英文取 LeDon + picture）。`appId=com.lepic.app`、`productName=LePic`、`shortcutName=LePic`、`APP_NAME='LePic'`、数据库 `userData/lepic.db`；窗口标题与诊断报告标题同步；内部技术命名（`window.booru`、`BooruApi`、`booru://`、IPC 前缀）继续不跟随品牌。取代 DR-030 的「不写自动迁移代码」口径：新增 `main/storage/legacy-profile.ts`，启动最早阶段把 `%APPDATA%\bluu\config.json` 与 `bluu.db` 复制为 `%APPDATA%\lepic\config.json` 与 `lepic.db`（目标已存在则跳过，不复制 `Partitions`） | 用户明确要求再次改名，且旧中英文名不再使用；改名会改变 Electron 的 userData 目录，用户已确认保留设置、收藏与下载记录，手工迁移不可持续，需自动化；旧目录保留可回退，cookie / CF clearance 仍由应用重新获取 | `package.json`、`electron-builder.yml`、`src/shared/{constants,diagnostics,settings}.ts`、`src/main/{index,bootstrap}.ts`、`src/main/storage/legacy-profile.ts`（新增）、`src/main/download/destination.ts`、`src/renderer/index.html`、`scripts/spike-sqlite.cjs`、`tests/unit/{settings,downloads,downloads-store}.test.ts`、`tests/unit/legacy-profile.test.ts`（新增）；01~10 与 `docs/index.txt` 品牌同步；02 §1.1 角色形象与命名改由 T-43 重新确定；GitHub 仓库 `LeDonX/bluu-wallpaper` 暂不改名，自动更新源不变 |
| DR-076 | T-52 Bing 每日壁纸：新增能力位 `SITE_CAPABILITIES.daily`（仅 bing=true）与 `SiteAdapter.daily?()` 可选方法，新增 `daily:list`（`{site}` → `Result<PostPage>`，入参 zod 校验，能力缺失或适配器无 `daily` 时 CONFIG）。请求 `GET /HPImageArchive.aspx?format=js&idx=0&n=8&mkt=zh-CN`；`Post.id` 取 `enddate`（回退 `startdate`）的 `YYYYMMDD` 整数，`createdAt` 为该日期本地零点 epoch 毫秒（避免渲染层按 UTC 跨日），`previewUrl` 取 `urlbase_400x240.jpg`、`sampleUrl`/`fileUrl` 取 `urlbase_1920x1080.jpg`，`md5=''`、`rating='safe'`、`score=0`、`tags=[]`、`fileSize=0`，`copyright` 写入 `Post.source`；空 `images` 返回空页，日期/`urlbase` 缺失或非法 JSON 判 PARSE，429 映射 RATE_LIMITED 中文案；关键词搜索直接 CONFIG。渲染层新增 `DailyPage`（8 张卡片、日期倒序、卡片开查看器复用查看与下载、首次激活才请求），导航入口按 `daily` 能力位过滤，页面常驻挂载但独立于搜索页 | 每日壁纸是"按天列表"而非关键词搜索，和 booru 的 `posts:search`/榜单语义不同，单独通道避免把站点特例塞进搜索 handler；Bing 不返回 md5/分级/评分/标签，沿用 DR-070 的占位归一化；`enddate` 作为 id 既稳定又能让下载文件名回退为 `bing_YYYYMMDD.jpg`；本地零点避免 UTC 格式化在非零时区显示前一天；入口按能力表隐藏，符合"能力表驱动 UI" | 新增 `main/sites/bing.ts`、`main/ipc/daily-input.ts`、`main/ipc/handlers/daily-list.ts`、`renderer/pages/DailyPage.tsx` + `.module.css`、`tests/unit/bing.test.ts`（11 条）、`tests/unit/daily-list.test.ts`（4 条）；改 `shared/sites.ts`（能力位）、`main/sites/{types,adapters}.ts`、`shared/ipc-contract.ts`、`preload/index.ts`、`main/ipc/registry.ts`、`renderer/App.tsx`、`tests/unit/constants.test.ts`；03 §5/§7/§14 同步；06 契约与 02 UX 待 T-54 |
| DR-077 | T-53 多源 UI 收尾：① `SiteCapabilities` 新增 `resolutionFilter`（yande/konachan/wallhaven=true，pexels/bing=false），搜索页仅在支持站点显示最小分辨率下拉，选值以 `width:>=N` 拼入查询串，wallhaven 由 `atleast` 映射、moebooru 原样透传；② 搜索/榜单/收藏/每日入口统一由能力表派生（`sitesWithCapability`），搜索 tab 覆盖 yande/konachan/wallhaven/pexels，未配置 key 的第三方站点置灰并提示；③ pexels 精选站点切站时自动以空查询加载，且空查询允许翻页；④ 收藏页 tab 改为 `ALL_SITE_IDS`（含 bing/pexels），下载任务站点名改用 `SITE_LABELS`；⑤ 新增迁移 008 给 `posts` 补 `source` 列，收藏快照保留署名/版权，信息栏对 pexels 标注「摄影」且 URL 可点；⑥ `.app-nav` 允许换行，7 项导航在 1024 宽不溢出 | 站点差异集中到能力表，避免按站点散落 if；收藏/信息栏在新站点也能保留署名 |
| DR-075 | T-51 pexels 适配：`GET /v1/search?query=&page=&per_page=24`，空查询（且无正向标签，如仅 `rating:`）走 `GET /v1/curated?page=&per_page=24`，请求头 `Authorization: <key>`。`posts:search` 原按 09 TC-06 对所有站点空查询直接返回空页；现按能力表 `curated` 放行，仅对 pexels 等精选站点把空查询交给适配器，且该分支不追加 R18/黑名单过滤（pexels 只有 safe 内容）。归一化：`md5=''`、`rating='safe'`、`score` 取 `liked`（布尔无计数，true→1）、`tags=[]`、`createdAt=0`、`fileSize=0`；`previewUrl=src.medium`、`sampleUrl=src.large2x`、`fileUrl=src.original`；摄影师署名写入 `Post.source`，有姓名与主页时格式为 `姓名（URL）`，供 T-53 信息栏展示。未配置 key 直接 CONFIG（不请求）；HTTP 401→密钥无效 CONFIG（不重试）；429 保留 RATE_LIMITED 并给 pexels 文案 | pexels 无分级/标签/md5/发布时间与点赞计数，与 booru 字段差异最大；空查询在 pexels 是有意义的产品入口（精选），与 TC-06"空查询不发请求"冲突，按能力表做例外比在 UI 层硬编码站点判断更可复用；署名放进 `source` 可复用现有 `Post` 形状与信息栏，避免为 T-53 提前改表结构 | 新增 `main/sites/pexels.ts`、`tests/unit/pexels.test.ts`；`main/sites/adapters.ts`（路由与密钥注入）、`main/ipc/handlers/posts-search.ts`（curated 空查询放行）、`tests/unit/posts-search.test.ts`（新增 1 条）；06 契约待 T-54 补充；未改 UI 站点入口（归 T-53） |

---

## 4. 已知问题与待验证

| ID | 问题 | 影响 | 验证方式 | 关联任务 |
|---|---|---|---|---|
| P-01 | CF 自动通行验证 | 已验证通过（2026-11-03），但暴露 `ses.fetch` 不可用 | 最小脚本 `scripts/spike-cf.cjs`：隐藏窗口 11s 取到 `cf_clearance`；窗口内 fetch 200 | T-08 |
| P-02 | konachan 字段结构未实测 | 适配器可能字段不符 | 本地网络跑通后抓真实响应 | T-28 |
| P-03 | `popular_recent` 的 `period` 是否生效未验证 | 榜单周期可能不准 | 对比 1d/1w/1m 结果差异 | T-29 |
| P-04 | `files.konachan.com` 图片是否需 cookie | 下载可能 403 | 用带 cookie 与非 cookie 各测一次 | T-28 |
| P-05 | better-sqlite3 在 Electron 下 ABI 兼容 | ~~可能导致启动失败~~ 已验证（2026-11-03 会话 16）：Electron 33（ABI 130）加载预编译包并 SELECT 成功 | `scripts/spike-sqlite.cjs`；应用两次启动后 `schema_migrations` 仅 1 条 | T-13 |
| P-06 | page 参数上限未知（1001 仍有效） | 深度翻页策略 | 抽样测 2001/5001 | T-12 |
| P-07 | 站点限速阈值未实测 | 可能触发 429 | 逐步加压观察响应码 | T-07 |
| P-08 | 本执行环境内 Electron GUI 启动崩溃（0xC0000005） | 无法自动验证窗口渲染 | 本地桌面手动 `pnpm dev`；最小空应用同样崩溃，`ELECTRON_RUN_AS_NODE` 正常 | T-01 / T-04 / T-08 |
| P-09 | hostmap 映射的真实网络生效性未验证 | 映射 IP 失效时两站不可用 | 本地桌面启用映射访问两站；失败则 `hostmap.enabled=false` 重启回退 | T-05 |
| P-10 | 查看器的 sample 首屏时间、滚轮锚点缩放/拖动/双击复位手感、快捷键与 Esc 关闭未在窗口内验证 | 交互与 1s 首屏目标可能不达标 | 本地桌面 `pnpm dev` 打开查看器目视与计时 | T-17 |
| P-11 | 隐藏已看的自动补页、5 页上限与计数文案未在真实数据下验证 | 补页次数、视口填满与"已跳过 N 张"可能不符预期 | 本地桌面 `pnpm dev` 用已看较多的查询开启隐藏已看，观察自动补页不超过 5 页、顶部"已过滤 X 张已看"与"已跳过 N 张已看过的图片"，关闭后列表即时恢复 | T-20 |
| P-12 | 设置页清除记录的实际交互未在窗口内验证 | 二次确认文案、清除后搜索页亮度恢复与收藏页即时清空可能不符预期 | 本地桌面 `pnpm dev`：搜索并点开几张图 → 设置页清除当前站点 → 返回搜索观察全部恢复亮度、收藏页清空；再执行清除全部站点，确认另一站记录也清空 | T-22 |
| P-13 | T-23 下载队列的真实图床落盘与界面反馈未在窗口内验证 | 进度文案、下载目录 `userData/downloads/yande`、并发上限与暂停/恢复/取消的实机手感可能不符预期；真实网络失败分类（403/CF）尚未接入 | 本地桌面 `pnpm dev`：查看器按 `D` 或点"下载" → 观察 `正在下载 x%` → 打开下载目录确认文件与 `.part` 清理；暂停后确认 `.part` 保留、恢复后完成；取消后确认任务与文件删除；改 `config.json#downloads.concurrency` 为 4 重启，批量入队观察并发不超过 4 | T-23 |
| P-14 | T-24 真实图床的 `Range` 支持与续传进度未实测 | 若 `files.yande.re` 返回 200，每次恢复都会清空重下；206 的 `content-length` 与 `content-range` 是否一致未验证 | 本地桌面 `pnpm dev`：下载约 50% 暂停 → 关闭应用 → 重启后观察进度从已有比例继续、`.part` 不被清零且最终文件大小正确；若站点返回 200，确认 `.part` 被清空并从 0 重新开始 | T-24 |
| P-15 | T-26 下载页与查看器进度条的窗口内表现未实测 | 进度事件刷新频率、长列表滚动、按钮禁用与失败提示的实际观感可能不符预期；取消/重试的实机反馈需逐项确认 | 本地桌面 `pnpm dev`：查看器点"下载"后信息栏立即出现进度条与百分比；切到"下载"页确认同一任务同步刷新；分别点暂停/恢复/取消/重试，确认状态与文件变化；断开网络触发失败后确认红色原因与"重试"可用 | T-26 |
| P-16 | T-27 批量入口的多选/连选、确认弹窗与入队汇总未在窗口内验证（DR-039 / DR-045 / DR-046 / DR-047 / DR-048 后改为右键开启、悬浮操作、无查询级入口、多选时点击卡片即选中、多选态只显示已选勾选） | 未收藏卡片静止时不应出现 ☆、右上角角标与勾选框；已收藏 ★ 须常显；已看仅变暗且无 ✓；右键菜单位置与关闭、悬浮条不遮挡图片、Shift 连选、>50 张弹窗、滚动回收选中态与"已加入/已跳过/失败"文案需人工确认；多选开启后点击卡片不得再打开查看器；多选期间卡片不渲染收藏按钮，未选中项悬停不得出现 ☆/角标/勾选框，仅已选中项常显勾选框 | 本地桌面 `pnpm dev`：滚动画廊确认未收藏卡片静止无 ☆、悬停才出现；已收藏卡片 ★ 常显且悬停可取消；已看卡片仅变暗、右上角无 ✓；确认结果页没有常驻批量条与"下载全部结果"按钮；右键卡片确认弹出"多选"菜单，点击空白/Esc 可关；进入多选后确认任意卡片（含已收藏）左上角都没有收藏按钮，右上角无状态角标，鼠标悬停也不出现；点击卡片缩略图与信息条确认变为选中、出现勾选框且**不打开查看器**，再点一次取消选中且勾选框消失；移开鼠标确认该卡片不再残留任何图标；按住 Shift 点击另一张确认连选且不打开查看器；退出多选后确认 ☆/★ 与 hover 揭示恢复、点击卡片恢复打开查看器；勾选 3 张点"下载选中"直接入队；按住 Shift 连选一段并在滚动回收后核对仍选中；点"退出多选"确认勾选框与悬浮条一并消失；勾选 >50 张确认弹窗数量/预估体积；到下载页核对任务数；重复勾选已下载图片确认计入"已跳过" | T-27 |
| P-17 | T-30 设置页四组保存、代理切换、映射重启生效与下载目录落盘未在窗口内验证 | 布局与反馈文案可能不符预期；代理/映射组合与真实目录写入需本机确认；目录可写性未在保存时预检 | 本地桌面 `pnpm dev`：逐组修改并保存，核对 `config.json`；切换直连/HTTP/SOCKS5/不可达代理观察状态与回退横幅；修改映射后重启验证解析；把下载目录改为 `D:\Bluu` 后入队确认新任务落盘；并发填 7 与目录填相对路径确认被拒绝并显示原因；开启 R18 确认出现二次确认 | T-30 |
| P-24 | T-31 的错误/空态文案与重试按钮观感需人工确认 | 错误卡片新增按错误码的引导行，下载页与设置页首次读取失败改为卡片 + 重试；真实断网/429/CF 失败下的文案、按钮禁用态与布局未在窗口内目视 | 本地桌面 `pnpm dev`：断开网络后分别搜索、打开榜单、进入收藏/下载/设置，确认错误卡片显示原因 + 引导 + 错误码 + 重试，`detail` 折叠可展开；恢复网络后点重试确认恢复；确认下载页无任务时只在无错误时显示"暂无下载任务"，设置页失败时不显示空表单；用 mock 429/CF 场景确认引导语分别提示"稍后重试"与"重启应用或检查网络" | T-31 / DR-052 |
| P-25 | T-36 搜索历史下拉的窗口内观感与交互需人工确认 | 历史下拉与标签联想共用输入框下方浮层；聚焦空输入时展开、点击历史项复用、单项 × 删除、顶部"清空"、Esc/失焦收起与长查询串省略号表现需目视；记录顺序是否与最近使用一致需实机确认 | 本地桌面 `pnpm dev`：连续搜索 3 个不同查询后清空输入并聚焦，确认下拉按最近使用排序且最多 50 条；点击一项确认立即重新搜索且输入框显示该查询；点单项 × 确认只删一条；点"清空"确认全部消失；按 Esc 或点空白确认下拉收起；搜索一个带连续空格的查询，确认历史里只显示折叠后的形式 | T-36 / DR-055 |
| P-28 | DR-059 入队前目录选择框需窗口内目视 | 自定义目录不存在/指向文件时点下载应弹系统目录框；选中后面板刷新设置并正常入队，取消显示"未选择下载目录，下载未开始"且不产生任务；默认目录缺失时自动创建且不弹框 | 本地桌面 `pnpm dev`：在设置页把下载目录改为不存在的盘符，搜索后单张下载与批量下载各触发一次；选中 `D:\` 后确认任务出现在下载页；再改回无效路径并点取消确认未入队；清空下载目录（用默认）确认自动创建 | DR-059 |
| P-30 | DR-061/062 目录选择与迁移需窗口内确认 | ① 设置页点「选择文件夹…」：输入框有可用目录时对话框从该目录打开；取消后草稿不变；选中后保存，配置与下载队列生效；② 把目录改成不存在的盘符后点下载：弹框选中新目录，完成后打开设置页确认输入框已显示新目录；③ 切换目录后重新下载一张已下载过的图片：文件出现在新目录，旧目录文件仍在，下载页任务目标为新目录 | 本地桌面 `pnpm dev`：按上述三步操作，各做一次单张与一次批量；批量中已下载项不再被"已跳过"挡住；切换目录后 `downloads:list` 的任务 `destPath` 全部位于新目录 | DR-061 / DR-062 |
| P-32 | DR-065 隐藏开关控件的文档滚动溢出需窗口内确认 | 关闭 R18 后整页不位移、顶部五页导航与页面下半部分正常；设置页长内容只在页面内部滚动；用 Tab 聚焦 R18 开关同样不触发整页滚动；其它页面（搜索/榜单/收藏/下载）无回归 | 本地桌面 `pnpm dev`：进入设置页滚到内容分组，关闭 R18 观察整页不动；缩小窗口使设置页内容超过一屏后再用 Tab 聚焦开关；切回搜索页确认布局正常 | DR-065 |
| P-31 | DR-063 目录失效自愈需窗口内确认 | ① 在资源管理器删掉下载目录后点下载：Windows 重建同名目录也不可写时应弹目录框；取消则不产生任务，选中后文件落在新目录；② 下载中删掉目录：弹框选中后任务迁到新目录并完成，旧 `.part` 被清理；③ 取消选择后任务失败原因为"下载目录不可用，请重新选择目录"，不再是"下载失败，请重试"；④ 网络断开的失败仍显示原网络文案且不弹目录框 | 本地桌面 `pnpm dev`：按上述四步操作，单张与批量各一次；比对 `%APPDATA%\bluu\bluu.db` 中任务 `dest_path` 与磁盘文件 | DR-063 |
| P-29 | DR-060 关窗即退出需窗口内确认 | 访问过 konachan（触发隐藏 CF 窗口）后关闭主窗口，应用应完全退出、`pnpm dev` 返回命令行；未访问 konachan 时同样退出；下载进行中关窗直接结束进程；macOS 关窗后常驻、点 Dock 重新开窗 | 本地桌面 `pnpm dev`：① 切到 konachan 搜索一次 → 关闭窗口 → 确认终端回到提示符、任务管理器无残留 electron 进程；② 重启后只在 yande 搜索 → 关闭窗口 → 同样退出；③ 开始一个下载后立即关窗，确认进程退出且 `downloads` 中保留 `.part`；④ macOS 上关窗确认进程常驻 | DR-060 |
| P-27 | T-28 konachan 接入与两站站点切换需真实网络人工确认 | `post.json` 字段结构与预期是否一致（P-02）、`files.konachan.com` 原图/预览是否需 cookie 或 CF（P-04）、`konachan.com`/`assets.konachan.com` 图片 host 映射是否命中、榜单三个端点与搜索分页是否可用；切站后的重搜/重载、榜单标签跳搜索是否落在来源站点需窗口内目视 | 本地桌面 `pnpm dev`：搜索页切到 konachan.com 搜索任意标签，确认首屏、翻页、查看器、收藏、单张与批量下载可用；榜单页切到 konachan 依次打开热门/日/周/月，确认首屏与日期切换；在 konachan 查看器点标签确认跳到搜索页且站点仍为 konachan；回到 yande 确认原链路无回归 | T-28 / DR-057 |
| P-26 | T-37 标签黑名单的窗口内编辑与过滤提示需人工确认 | 设置页新增多行输入与保存按钮；搜索/榜单提示文案、计数准确性、与用户显式 `-tag` 去重后的查询串需目视；konachan 真实生效需 T-28 后复验 | 本地桌面 `pnpm dev`：设置页录入 `lowres`、`bad_id` 并保存，打开 `config.json` 确认小写数组；搜索 `hatsune` 确认结果已排除命中项且提示"已排除 N 个标签"；再搜 `hatsune -LowRes` 确认不重复追加；榜单任选周期确认命中项不出现且提示计数；输入空行/重复项确认保存后归一化；输入含空格或冒号的非法项确认被拒绝并提示 | T-37 / DR-056 |
| P-23 | DR-051 的原图 / JPG 二级菜单需实机确认 | 独立 JPEG 版本只存在于 PNG 原图帖子，真实站点的 `jpeg_file_size`、地址白名单与下载扩展名需确认；菜单展开位置、体积展示、点击空白 / Esc 收起与两种格式共存需窗口内验证 | 本地桌面 `pnpm dev`：打开一张 PNG 原图帖子，确认“下载”按钮带 `▾`，点击展开“原图 / 较小 JPG”并显示两种体积；分别下载两种格式，确认目录内同时存在 `.png` 与 `.jpg` 且大小不同；点空白处或 Esc 确认只收起菜单、不关闭查看器；对 JPG 原图帖子确认按钮直接下载；批量下载确认沿用设置页“批量默认格式” | T-23 / T-26 / DR-051 |
| P-22 | DR-050 的已下载态与重新下载需实机确认 | 查看器打开已下载图片时的任务查询、按钮切换、重新下载覆盖原文件与 D 键行为需在真实窗口下验证 | 本地桌面 `pnpm dev`：下载一张图片后在查看器重新打开，确认显示“打开所在文件夹 + 重新下载”；点前者确认资源管理器选中文件；点后者确认进度重新走完且最终文件被替换；按 D 在已下载图片上确认触发重下而非提示已跳过 | T-23 / T-26 / DR-050 |
| P-21 | DR-044 的删除与清空需实机确认 | 三选项弹窗（删文件/仅删记录/取消）、删除运行中任务的稳定性、清空后文件保留与 `.part` 清理需在真实窗口与文件系统下验证 | 本地桌面 `pnpm dev`：对一个已完成任务点“删除”，确认弹窗出现且两种选择分别删文件 / 保留文件；对下载中任务点“删除”，确认任务停止且记录移除；点“清空任务列表”，确认列表清空、已下载文件仍在、`.part` 消失 | T-26 / DR-044 |
| P-20 | DR-043 的扁平目录与“打开所在文件夹”需实机确认 | 旧 `config.json` 的模板迁移在读取时完成，设置页保存前展示值需人工确认；Windows 资源管理器选中行为与未完成任务选中 `.part` 的观感需窗口内验证 | 本地桌面 `pnpm dev`：下载一张图片，确认落在 `downloads/yande/<md5>.<ext>`；下载页点击“打开所在文件夹”，确认资源管理器打开并选中该文件；对下载中的任务点击，确认选中 `.part`；把模板手动改回旧默认值再启动，确认设置页显示新默认值 | T-25 / T-26 / DR-043 |
| P-19 | DR-042 的重复任务清理与取消安全需在真实数据下确认 | 历史重复行会在下次启动时折叠，但磁盘上可能仍残留 `(1)(2)` 等重复最终文件（按设计不自动删除）；同一图片下载中重复点按的幂等性需实机确认 | 本地桌面 `pnpm dev`：对同一图片连按 `D` 4 次，确认下载页只出现 1 条任务；入队后取消，确认其它已完成的同名副本文件仍在；用含重复行的旧库启动，确认任务列表折叠为 1 条且只跑一个任务 | T-23 / T-26 / DR-042 |
| P-18 | T-29 榜单页的真实接口行为与窗口内表现未验证 | 期榜端点（`popular_by_day/week/month`）是否同样需要 CF cookie、是否支持 `limit/page` 与返回量未知；热门 `period=1d` 的实际周期仍未核对（P-03）；四入口切换、日期选择器的窗口观感需人工确认 | 本地桌面 `pnpm dev`：逐个打开热门/日/周/月，确认首屏有图且切换日期结果随之变化；滚动期榜确认翻页无重复且到底停止；断网/限流确认错误文案与重试；确认查看器、收藏、下载与"标签点击跳搜索页"可用 | T-29 |
| P-35 | T-46 konachan 首访预热的真实收益与退出行为需人工确认 | 预热依赖真实 CF 挑战与网络：冷启动后立即切 konachan，首次搜索/榜单应明显快于 10 秒；若仍在验证，首屏提示应可见；访问过 konachan 后关闭主窗口，进程必须退出（预热创建的隐藏窗口不得阻止退出，DR-060 不回归）；`cf_clearance` 有效期内再次冷启动应直接复用、不重复挑战 | 本地桌面：① 清除 `%APPDATA%` 下应用会话数据后 `pnpm dev`，启动后立即切 konachan 搜索；② 记录首访耗时并与改造前对比；③ 观察控制台/界面无预热失败噪音；④ 切回 yande 无影响；⑤ 关闭窗口确认进程退出；⑥ 重启后有效期内再访问确认不重复挑战（TC-47） | T-46 / DR-068 |
| P-34 | T-34 诊断页的真实探测结果与窗口观感需人工确认 | 六项探测依赖真实网络与 hostmap 生效状态：DNS/TCP/TLS 实际结果、代理回退原因、konachan 的 `cf_clearance` 状态与磁盘可写判定需在桌面环境核对；诊断页的状态色、耗时、建议文案、站点切换与复制报告内容需目视；DNS 直连探测使用系统 DNS，若系统解析被污染但 hostmap 命中，报告应显示"应用内映射"而非真实 DNS 结果 | 本地桌面 `pnpm dev`：① yande 与 konachan 各运行一次，确认六项齐全、状态与 03 §9 探测策略一致；② 关闭 hostmap 重启后再运行，确认 DNS 项改为系统解析；③ 配置不可达代理与不可写目录，确认警告/失败与建议可见；④ konachan 首次访问前运行确认 CF 为警告，成功访问后运行确认变为通过；⑤ 点「复制报告」粘贴到文本编辑器确认站点/时间/汇总/逐项内容完整；⑥ 观察诊断耗时不超过约 8s（TLS 超时上限） | T-34 / DR-067 |
| P-36 | T-47 / T-55 关注动态的窗口内交互需人工确认 | 关注/未读/刷新依赖真实站点与限流：首次关注应拉最近 20 条且全部已读；之后刷新只把新 id 标未读；时间轴按本地日期分组、跳过空日期、当日超出列数时末位「查看全部」就地展开；标签页每个关注只占一行、窗口变宽列数增加、末位「查看更多」展开与「收起」；未读红点与计数、按条/分组清除、手动添加、启动自动刷新、取消关注需目视；konachan 关注首次拉取走 CF 通道 | 本地桌面 `pnpm dev`：① 搜索页打开作品 → 标签点「＋关注」；② 收藏页「关注动态」→「时间轴」，确认首次条目无红点且按日期倒序、无空日期；③ 缩窄/拉宽窗口确认每日与每标签一行内的卡片数量随宽度变化；④ 点某日「查看全部」确认就地展开该日全部作品，再切换另一日确认同时只展开一组；⑤ 切到「标签」页签确认每个关注一行，点「查看更多」展开、「收起」还原；⑥ 点刷新，确认新作品红点与计数；⑦ 打开一条未读确认只清该条，点标签行「全部已读」清整组；⑧ 重启 app 确认关注保留且启动后自动刷新；⑨ 取消关注确认该行与作品消失；⑩ konachan 首次关注失败时保留订阅并提示（TC-48 / TC-49） | T-47、T-55 / DR-069、DR-072 |
| P-33 | DR-066 自动更新的设置页入口与真实升级需人工确认 | 设置页「关于与更新」版本号、检查中/已是最新/发现新版本/下载百分比/已下载/失败各状态的文案与按钮禁用需目视；`pnpm dev` 与便携版应显示"不支持"原因；安装版需真实 Release 才能验证下载与重启生效，未签名安装包可能触发 SmartScreen。**进度（会话 69）**：`v0.1.1` 已发布、`latest.yml` 可公开下载；含更新代码的 `0.1.0` 测试版已安装并启动，剩检查→下载→重启安装的点击验证 | ① 安装版点「检查更新」应显示"发现新版本 v0.1.1"；② 点「下载更新」，进度实时更新，完成后出现「重启并安装」，点击后应用退出并升级到 0.1.1；③ 升级完成后再点检查应显示"已是最新版本"；④ 断网点检查只显示"检查更新失败，请稍后重试"；⑤ `pnpm dev` 与 portable 版确认显示不支持的说明且按钮禁用 | T-35 / DR-066 |
| P-37 | wallhaven 的真实 API key 强制性与下载行为需人工确认 | 未确认 `/api/v1/search` 是否强制 `X-API-Key`、无 key 的返回码、purity 与 R18 开关的映射是否符合预期；`w.wallhaven.cc` 图片是否存在防盗链、下载是否稳定 | 本地桌面 `pnpm dev`：① 不配置 key 搜索，确认提示"请先在设置页填写 wallhaven API key"；② 配置 key 后搜 `city night` 并勾选 ≥1920x1080，确认结果与分辨率筛选生效；③ 关闭 R18 确认无 nsfw 结果，开启后确认提示；④ 下载一张确认落盘与文件命名；⑤ 连续翻 3 页确认不触发 429 | T-50 |
| P-38 | ~~pexels 的密钥、限额与署名展示需人工确认~~ 已关闭（DR-084：pexels 移除） | 401 无 key 的提示、`/v1/search` 与 `/v1/curated` 的返回字段（`src.original` 是否可直接下载）、每小时限额触发后的错误分类、摄影师署名与链接的展示位置均未在真实窗口验证。**进度（会话 80）**：适配器与精选分页已完成（DR-075），署名写入 `Post.source`（`姓名（主页URL）`），搜索入口与信息栏样式归 T-53，尚需真实 key | 本地桌面 `pnpm dev`：① 不配 key 确认站点不可选/提示；② 配 key 后空查询看精选、搜 `mountain` 看结果；③ 翻到第 3 页确认无重复；④ 下载一张确认原图可落盘；⑤ 卡片与信息栏确认"摄影：xxx"及链接可点；⑥ 快速多次搜索观察限流提示 | T-51 |
| P-40 | T-56「跟随系统」代理需窗口内验证 | 设置页切到「跟随系统」后地址/端口禁用，Clash Verge 开系统代理 + 规则/全局模式时站点与图片正常加载、状态区 `effective` 显示实际模式；关闭系统代理后应用按直连访问且**不出现回退横幅**；代理软件异常退出后请求失败并给普通网络错误，不自动切直连；`system` 下清空 IP 映射后规则分流正常 | 本地桌面 `pnpm dev`：① 设置页切「跟随系统」保存，状态区确认生效模式；② Clash 规则模式访问 yande/konachan/wallhaven，确认图片与下载可用；③ 关闭 Clash 系统代理（保留 TUN 关闭）后重启，确认直连可用且无回退提示；④ 强杀 Clash 后搜索，确认错误提示且 `effective` 不变成「直连」；⑤ 分别验证 HTTP/SOCKS5 与直连模式无回归 | T-56 / DR-078 |
| P-41 | T-57 慢请求期间切站需窗口内验证 | 未启用系统代理时 wallhaven 直连请求悬挂，站点 tab 仍可点击；切到 yande / konachan 后立即发起新搜索，旧响应返回时不覆盖新结果、loading 正常结束；未配置密钥的站点仍置灰 | 本地桌面 `pnpm dev`：① 代理保持直连，切到 wallhaven 搜一个关键词，确认请求悬挂期间 tab 未置灰；② 立即点 yande / konachan，确认马上发起新搜索并展示结果；③ 等 wallhaven 旧请求超时/返回，确认列表未被覆盖、无重复 loading；④ 未配置密钥的站点确认仍不可点；⑤ 正常网络下连续快速切站 5 次，确认最终展示最后一次站点结果 | T-57 / DR-079 |
| P-42 | DR-080 的窗口默认/最小尺寸需窗口内验证 | 小屏与高 DPI 下默认尺寸按 workArea 90% 收敛，不再超出屏幕；拖拽缩小到 800×560 时五项导航自动换行、不产生横向滚动，瀑布流仍保持 3 列，设置页与下载页内容可滚动；大屏（workArea ≥ 1200×800）仍按 1080×720 启动，不被放大 | 本地桌面 `pnpm dev`：① 1366×768 或 1920×1080@150% 下启动，确认窗口完整可见且底部状态区不被任务栏遮挡；② 把窗口拖到 800×560，逐页检查导航换行、搜索网格、查看器、收藏、下载、设置（含诊断分组）无横向滚动条；③ 大屏启动确认尺寸为 1080×720；④ 双屏时确认窗口出现在主屏且尺寸正常 | DR-080 |
| P-45 | T-60 诊断并入设置需窗口内验证 | 顶部无「诊断」页签（共五项）；设置页最下方出现「诊断」分组，站点切换、开始诊断、六项结果、耗时、建议与复制报告可用；诊断运行不弹 Cloudflare 验证、不改配置；已滚到底后可再次运行 | 本地桌面 `pnpm dev`：① 确认顶部导航无「诊断」；② 打开设置滚到底，点「开始诊断」，确认六项结果与统计出现；③ 切到 konachan 再诊断，确认站点与结果对应；④ 复制报告并在剪贴板确认内容；⑤ 800×560 窗口下分组布局不溢出 | T-60 / DR-089 |
| P-46 | T-61 首页翻页到底与加载条需窗口内验证 | 日/周/月榜或关键词搜索滚到底：底部「正在加载更多」不再反复闪烁、列表与页面不上下抖动，末行卡片不被加载条覆盖；追页失败时保留当前列表与底部错误条，继续滚动不再自动请求，点「重试」才重新请求且成功后恢复自动追页；站点深翻返回重复页时停止追页、不无限加载；yande / konachan 热门首页仍为单页到底 | 本地桌面 `pnpm dev`：① 切到某天的日榜/周榜，连续滚到底多次，确认加载条不抽搐、页面不抖动；② 断网或代理异常后滚到底触发失败，确认错误条出现且继续滚动不再请求，恢复网络后点「重试」可继续加载；③ 在日榜持续下滚确认不会出现重复图片或无限「正在加载更多」；④ 首页热门滚到底确认不再请求后续页 | T-61 / DR-090 |
| P-48 | T-63 期榜返回量与翻页需窗口内验证 | 日/周/月榜改用 `date:` 单日/区间 + `order:score` 后，结果应明显多于原固定 40 条：日榜为所选日期全部作品（不足 100 条时第 2 页为空），周榜为周一至周日、月榜为当月 1 日至月末且都可继续滚动加载；切换期/榜类后列表与计数行同步；到底时按 T-61 规则停止；R18 关闭时 explicit 仍被本地过滤 | 本地桌面 `pnpm dev`：① 切日榜选一个作品较多的日期，确认条数超过 40 且可继续下滚；② 切周榜/月榜确认可持续翻页并最终停止、无重复图片；③ 与站点网页同一期的结果数量对比；④ 检查跨月边界（月末为 28/29/30/31 天）与跨年周（如 2025 年第 52 周 / 2026 年第 1 周）结果是否落在正确区间；⑤ 关闭/开启 R18 确认 explicit 过滤仍生效 | T-63 / DR-092 |
| P-51 | T-65 查看器缩略图占位需窗口内验证 | 打开查看器瞬间先显示结果页同一张缩略图（不是空白、不是骨架），sample 下载完成后无闪烁替换为更清晰版本；加载中居中进度条可见；sample 失败时缩略图仍在、错误提示与重试可用；放大 / 拖动 / 切图行为不变 | 本地桌面 `pnpm dev`：① 打开一张结果图，确认首帧立即有图且与结果页缩略图一致；② 观察替换为 sample 时无白屏或双图叠加；③ 断网后打开确认缩略图仍显示、失败提示可重试；④ 放大到 400% 确认清晰度按 sample 呈现、拖动边界正常 | T-65 / DR-105 |
| P-50 | T-64 查看器只加载预览图需窗口内验证 | 打开、放大、拖动、切图任何操作都只加载 sample：不出现原图下载、右上角原图进度与原图失败提示；原图仅通过下载获取，下载完成的文件为原图；sample 失败时只在画布中心提示并可重试；缩放范围与拖动边界不受影响 | 本地桌面 `pnpm dev`：① 在 yande 打开一张图，确认只加载 sample、右上角无原图进度；② 滚轮放大到 400% 并拖动，确认不触发原图下载、画面仍基于 sample 放大；③ 连续切图确认不会加载任何原图；④ 点击下载，确认下载队列取 `fileUrl` 并落盘原图；⑤ 断网打开图片确认只在画布中心提示 sample 失败并可重试 | T-64 / DR-104 |
| P-47 | ~~T-62 榜单期选择与默认期需窗口内验证~~ 已被 P-52 取代（DR-096：周榜改日期范围、默认期改当期，不再有周数下拉与上一个完整周期） | 日榜显示日期选择器；周榜显示「年 + 第几周」两个下拉；月榜显示「年 + 月」两个下拉；当年只到当前周/当前月、过去年份可选全年，未来期不可选；切到日/周/月默认昨天 / 上周 / 上月；切换期后按当前站点重载，计数行显示当前期（如 `周榜 · 2026 年第 45 周`）；日/周/月榜的结果数量明显多于原「今天/本周/本月」口径 | 本地桌面 `pnpm dev`：① 切日榜确认默认昨天、可选今天与更早日期；② 切周榜确认默认为上周、可选年份与周数、当前年只能选到本周；③ 切月榜确认默认为上月、当前年只能选到本月；④ 分别切回日/周/月确认列表与计数行期标签同步变化；⑤ 对比站点网页同一期的结果数量，确认接近上限（约 100/页、可继续滚动） | T-62 / DR-091 |
| P-44 | ~~T-59 首页合并榜单需窗口内验证~~ 已被 P-52 取代（DR-096：榜单控件常显，提交关键词后不再隐藏） | 导航只有「首页 / 每日壁纸 / 收藏 / 下载 / 设置」五项（诊断已并入设置，T-60）；首页默认热门并可直接浏览；切到日/周/月出现对应期选择（日：日期；周：年 + 周数；月：年 + 月份）且不可选未来期，切换后按当前站点加载；提交关键词后榜单控件消失、结果区为搜索；清空回车回到榜单；切到 wallhaven 榜单控件隐藏、显示 24h toplist；查看器内点标签仍能搜索 | 本地桌面 `pnpm dev`：① 确认顶部无「榜单」页签且首页即内容；② 依次点热门/日/周/月并改日期，确认列表与计数随之变化；③ 搜 `hatsune` 后确认榜单控件隐藏，清空回车后恢复；④ 切 wallhaven 确认无榜单控件且为 toplist；⑤ 在日榜查看器中点标签，确认回到关键词搜索且站点不变；⑥ 800×560 窗口下工具条换行不溢出 | T-59 / DR-088 |
| P-43 | T-58 首页与切站切换视图需窗口内验证 | 启动即显示 yande 24 小时热门而非空态；切到 konachan / wallhaven 分别加载 24 小时热门（konachan 不得出现「没有匹配的图片」），wallhaven 未配 key 时 tab 仍置灰；提交关键词后切站，上一站点列表立即消失、显示新站点首页，搜索框文本保留但不自动按旧关键词搜索；回车提交后才在新站点按关键词搜索 | 本地桌面 `pnpm dev`：① 冷启动确认结果区已有 24 小时热门作品；② 清空搜索框后依次切 konachan / wallhaven，确认首屏为各站 24 小时热门、konachan 非空；③ 搜 `hatsune` 后切到另一站点，确认旧列表立即清空、页面变成新站点首页且未自动搜关键词；④ 在慢请求期间切站，确认旧响应返回时不会把旧站点内容刷回列表；⑤ 保留搜索框文本直接回车，确认在新站点按该关键词搜索；⑥ yande / konachan 首页滚到底确认不会继续请求第 2 页（wallhaven 仍可翻页） | T-58 / DR-085 / DR-087 |
| P-39 | Bing 每日壁纸接口与地区参数需人工确认 | `mkt=zh-CN` 的标题/版权文案、`urlbase` 拼接的 1920x1080 与 UHD 变体可用性、8 天历史顺序、Bing 图片是否存在防盗链均需真实网络验证。**进度（会话 81）**：适配器与 `daily:list`、每日壁纸页已完成（DR-076），待真实网络验证 | 本地桌面 `pnpm dev`：① 打开「每日壁纸」确认 8 张卡片与日期倒序；② 核对图片与版权文案；③ 下载一张确认 1920x1080 落盘；④ 断网后确认错误卡片可重试；⑤ 1024 宽窗口确认导航与网格不溢出 | T-52 |
| P-49 | T-38 ~ T-44 新设计外壳与网格需窗口内验收 | 亮色两套底色切换与持久化、3 个光斑动画与静止偏好、侧栏无卡片且 < 1100px 自动收起、白卡联动；工具栏四种榜单不重排、热门时间控件禁用但占位、800 宽不隐藏控件且无横向滚动；瀑布流跨度 1/2/3、等比不裁切、卡内无留白、间距一致、列底参差、大卡提升上限、追加不重排、1000 项滚动无白屏；hover 浮层宽 × 高与画师、不显示站点；详情 1s 自动隐藏、边缘唤出、切图不重新计时；五页白卡与空/错态风格统一 | 本地桌面 `pnpm dev`：① 首页切换两套底色并重启确认保留；② 拖宽/缩窄窗口跨 1100px 观察侧栏收起与白卡联动；③ 依次切热门/日/周/月并改时间，确认工具栏不位移、热门不可点；④ 滚动结果区检查卡片宽度为列宽整数倍、无裁切与卡内空白，滚动到追加批次确认旧卡不跳；⑤ 悬停卡片看浮层内容与位置；⑥ 点开详情等待 1s 确认控件一起淡出，移动鼠标到四边/四角确认一起出现，按 ←/→ 确认显隐保持；⑦ 逐页检查每日壁纸/收藏/下载/设置的白卡与空态；⑧ 800×560 下重复 ③④ | T-38 ~ T-44 / DR-093 ~ DR-100 |
| P-52 | T-40 首页工具栏需窗口内验收 | 工具栏四项顺序固定、始终单行、任何状态不重排；时间控件常显，热门禁用并显示当天且尺寸不变；日=日期（默认当天）、周=两个日期范围（默认本周一至周日，开始不得晚于结束）、月=年+月（不可选未来）；切站后榜单回到热门、时间回到当天并回新站点首页；提交关键词后工具栏不消失，点榜单/时间回到榜单视图且搜索框文本保留；排序 / 评级 / R18 / 分辨率入口不出现；隐藏已看在计数行右侧；wallhaven 四项常显但日/周/月禁用；800 宽压缩不隐藏、无横向滚动 | 本地桌面 `pnpm dev`：① 启动确认热门选中、时间显示当天且不可点；② 依次切日/周/月，确认控件形态切换但工具栏整体不位移；③ 周榜把开始改到结束之后，确认自动纠正且请求区间正确；④ 月榜选年份后月份上限随当年收缩；⑤ 提交 `hatsune` 后切榜单，确认回到榜单视图且搜索框仍有文本，回车可再搜；⑥ 切 konachan → wallhaven，确认榜单重置为热门、wallhaven 日/周/月置灰；⑦ 800×560 下确认四项都在、无横向滚动条；⑧ 确认页面上无排序/评级/R18/分辨率控件，隐藏已看在计数行右端 | T-40 / DR-096 / DR-106 |
| P-54 | T-42 卡片交互与 hover 浮层需窗口内验收 | 卡片应为纯图片（无底部信息条、无 rating 色点与评分、无卡内留白）；悬停 / 键盘聚焦时底部渐变浮层显示「宽 × 高」，有画师标签时右侧显示首个画师名，不显示站点名；浮层不改变卡片尺寸与网格布局、不拦截点击；左上已收藏 ★ 常显、未收藏 ☆ 仅悬停出现，右上状态角标与多选勾选框仅悬停 / focus 显示；已看仅变暗且悬停恢复；收藏页共用 `PostCard` 后纯图片卡不破版；结果计数行为 12px 小字 | 本地桌面 `pnpm dev`：① 首页悬停任意卡片，确认浮层出现且内容为尺寸（有画师时追加画师），移开后消失且卡片位置不动；② 用 Tab 聚焦卡片确认浮层同样出现；③ 确认卡片静止时无评分 / rating 色点 / 信息条，已收藏 ★ 常显、未收藏只剩图；④ 打开一张已看图片后返回，确认已看卡变暗、悬停恢复；⑤ 右键进入多选，确认点击卡片只切换选中、勾选框出现且浮层仍不遮挡勾选；⑥ 进入收藏页确认卡片为纯图片、无 40px 信息条且布局正常；⑦ 确认结果计数行为 12px，滚动触底时加载槽不抖动 | T-42 / DR-098 / DR-108 |
| P-55 | T-43 覆盖式详情的保留功能 | 核对详情覆盖范围、图片适配、原图仅下载、缩放拖动、标签关注与下载格式 | 首页、收藏、每日壁纸、关注动态分别打开详情并退出，确认滚动位置保持，预览与原图请求符合 DR-104 / DR-105；新版操作与动效见 P-58 | T-43 / DR-099 / DR-104 / DR-105 / DR-134 |
| P-57 | Acrylic 桌面材质和窗口切换验收 | 核对桌面模糊、渐变与光斑，以及最大化过程中和切回前台时的毛玻璃 | 重启 LePic 后立即最大化，确认窗口放大期间背景无深灰闪帧，再还原并重做。最大化另一个程序使其遮挡 LePic，切回并重复两次，确认背景恢复毛玻璃。独立 Electron 对照测试已通过，完整应用桌面观感待确认 | T-67 / T-68 / DR-124 / DR-136 / DR-137 |
| P-58 | T-69 图库材质、卡片和详情转场的实机验收 | 比较明暗壁纸与图片上的按钮对比，核对高 DPI 和 800×560 窗口；连续浏览时确认扫光、墨水开合及返回落点 | 本地桌面 pnpm dev：悬停明暗卡片，核对单次扫光与上浮；从首页、收藏、每日壁纸、关注动态打开并切图，分别用返回按钮与 Esc 关闭；检查返回焦点及滚动位置；在晴空玻璃主题下拖动 IP 映射 / R18 滑块确认跟手与归位；从卡片、详情顶部工具栏和信息面板收藏，确认只有玫瑰红五角星，成功时仅星形轻弹，取消与失败无额外装饰；开启减少动态效果复验；检查下载与已下载文件夹 | T-69 / DR-134 / DR-135 / DR-142 / DR-143 |
| P-56 | T-66 每日壁纸铺满布局需窗口内验收 | 8 张卡片应固定 4×2 铺满白卡内容区，宽高随窗口等分；图片按格裁切填充、下方无空白、无纵向滚动条；1080×720 与 800×560（侧栏自动收起）下日期与版权单行显示、不溢出；打开详情、切图与下载无回归 | 本地桌面 `pnpm dev`：① 打开每日壁纸确认 8 张卡片占满内容区、下方无空白；② 拉伸 / 缩小窗口确认卡片随窗口等分缩放、不出现滚动条；③ 800×560 下确认日期与版权不溢出、按钮悬停与打开详情正常；④ 1080×720 下核对裁切比例可接受；⑤ 打开详情左右切图与下载一张确认无回归 | T-66 / DR-116 |

---

## 5. 会话记录

> 格式固定，追加在下方。示例：

```
### 2026-11-03 会话 1
- 任务: T-01
- 改动文件: package.json, electron.vite.config.ts, src/main/index.ts
- 决策: 采用 electron-vite 默认三端结构
- 验证: pnpm dev 启动成功；窗口正常渲染
- 遗留: 无
- 下一步: T-02
```

<!-- 新记录从这里往下追加 -->

### 2026-11-03 会话 2
- 任务: T-01
- 改动文件: package.json、pnpm-workspace.yaml、electron.vite.config.ts、tsconfig.json / tsconfig.node.json / tsconfig.web.json、eslint.config.mjs、vitest.config.ts、.gitignore、src/main/index.ts、src/preload/index.ts、src/renderer/{index.html, main.tsx, App.tsx, env.d.ts, styles/index.css}、src/shared/constants.ts、tests/unit/constants.test.ts
- 决策: 按 03/08 目录结构与 DR-001 固定 Electron 33.4.11 + React 18.3.1 + electron-vite 2.3.0；lint/typecheck/test 基础脚本先行落地（T-02 仍保留 Prettier、路径别名与完整 lint 规则）；pnpm 11 通过 `pnpm-workspace.yaml` 的 `onlyBuiltDependencies` 批准 electron/esbuild 构建脚本
- 验证: `pnpm lint` 通过（实际覆盖 10 个文件）；`pnpm typecheck` 通过；`pnpm test` 2/2 通过；`pnpm build` 主/预加载/渲染三端均构建成功
- 环境: 本机 Node v24.13.0、pnpm 11.7.0（高于 08 文档的 Node 20.x / pnpm 9.x，未影响校验）；Electron 二进制经 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/` 安装
- 遗留: `pnpm dev` 在当前执行环境启动即崩溃（0xC0000005，最小空应用同样复现），窗口渲染需在本地桌面人工验证；未通过前 T-01 保持 blocked
- 下一步: 人工验证通过后 T-01 转 done，再领 T-02

### 2026-11-03 会话 3
- 任务: T-01（收尾）
- 改动文件: src/preload/index.ts、src/renderer/env.d.ts、src/renderer/App.tsx
- 决策: `process.platform` 在 Windows 上恒为 `win32`，与位数无关；位数改用 `process.arch` 展示，避免误判为 32 位应用
- 验证: 用户本地桌面人工验证窗口渲染通过；`pnpm lint` / `pnpm typecheck` / `pnpm test` 全部通过
- 遗留: 无
- 下一步: T-02

### 2026-11-03 会话 4
- 任务: T-02（工程规范）
- 改动文件: package.json、pnpm-lock.yaml、eslint.config.mjs、.prettierrc.json（新增）、.prettierignore（新增）、tsconfig.json / tsconfig.node.json / tsconfig.web.json、electron.vite.config.ts、vitest.config.ts、src/renderer/App.tsx、src/renderer/main.tsx、src/main/index.ts、src/renderer/env.d.ts、tests/unit/constants.test.ts（Prettier 统一格式）；docs/08-Dev-Setup.md
- 决策: Prettier 采用 05 约定的 2 空格 / 单引号 / 分号 / 行宽 100，`trailingComma: none`（与既有代码一致）；ESLint 在 typescript-eslint recommended 基础上启用 `consistent-type-imports`、`no-explicit-any`、`simple-import-sort`、renderer 段 react-hooks 与 `no-console`，并以 `eslint-config-prettier/flat` 收尾避免规则冲突；别名定为 `@shared/*`、`@main/*`、`@renderer/*`，在 tsconfig、electron-vite、vitest 四处同步
- 依赖: 新增 devDependencies `prettier 3.9.10`、`eslint-config-prettier 10.1.8`、`@eslint/js 9.39.5`（须与 ESLint 9 主版本对齐）、`globals 17.14.0`、`eslint-plugin-react-hooks 7.1.1`、`eslint-plugin-simple-import-sort 14.0.0`
- 验证: `pnpm lint` 通过（6 处 import 排序已自动修复后复跑通过）；`pnpm typecheck` 通过（node + web 两套 tsconfig）；`pnpm test` 2/2 通过（测试改用 `@shared/constants`，同时验证别名在 Vitest 生效）；`pnpm format:check` 通过；`pnpm build` 三端构建成功（同时验证 Vite 别名）
- 备注: `eslint .` 会同时校验 `electron.vite.config.ts` / `vitest.config.ts`；构建期间 electron-vite 生成的临时 `electron.vite.config.*.mjs` 会在结束后自动清理，不纳入版本控制
- 遗留: 无
- 下一步: T-03（打包配置，可在本环境用 CLI 产出 exe）；T-08 仍需在用户本地桌面人工验证

### 2026-11-03 会话 5
- 任务: T-08（CF 通行证 spike，仅本地验证阶段）
- 改动文件: scripts/spike-cf.cjs（新增，临时验证脚本）、eslint.config.mjs（typescript-eslint 规则限定到 ts/tsx，并给 scripts 目录补 node globals）；docs/06-API-Contract.md、docs/07-Progress.md
- 决策: 见新增 DR-010（konachan API 走窗口上下文 fetch）与 DR-011（不覆盖默认 UA）；DR-005 对 konachan 失效
- 验证: 全新 `persist:` 分区、隐藏窗口、硬件加速开启：首次访问 11s 自动取得 `cf_clearance` 与 `session_konachan-com`；复用已有分区时 2–3s 命中；`ses.fetch` 连续 3 次仍 403 挑战页；窗口内 `fetch` 返回 200、3 条 post（firstId=410384）；`window.loadURL(API_URL)` 同样 200
- 环境: 本环境 Electron 33.4.11 可正常启动 GUI/隐藏窗口（P-08 未复现，与旧会话结论不同）；直连 konachan.com 可用，无需 host-resolver 映射
- 遗留: 生产 `cloudflare.ts` 状态机与窗口请求通道未实现；窗口内请求的串行化/超时/释放策略待设计
- 下一步: 继续 T-08 实现（按 DR-010/DR-011），随后 T-05 hostmap（映射降级为备用路径）

### 2026-11-03 会话 6
- 任务: T-08（生产实现 `cloudflare.ts`）
- 改动文件: src/shared/cf.ts（新增：`cf_clearance` 常量、`CfStatus`、挑战判定）、src/main/network/cloudflare.ts（新增：CF 通道）、tests/unit/cf.test.ts（新增）；docs/03-Architecture.md、docs/07-Progress.md
- 实现: 隐藏窗口 `show:false` + persist 分区；`ensureClearance` 幂等单飞（先查 cookie，缺失才加载挑战页并 1s 轮询，默认 25s 上限）；`fetchText` 在页面上下文执行 `fetch` 并串行化（DR-010）；请求超时 30s；403 挑战时清除 cookie、重过一次挑战再重试一次；窗口关闭复位状态；`will-quit` 自动销毁
- 决策: 新增 DR-012（不得禁用硬件加速）；DR-011 落地为"不调用 `ses.setUserAgent`"
- 修复: 复用已有 clearance 时窗口停留在 `about:blank`，页面内 fetch 跨源失败导致请求卡死；已在请求前补 `ensurePage()` 加载站点页，并给 `executeJavaScript` 加超时。该问题由复用分区冒烟发现
- 验证: `pnpm lint` / `pnpm typecheck` / `pnpm test`（5/5，含 3 条 CF 判定用例）全部通过；`pnpm build` 成功；用 esbuild 等价的 vite 打包出临时 CJS 在真实 Electron 冒烟：全新分区 `ensureClearance` 8.6s、API 200 + 3 条 post；复用分区 `ensureClearance` 96ms、API 200 + 3 条 post，`cfStatus=ready`
- 备注: 冒烟用的 `.tmp` 打包产物与脚本已删除；scripts/spike-cf.cjs 保留作为复验工具
- 遗留: 站点层尚未接入该通道（T-07/T-12）；窗口常驻内存与失败后"手动验证"UI 仍待接入
- 下一步: T-05（hostmap）

### 2026-11-03 会话 7
- 任务: 文档维护（自动接续机制）
- 改动文件: docs/07-Progress.md
- 内容: §6 改为结构化字段 `NEXT_TASK` / `NEXT_REASON` / `NEXT_ACCEPTANCE` / `NEXT_DEPENDS` / `NEXT_MANUAL`，并规定字段缺失、与看板冲突或依赖未满足时必须停止询问
- 下一步: 按 §6 字段执行

### 2026-11-03 会话 8
- 任务: T-05（hostmap + host-resolver-rules）
- 改动文件: src/shared/hostmap.ts（新增）、src/main/network/hostmap.ts（新增）、src/main/bootstrap.ts（新增）、src/main/index.ts、tests/unit/hostmap.test.ts（新增）、docs/07-Progress.md
- 决策: DR-013：配置固定 `userData/config.json`，首次启动写入默认映射；默认启用映射，失效时置 `hostmap.enabled=false` 并重启回退直连；规则串在 shared 纯函数生成，主进程只负责读写与注入
- 验证: `pnpm lint` / `pnpm typecheck` 通过；`pnpm test` 12/12（其中 hostmap 7 条）；`pnpm build` 主/预加载/渲染三端成功；Electron 冒烟（临时 userData，产物已删）：`config.json` 自动生成 5 条、`getSwitchValue('host-resolver-rules')` 与规则串一致、`enabled=false` 时规则为空
- 遗留: 映射的真实网络生效性未验证（P-09）；设置页尚未暴露 hostmap 开关（T-30）
- 下一步: T-06（每站点 session）

### 2026-11-03 会话 9
- 任务: T-06（每站点 session）
- 改动文件: src/shared/sessions.ts（新增）、src/main/network/sessions.ts（新增）、src/main/network/cloudflare.ts、tests/unit/sessions.test.ts（新增）、scripts/spike-sessions.cjs（新增，验证工具）、docs/03-Architecture.md、docs/04-Task-Plan.md、docs/07-Progress.md
- 决策: 分区名由 `shared/sessions.ts#sessionPartition` 唯一生成（`persist:${site}`），主进程 `getSession` 做单例缓存；`cloudflare.ts` 移除自带 `partition` 选项，统一复用 `getSession`，隐藏窗口仍绑定同一分区；不调用 `setUserAgent`（DR-011）；未新增依赖
- 验证: `pnpm lint` 通过（首轮 1 处 import 排序，`--fix` 后复跑通过）；`pnpm typecheck` 通过；`pnpm test` 15/15 通过（新增 sessions 3 条）；Electron 烟测 `scripts/spike-sessions.cjs`（临时 userData 分 write/verify 两进程）：分区命名、默认 UA、跨分区隔离、默认分区隔离、重启后 cookie 保留共 13 项全 PASS
- 修复: 烟测首次 verify 失败，原因是 `cookies.set` 未设 `expirationDate` 属会话 cookie 不落盘；补过期时间后通过（仅验证脚本改动，产品代码无此问题）
- 遗留: 真实站点 `cf_clearance` 跨重启保留仍需本地桌面验证（P-08）；HTTP 层尚未接入
- 下一步: T-07（HTTP 层）

### 2026-11-03 会话 10
- 任务: T-07（HTTP 层：限速/重试/超时/错误分类）
- 改动文件: src/shared/errors.ts（新增）、src/shared/http.ts（新增）、src/shared/sites.ts（新增）、src/main/network/rate-limiter.ts（新增）、src/main/network/http.ts（新增）、src/main/network/http-site.ts（新增）、tests/unit/http.test.ts（新增）、tests/unit/rate-limiter.test.ts（新增）、docs/07-Progress.md
- 决策: 核心逻辑与 Electron 接线拆两层——`http.ts` 只依赖注入的 `HttpTransport`（离线可测），`http-site.ts` 负责站点单例接线（yande `ses.fetch`、konachan 复用 `cloudflare.ts` 通道）；统一 `AppError`/`Result` 信封，内部用 `AppErrorException` 表达已分类失败；限速默认 2 req/s、burst 1，重试（默认 2 次）同样经过令牌桶；`Retry-After` 优先于 1s→2s→4s 指数退避；CF 失败不重试（通道内已重过一次挑战），404/4xx 不重试
- 验证: `pnpm lint` 通过（1 处 import 排序 `--fix` 后复跑通过）；`pnpm typecheck` 通过（node + web）；`pnpm test` 29/29 通过（新增 HTTP 11 条、限速 3 条；50 次请求虚拟时钟用时 24.5s，持续速率 2/s）
- 遗留: 真实站点限速阈值未实测（P-07）；konachan 窗口通道真实请求需本地网络（P-08）；退避期间的 UI 状态事件（`RATE_LIMITED` 提示）未实现，待 T-31；HTTP 客户端尚未被适配器使用（T-12）
- 下一步: T-10（网络单测：本地 mock server）

### 2026-11-03 会话 11
- 任务: T-10（网络单测：本地 mock server）
- 改动文件: tests/mock/server.ts（新增）、tests/integration/network.test.ts（新增）、vitest.config.ts、src/main/network/http.ts、docs/09-Test-Cases.md、docs/07-Progress.md
- 决策: mock server 用请求头 `x-scenario` 切换场景，单端口即可覆盖全部用例；`/__stats` 不统计自身，避免污染限速采样；`createHttpClient` 增加可选 `baseUrl`（默认仍 `siteBaseUrl`）作为集成测试接缝，站点单例不受影响；CF 通行后的重发由 `cloudflare.ts` 通道负责（DR-010），集成用例以"首次 `CF_CHALLENGE`、取得通行后再次请求 200"两次调用覆盖，HTTP 层本身不重试 CF；`vitest` 纳入 `tests/integration/**`
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 35/35 通过（7 个文件，新增集成 6 条：`/__stats` 契约 + TC-13 9.65s / TC-14 3.04s / TC-15 / TC-16 / TC-17）
- 遗留: 09 §2 的 fixtures 切片、`/file/:md5`、`slow-body` / `bad-md5` / `no-range` 场景未实现（留 T-12 / T-24）；TC-14 的 `RATE_LIMITED` UI 状态事件待 T-31；真实站点限速阈值未实测（P-07）
- 下一步: T-04（单实例与窗口基础）

### 2026-11-03 会话 12
- 任务: T-04（单实例与窗口基础）
- 改动文件: src/main/index.ts、src/shared/constants.ts、tests/unit/constants.test.ts、docs/07-Progress.md
- 决策: 单实例锁在 app ready 前申请，拿不到锁的进程直接 `app.quit()`；`second-instance` 时对已有窗口 `restore` → `show` → `focus`，不新建窗口；窗口默认 1280×860、最小 1024×720 收敛到 `shared/constants.ts`（避免主进程散落魔法数字，并加单测锁定 02 §1）；`nativeTheme.themeSource = 'dark'` 在 ready 前设置，窗口底色 `#0f1115` 防首帧白闪；未新增依赖
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 36/36 通过（constants 新增 1 条窗口尺寸断言）；`pnpm build` 三端成功；Electron 双开烟测（`--user-data-dir` 指向临时目录）：首进程存活且窗口句柄存在（标题 `Booru Desktop`），二次启动 20s 内 `exitcode=0` 且首进程仍存活，二次启动后窗口句柄不变、前台进程即首进程（`foreground_is_first=true`），临时 profile 生成 `config.json`（证明参数生效）
- 遗留: 最小尺寸拖拽下限、暗色外观与首帧无白闪需本地桌面人工确认（P-08 环境无法目视）；烟测临时目录已删除
- 下一步: T-03（electron-builder 打包）

### 2026-11-03 会话 13
- 任务: T-03（electron-builder NSIS x64）
- 改动文件: electron-builder.yml（新增）、package.json（`dist` 脚本、`author`、devDependency electron-builder 26.18.0）、pnpm-workspace.yaml（`allowBuilds.electron-winstaller: false`）、docs/07-Progress.md
- 决策: 目标固定 `win` 的 `nsis`(x64) + `portable`(x64)；NSIS 用 `perMachine:false` + `allowElevation:false` + `oneClick:false`（可改目录），装到 `%LOCALAPPDATA%`，免管理员提权；产物名沿用 electron-builder 默认 `Booru Desktop Setup 0.1.0.exe` / `Booru Desktop 0.1.0.exe`，与 08 文档一致；`files` 仅 `out/**` + `package.json`，`asarUnpack: **/*.node` 为后续原生模块预留；暂不设图标（用 Electron 默认）与签名（内测预期）
- 依赖: 新增 devDependency `electron-builder 26.18.0`（T-03 打包必需，未引入第二套工具链）；`electron-winstaller` 的 build 脚本仅服务 Squirrel 目标，本项目不用，在 pnpm 11 的 `allowBuilds` 中显式置 false
- 验证: `pnpm build` 三端成功；`pnpm dist` 成功产出 `release/Booru Desktop Setup 0.1.0.exe`（83.9MB，blockmap 同时生成）与 `release/Booru Desktop 0.1.0.exe`（76.7MB）；打包产物烟测（`--user-data-dir` 指向临时目录）：`win-unpacked/Booru Desktop.exe` 启动后主窗口标题 `Booru Desktop`、窗口句柄存在；二次启动 1s 内退出码 0 且首实例窗口句柄不变（单实例生效）；临时 profile 自动生成 `config.json`（hostmap 默认链路可用）；临时 profile 已删除
- 环境: 本环境 electron/NSIS 工具链下载通过 `ELECTRON_MIRROR` 与 `ELECTRON_BUILDER_BINARIES_MIRROR` 指向 npmmirror，仅会话内设置，未写入仓库
- 格式: 新增 `electron-builder.yml` 已 Prettier 通过；`pnpm format:check` 仍有 4 个既有文件未格式化（`src/main/index.ts`、`tests/mock/server.ts`、`tests/integration/network.test.ts`、`tests/unit/constants.test.ts`），非本任务引入，按"不改无关代码"保留
- 遗留: 应用图标缺失、未签名（SmartScreen 预期拦截）；暗色外观与首帧无白闪需人工目视；纯净 Windows 11 安装/卸载验收待人工
- 下一步: T-11（查询解析器）

### 2026-11-03 会话 14
- 任务: T-11（查询解析器）
- 改动文件: src/main/sites/query.ts（新增）、tests/unit/query.test.ts（新增）、docs/07-Progress.md
- 决策: 解析器按 03 §3 放在 `main/sites/query.ts`，保持纯函数无 Electron 依赖；失败抛 `QueryError`（映射 `PARSE`、`retryable=false`、中文 message + 原 token 作 detail），由 IPC 边界转 `Result` 信封，符合 03 §5.3 与 05 §4；`ParsedQuery.raw` 保留用户原文供 T-12 拼 `id:` 游标；`rating` 单字符 `s/q/e` 与全称统一映射为 `safe/questionable/explicit`（DR-006）；额外支持 `-rating:e` 并单独归入 `excludedRatings`，作为 T-16 R18 默认过滤的语法基础；内置前缀（rating/score/width/order/id）之外的 `x:y` 按普通标签保留，贴合原站行为；除 `rating` 外的 `-prefix:` 排除式报错而非静默转标签；`order` 重复指定报错；空串返回空查询，是否允许提交由调用方决定
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 53/53 通过（新增 query 17 条，覆盖普通标签隐式 AND、排除、rating 全映射、`-rating:e`、score/width 五种比较符、id、order、综合查询、空串，以及 8 类非法输入的中文错误与 `PARSE` 错误码）
- 遗留: 解析结果尚未接入适配器/IPC（T-12）；R18 自动附加 `-rating:e` 的实际拼装待 T-16
- 下一步: T-12（moebooru 适配器）

### 2026-11-03 会话 15
- 任务: T-12（moebooru 适配器）
- 改动文件: src/main/sites/types.ts（新增）、src/main/sites/moebooru.ts（新增）、tests/unit/moebooru.test.ts（新增）、package.json / pnpm-lock.yaml（新增运行时依赖 zod 3.25.76）、docs/03-Architecture.md（§5.2 `createdAt` 与 05 §7 对齐为 epoch 毫秒 number）、docs/09-Test-Cases.md（TC-10~12 归属修正）、docs/07-Progress.md
- 决策: `createMoebooruAdapter({ site, client })` 注入 `HttpClient`，fixtures 可完全离线验证；响应体按 05 §3 以 `unknown` + zod 校验（zod 为 03 §1.2 既定选型，本任务仅新增这一个运行时依赖）；`tags` 用 `ParsedQuery.raw` 原样拼接，`id:` 游标追加且不叠加 page；归一化顺序为过滤 `status` → rating 映射 → `created_at` ×1000；非法 JSON / 结构异常 / 未知 rating 统一 `PARSE`（不可重试）；空数组返回空页；tag 类型暂全为 general（T-15 接 `/tag.json` 后补齐）
- 验证: `pnpm lint` 通过（首轮 1 处 import 排序，`--fix` 后复跑通过）；`pnpm typecheck` 通过（node + web）；`pnpm test` 63/63 通过（新增 moebooru 10 条：三条归一化规则、空数组、page 游标、id: 游标、by-id fixture、非法 JSON、未知 rating、网络错误透传）
- 遗留: 适配器尚未接入站点单例与 IPC（T-14）；rankings / suggestTags / fileUrl 未实现（T-29 / T-15）；真实站点请求不在本任务验收内（P-07 仍待实测）
- 下一步: T-13（SQLite 初始化），先完成 P-05 better-sqlite3 ABI 重建验证

### 2026-11-03 会话 16
- 任务: T-13（SQLite 初始化 + 迁移 001）
- 改动文件: src/main/storage/migrations/001_init.sql（新增）、src/main/storage/migrations/index.ts（新增，`?raw` 导入 SQL）、src/main/storage/migrations/sql-modules.d.ts（新增）、src/main/storage/db.ts（新增）、src/main/bootstrap.ts、src/main/index.ts、tests/unit/db.test.ts（新增）、scripts/spike-sqlite.cjs（新增，验证工具）、package.json / pnpm-lock.yaml（新增 better-sqlite3 11.10.0 依赖与 @types/better-sqlite3 9.6.0）、docs/03-Architecture.md（§6.1 created_at 改 INTEGER）、docs/08-Dev-Setup.md（§6 补镜像下载预编译包）、docs/07-Progress.md
- 决策: 迁移 001 只建 posts 与 tag_cache（03 §6.1），其余表留给对应任务；迁移记录用 `schema_migrations` 表，执行时逐条显式事务（`BEGIN IMMEDIATE` / `COMMIT` / `ROLLBACK`），重复启动只跳过不重放；`db.ts` 通过最小 `SqlDatabase` 接口隔离驱动，生产用 better-sqlite3，单测用 Node 自带 `node:sqlite` 验证同一套 SQL 与执行器（better-sqlite3 按 Electron ABI 重建后在 Node 测试进程无法加载）；DB 固定 `userData/booru.db`，`whenReady` 初始化、`will-quit` 关闭，初始化失败弹框后退出；新增 DR-014（`posts.created_at` 由 03 §6.1 的 TEXT 修正为 INTEGER）
- 依赖: 新增运行时依赖 `better-sqlite3 11.10.0`（03 §1.2 既定选型）与 devDependency `@types/better-sqlite3 9.6.0`；本环境 Node 24 无对应 node 预编译包，安装用 `--ignore-scripts`，随后从 npmmirror 取 `better-sqlite3-v11.10.0-electron-v130-win32-x64.tar.gz` 解压到包目录（GitHub 直连失败）
- 验证: P-05 通过——`pnpm exec electron scripts/spike-sqlite.cjs` 在真实 Electron 进程加载 better-sqlite3（ABI 130）并执行 SELECT、验证 ROLLBACK 不落库；`pnpm build` 三端成功（`?raw` 内联生效）；Electron 端到端烟测（`--user-data-dir` 临时目录）两次启动均存活且生成 `booru.db`，`SPIKE_DB_FILE` 复查：表 `posts / schema_migrations / tag_cache` 齐全、迁移记录仅 `1:001_init`（幂等）、`posts.created_at` 为 INTEGER；`pnpm lint` / `pnpm typecheck` 通过；`pnpm test` 67/67 通过（新增 db 4 条：建表字段、重复迁移、事务回滚、事务提交）
- 遗留: 单测在 Node 20（无 `node:sqlite`）会自动跳过 DB 用例，真实 DB 由 `scripts/spike-sqlite.cjs` 覆盖；`pnpm install` 不会自动为 Electron 重建 better-sqlite3，需按 08 §2 执行 `install-app-deps`；`posts` / `tag_cache` 尚无读写 API（T-14 / T-15 再接）
- 下一步: T-14（搜索页 + 虚拟网格）

### 2026-11-03 会话 17
- 任务: T-14（搜索页 + 虚拟网格）
- 改动文件: src/shared/models.ts（新增：Post/PostPage/Rating 等跨进程类型）、src/shared/ipc-contract.ts（新增：`posts:search` channel、`PostsSearchInput`、`BooruApi`）、src/shared/posts.ts（新增：翻页合并去重）、src/main/sites/query.ts、src/main/sites/moebooru.ts（类型迁到 shared）、src/main/sites/types.ts（删除，内容并入 shared/models.ts）、src/main/sites/yande.ts（新增：yande 适配器单例）、src/main/ipc/search-input.ts（新增：zod 入参）、src/main/ipc/handlers/posts-search.ts（新增：纯逻辑 handler）、src/main/ipc/registry.ts（新增：`ipcMain.handle`）、src/main/index.ts（ready 后注册 IPC）、src/preload/index.ts（暴露 `searchPosts`）、src/renderer/env.d.ts、src/renderer/App.tsx、src/renderer/pages/SearchPage.tsx（新增）、src/renderer/components/{SearchBar,PostGrid,PostCard,EmptyState,ErrorState}.tsx（新增）、src/renderer/styles/{tokens.css（新增）,index.css}、src/renderer/index.html（CSP 图片白名单）、package.json / pnpm-lock.yaml（新增 `@tanstack/react-virtual 3.13.12`）、tests/unit/{posts,posts-search}.test.ts（新增）、docs/03-Architecture.md、docs/07-Progress.md
- 决策: 新增 DR-015（原生 CSS + 等高行虚拟化，暂不引 Tailwind/瀑布流库）与 DR-016（预览图直连站点域名并放行 CSP）；`Post` 等跨进程类型统一放 `shared/models.ts`（renderer 不得 import main，05 §2）；IPC 拆成 `search-input.ts`（zod）与 `handlers/posts-search.ts`（注入适配器），保证离线可测；`page` 与 `lastId` 二选一，空查询直接返回空页不发请求（09 TC-06）；渲染层用请求序号丢弃过期响应、`loadingRef` 防触底重复请求；新搜索重置列表，翻页按 `site+id` 去重后追加
- 依赖: 新增运行时依赖 `@tanstack/react-virtual 3.13.12`（03 §1.2 既定选型），未引入 Tailwind、zustand 等其他技术栈
- 验证: `pnpm lint` 通过（tanstack hook 的 React Compiler 警告已按官方 API 事实加定点 disable，最终 0 error / 0 warning）；`pnpm typecheck` 通过（node + web）；`pnpm test` 78/78 通过（12 个文件，新增 posts 3 条、posts-search 8 条）；`pnpm build` 三端成功（renderer 40 modules，CSS 4.97 kB）
- 遗留: 真实站点搜索与虚拟滚动流畅度需本地桌面目视（P-07/P-08 类限制）；预览图依赖映射域名的真实连通性（P-09）；瀑布流与 booru:// 缩略图缓存按 DR-015/DR-016 留待后续；`posts` 表尚未写入（搜索结果不落库）
- 下一步: T-15（标签联想）

### 2026-11-03 会话 18
- 任务: T-15（标签联想）
- 改动文件: src/shared/models.ts（新增 `TAG_TYPES` / `TagType` / `TagSuggestion` / `tagTypeFromCode` / `isTagType`）、src/shared/tags.ts（新增：`activeToken` / `suggestPrefix` / `replaceActiveToken`）、src/shared/ipc-contract.ts（新增 `tags:suggest` channel、`TagsSuggestInput`、`suggestTags` API）、src/main/sites/moebooru.ts（新增 `suggestTags`、`buildTagSuggestPath`、`MOEBOORU_TAG_LIMIT`，JSON 解析抽 `parseJson`）、src/main/storage/tags.ts（新增 `createTagCache`）、src/main/ipc/suggest-input.ts（新增 zod 入参）、src/main/ipc/handlers/tags-suggest.ts（新增纯逻辑 handler）、src/main/ipc/registry.ts、src/main/bootstrap.ts（新增 `getDatabase`）、src/preload/index.ts、src/renderer/components/SearchBar.tsx（改为 chip + 联想下拉）、src/renderer/pages/SearchPage.tsx、src/renderer/styles/index.css、tests/unit/{moebooru,tag-input,tags-cache,tags-suggest}.test.ts、docs/07-Progress.md
- 决策: 联想分三层——适配器 `suggestTags`（zod 校验 + `type` 整数映射）、`storage/tags.ts` 本地 `tag_cache` 前缀查询、handler 编排"本地命中即返回，未命中请求远端并回写，空结果不写库"；`type` 映射与 `TagSuggestion` 放 `shared/models.ts` 供主/渲染共用（06 §4：0/1/3/4，未知按 general）；缓存前缀用 `LIKE ? ESCAPE '\'` 并转义 `%`/`_`，因为标签名大量含下划线且 `_` 在 LIKE 中是通配符；防抖 300ms 与请求序号放在渲染层 `SearchBar`，从 `onChange` 触发而非 `useEffect`（避免 `react-hooks/set-state-in-effect` 的级联渲染告警），所有关闭入口统一走 `cancelSuggest`；`Tab`/点击选中项追加为 chip，提交时 `chips + 剩余输入` 合并，`-tag` 与含 `:` 的语法 token 不参与联想；联想失败只清空下拉，不弹错误、不阻断搜索
- 验证: `pnpm lint` 通过（首轮 2 处报错：effect 内同步 setState + 测试 import 排序，已改为事件内调度并 `--fix` 后复跑通过）；`pnpm typecheck` 通过（node + web）；`pnpm test` 99/99 通过（15 个文件，新增 moebooru 联想 4 条、tag-input 5 条、tags-cache 6 条、tags-suggest 6 条；tags-cache 在 Node 24 用 `node:sqlite` 实测前缀/排序/隔离/转义）；`pnpm build` 三端成功（renderer 41 modules，CSS 6.77 kB）
- 遗留: 真实站点 `/tag.json` 与 300ms 防抖/键盘手感需本地桌面人工验证；`tag_cache` 只增不删、无 TTL/容量上限（后续设置页或清理任务再定策略）；本地命中时不会后台刷新远端（按 02 §3 的"命中即返回"实现）
- 下一步: T-16（R18 默认关闭）

### 2026-11-03 会话 19
- 任务: T-16（R18 默认关闭）
- 改动文件: src/shared/content.ts（新增：`ContentConfig` / `parseContentConfig` / `applyR18Filter`）、src/shared/models.ts（`PostPage.r18Filtered`）、src/main/network/hostmap.ts（`AppConfig.content` 读写）、src/main/ipc/handlers/posts-search.ts（解析前应用过滤并注入开关）、src/main/ipc/registry.ts（从 `config.json` 读取开关）、src/renderer/pages/SearchPage.tsx、src/renderer/styles/index.css、tests/unit/content.test.ts（新增）、tests/unit/posts-search.test.ts、docs/03-Architecture.md、docs/07-Progress.md
- 决策: 见 DR-023——R18 开关先存 `config.json` 的 `content.allowExplicit`（默认 false），在 handler 拼接查询前应用；任何显式 `rating:` / `-rating:` token（含大小写与正负向）都视为用户意图，不追加 `-rating:e`；不提前实现 `settings:get/set`（归属 T-30）。编号说明：另一会话的 `10-UI-Shell-Plan` 已预留 DR-017~DR-022（待确认），本任务改用 DR-023，避免 §3 重复
- 行为: 未开启且无 rating 意图时自动附加 `-rating:e`；`PostPage.r18Filtered` 标记自动过滤，搜索页据此显示"已过滤 R18（设置中可开启）"；开关每次请求读取配置，改 `config.json` 后重新搜索即可生效、无需重启
- 验证: `pnpm lint` 通过（首轮 `hostmap.ts` import 排序报错，`eslint --fix` + Prettier 后复跑通过）；`pnpm typecheck` 通过（node + web）；`pnpm test` 111/111 通过（16 个文件，新增 content 7 条、posts-search R18 5 条）
- 遗留: 真实站点 `-rating:e` 过滤效果需本地网络验证；T-30 前无开关 UI，只能人工编辑 `config.json`；搜索页 R18 提示的实际视觉需本地桌面确认
- 下一步: T-17（查看器）

### 2026-11-03 会话 20
- 任务: 界面外壳重构技术方案（非看板任务，产出 D-10）
- 改动文件: docs/10-UI-Shell-Plan.md（新增）、docs/07-Progress.md
- 决策: 方案含 DR-017~DR-022（标题栏保留系统按钮（`titleBarOverlay`）、样式改 CSS Modules 并修订 05 §1、亮色默认双主题、图标与图片资源策略、HashRouter + zustand、布局尺寸单一来源）；继承既有 DR-015（原生 CSS + 等高网格）与 DR-016（CSP 图片白名单）。待用户确认后并入 §3 决策记录
- 验证: 未改代码，不涉及 lint / typecheck / test
- 遗留: 设计图未提供；10 §13 有 5 项待确认；P3 会与 T-16/T-17 改动 `SearchPage` / `SearchBar` / `index.css`，需串行或登记文件归属
- 下一步: 业务看板按 T-16 推进；本方案确认后另立 T-38 窗口层 spike

### 2026-11-03 会话 21
- 任务: UI 外壳方案定稿（非看板任务，D-10 修订）
- 改动文件: docs/07-Progress.md、docs/05-Conventions.md、docs/10-UI-Shell-Plan.md
- 决策: 用户确认完全自绘窗口（接受失去悬停贴边菜单）、亮色默认 + 暗色 + 可扩展预设/自定义、需要 Mica、设计图未覆盖状态由默认矩阵补齐、样式采用 CSS Modules；DR-017~DR-022 已并入 §3，05 §1/§4 已同步为 CSS Modules
- 验证: 未改代码，不涉及 lint / typecheck / test
- 遗留: 设计图未提供（将用设计提示词生成）；T-38 需实测 `frame:false` 下 Mica 与拖边分屏/`Win+Z`
- 下一步: 业务看板按 T-17 推进；UI 轨道待设计稿到位后先做 T-38 窗口层 spike

### 2026-11-03 会话 22
- 任务: T-17（查看器）
- 改动文件: src/shared/viewer.ts（新增）、src/renderer/components/{ImageViewer,ZoomLayer,InfoPanel,TagList}.tsx（新增）、src/renderer/components/ImageViewer.module.css（新增）、src/renderer/components/{PostCard,PostGrid}.tsx、src/renderer/pages/SearchPage.tsx、src/renderer/styles/index.css、tests/unit/viewer.test.ts（新增）、docs/07-Progress.md
- 决策: 见 DR-024（首版不接入下载/收藏/浏览器打开）；缩放变换与切图/原图阈值/体积格式化抽到 `shared/viewer.ts` 纯函数，渲染层只维护状态；≤8MB 自动后台加载原图并在 `onLoad` 后无缝替换，>8MB 显示"加载原图"按钮（02 §5.1）；预加载左右各一张 sample，最多同时 3 张（02 §14.1）；查看器为搜索页上的模态浮层，标签点击关闭查看器并提交新搜索；新组件使用 CSS Modules（DR-018），卡片改为 `button` 以获得键盘可达性
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 119/119 通过（17 个文件，新增 viewer 8 条：缩放边界、锚点缩放、切图边界、邻居预加载、原图阈值、体积格式化）；`pnpm build` 三端成功（renderer 48 modules，CSS 12.17 kB）
- 遗留: sample 首屏时间、滚轮锚点/拖动/双击复位手感、快捷键与 Esc 关闭需本地桌面人工验证（P-10）；真实图片域名连通性依赖 P-09；D/F/O 与信息栏动作按钮按 DR-024 延后
- 下一步: T-18（已看标记 + post_views）

### 2026-11-03 会话 23
- 任务: 设计稿评审与卡片布局决策（非看板任务，D-10 / D-02 修订）
- 改动文件: docs/02-UX-Design.md、docs/07-Progress.md、docs/10-UI-Shell-Plan.md
- 决策: 卡片按原图比例自适应并 clamp 140–420px、列宽 200–260px、最短列瀑布流 + 自定义虚拟化（DR-026）；标题栏取 42px；去掉山形装饰；应用名待定，代码先用常量占位
- 验证: 未改代码，不涉及 lint / typecheck / test
- 遗留: 亮色是否保留整窗渐变壁纸待确认（当前按低饱和处理）；`PostGrid` 的瀑布流重写在 P3 阶段进行
- 补充: 默认背景定为 CSS 浮动光斑（DR-027）；亮色空态/错误态参考图不再提供，按 token 推导
- 下一步: 业务看板按 T-18 推进；UI 轨道先做 T-38 窗口层 spike

### 2026-11-03 会话 24
- 任务: T-17 回归修复（查看器 sample 在 `pnpm dev` 下提示"图片加载失败"）
- 改动文件: src/renderer/components/ZoomLayer.tsx、src/renderer/components/PostCard.tsx、docs/06-API-Contract.md、docs/07-Progress.md
- 根因: 开发页源为 `http://localhost:5173`，Chromium 对图片请求携带该 Referer；`files.yande.re` 对非本站 Referer 返回 `307` 并跳转到 HTML 详情页，`<img>` 解码失败。`assets.yande.re` 预览图不校验 Referer，因此网格正常、查看器裂图（DR-025）
- 决策: 所有远程 `<img>`（PostCard 预览、查看器 sample 与原图）统一加 `referrerPolicy="no-referrer"`；不改主进程网络与 CSP
- 验证: Electron 探针（本地 HTTP 源 + 独立 session + cache-busting）：默认 Referer 收到 `307 text/html`、`naturalWidth=0`；`no-referrer` 收到 `200 image/jpeg`、`naturalWidth=1139`。`pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build` 均通过
- 遗留: 生产 `file://` 与本机映射下行为与探针一致；查看器交互仍需 P-10 人工复核
- 下一步: T-18（已看标记 + post_views）

### 2026-11-03 会话 25
- 任务: T-17 后续增强（DR-028：打开即自动加载原图 + 字节级加载进度）
- 改动文件: src/shared/{constants,ipc-contract,viewer}.ts、src/preload/index.ts、src/main/network/image-loader.ts（新增）、src/main/ipc/handlers/images-fetch.ts（新增）、src/main/ipc/registry.ts、src/renderer/image-store.ts（新增）、src/renderer/hooks/useImageSnapshot.ts（新增）、src/renderer/components/{ImageViewer,ZoomLayer,ImageProgress}.tsx、src/renderer/components/{ImageViewer,ImageProgress}.module.css、src/renderer/index.html、tests/unit/{viewer,image-loader,image-store}.test.ts、docs/{02-UX-Design,03-Architecture,06-API-Contract,07-Progress}.md
- 决策: 移除 8MB 阈值与"加载原图"按钮；点击卡片后并行加载 sample 与 file，file 就绪后无缝替换；两种图片统一走 `images:fetch`（主进程 `ses.fetch` 流式读取，`images:progress` 每 100ms 节流上报字节进度），渲染层生成 `blob:` 并做最多 3 张 LRU 缓存；`img-src` 增加 `blob:`；不预取邻居（DR-028）
- 安全: IPC 仅允许 `https:` 且属于 `IMAGE_HOSTS` 的图片域名；单图 60s 超时、64MB 上限；切图时旧请求不取消，过期结果按 requestId 丢弃
- 验证: `pnpm lint` 通过（首轮 ImageViewer import 排序报错，`eslint --fix` 后复跑通过）；`pnpm typecheck` 通过（node + web）；`pnpm test` 135/135 通过（19 个文件，viewer 8 条含 `progressPercent`，新增 image-loader 8 条、image-store 8 条）；`pnpm build` 三端成功（renderer 52 modules，CSS 15.37 kB）
- 遗留: 真实窗口内的进度条/原图替换/切图缓存/大图与断网重试需本地桌面人工验证；ArrayBuffer 经 IPC 复制存在内存峰值；图片请求未接入下载队列（T-23 可复用流式读取）
- 下一步: T-18（已看标记 + post_views）

### 2026-11-03 会话 26
- 任务: T-17 查看器加载 UI 调整（用户反馈）
- 改动文件: src/renderer/components/{ImageViewer,ZoomLayer}.tsx、src/renderer/components/ImageViewer.module.css、docs/02-UX-Design.md、docs/07-Progress.md
- 决策: 预览进度只保留居中一处，原图进度固定在预览区右上角（预览图就绪后位置不变）；原图就绪后改为同一 `<img>` 切换 `blob:` 地址，不再用绝对定位叠加两张图（修复原图与预览图重叠）
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 135/135 通过（19 个文件）；`pnpm build` 三端成功（renderer 282.82 kB，CSS 15.17 kB）
- 遗留: 真实窗口内需复核居中预览进度、右上角原图进度、原图替换无重叠与无闪烁
- 下一步: T-18（已看标记 + post_views）

### 2026-11-03 会话 27
- 任务: T-17 查看器预览进度去文本
- 改动文件: src/renderer/components/{ImageProgress,ImageViewer}.tsx、src/renderer/components/ImageProgress.module.css、docs/{02-UX-Design,07-Progress}.md
- 决策: `ImageProgress` 新增 `showText`（默认 true）；查看器中心的预览进度传 `showText={false}`，只保留无边框、无背景的进度条；右上角原图进度仍保留百分比与字节文本
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 135/135 通过（19 个文件）；`pnpm build` 三端成功（renderer 283.07 kB，CSS 15.43 kB）
- 遗留: 窗口内复核中心纯进度条在亮/暗主题下的可见性
- 下一步: T-18（已看标记 + post_views）

### 2026-11-03 会话 28
- 任务: T-18（已看标记 + post_views）
- 改动文件: src/main/storage/migrations/002_views.sql（新增）、src/main/storage/migrations/index.ts、src/main/storage/views.ts（新增）、src/main/ipc/views-input.ts（新增）、src/main/ipc/handlers/views-mark.ts（新增）、src/main/ipc/handlers/views-list.ts（新增）、src/main/ipc/registry.ts、src/shared/ipc-contract.ts（共享文件：新增 views:mark / views:list）、src/preload/index.ts、src/renderer/pages/SearchPage.tsx、src/renderer/components/PostGrid.tsx、src/renderer/components/PostCard.tsx、src/renderer/styles/index.css、tests/unit/db.test.ts、tests/unit/views.test.ts（新增）、tests/unit/views-handlers.test.ts（新增）、scripts/spike-sqlite.cjs、docs/03-Architecture.md、docs/07-Progress.md
- 决策: DR-029——新增 `views:list` 批量查询已看 id（03 §6.2 需要但 §7 缺通道），`views:mark` 返回 `Result<null>`，`post_views` 用迁移 002 建表（001 已在用户库应用，不可改）；`views:stats` / `views:clear` 留给后续任务
- 行为: 点击卡片即乐观加入已看集合并变暗（opacity 0.55 + saturate 0.8，hover / focus 恢复）；查看器 ←/→ 切图经 SearchPage 的 `onIndexChange` 包装逐张标记，`ImageViewer` 仍不直接碰 IPC；每次新搜索与翻页后 `views:list` 批量恢复，重启后状态保留；写入失败只回滚本次新增 id 并显示红字提示（已看过的历史状态不回滚），读取失败同样提示但不阻断浏览；乱序 `views:list` 响应按请求序号丢弃
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 149/149 通过（21 个文件，新增 views 6 条、views-handlers 8 条，含重启保留与迁移索引断言）；`pnpm build` 三端成功；Electron 真实 ABI 烟测（临时 userData 连续启动两次后用 `scripts/spike-sqlite.cjs` 复查）：`post_views / posts / schema_migrations / tag_cache` 齐全，迁移记录 `1:001_init, 2:002_views` 不重复（幂等），`posts.created_at` 为 INTEGER
- 遗留: 变暗效果、hover/focus 恢复、查看器切图逐张变暗需本地桌面人工确认；`view_count` 已累加但查看器"已看 N 次 · 首次日期"（`views:stats`）尚未接入；清除记录（`views:clear`）归 T-22
- 下一步: T-19（三态角标）

### 2026-11-03 会话 29
- 任务: 品牌命名与改名（非看板任务）
- 改动文件: package.json、electron-builder.yml、src/shared/constants.ts、src/renderer/index.html、src/main/index.ts、src/main/bootstrap.ts、scripts/spike-sqlite.cjs、docs/{01-PRD,02-UX-Design,03-Architecture,04-Task-Plan,05-Conventions,06-API-Contract,07-Progress,08-Dev-Setup,09-Test-Cases,10-UI-Shell-Plan}.md、docs/index.txt
- 决策: DR-030——产品名 **Bluu / 蓝噗**，角色为原创圆身蓝鲨「噗噗」；`appId=com.bluu.app`、`productName=Bluu`、`author=LeDon`、数据库 `userData/bluu.db`；`window.booru` / `BooruApi` / `booru://` / IPC 前缀等技术命名不跟随品牌，避免全量回归
- 改动: `APP_NAME='蓝噗'` 并新增 `APP_NAME_EN='Bluu'`；窗口标题与安装器/快捷方式名统一；02 §1.1 新增品牌与角色规范（配色、加载泡泡、角色出现位置）
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 149/149 通过（21 个文件）；`pnpm build` 三端成功（main 37.18 kB、preload 1.11 kB、renderer 52 modules / CSS 15.93 kB）
- 迁移: 用户确认只迁移配置与数据库；已将 `%APPDATA%\booru-desktop\config.json` 与 `booru.db` 复制到 `%APPDATA%\bluu\`（数据库重命名为 `bluu.db`），未复制 `Partitions`，旧目录保留
- 遗留: 站点 cookie / CF clearance 需在新目录重新获取；品牌角色/图标未绘制（T-43）；发布前需 Bluu / 蓝噗 商标与撞名检索；真实窗口标题与安装包名需本地人工确认
- 下一步: T-19（三态角标）

### 2026-11-04 会话 30
- 任务: T-19 三态角标
- 改动文件: `src/shared/badges.ts`（新增）、`src/renderer/components/BadgeStack.tsx`（新增）、`src/renderer/components/BadgeStack.module.css`（新增）、`src/renderer/components/PostCard.tsx`、`src/renderer/styles/index.css`、`tests/unit/badges.test.ts`（新增）、`docs/07-Progress.md`
- 决策: 角标顺序/文案/字形集中在 `shared/badges.ts#resolveBadges`，组件只负责渲染，状态组合不会重排；颜色复用 `--muted`(#6B7C93)、`--success`(#3FA96B)、`--warning`(#D9A441)，暗色 token 值即 02 §6.2 指定值，未新增 token；角标挂在卡片根层而非 `.post-card__image` 内，使已看的 `opacity 0.55 / saturate 0.8` 只作用于缩略图，✓ 始终清晰（hover/focus 恢复亮度时 ✓ 保留）；按 02 §2.2 把 rating 色点从右上角移入信息条右下角（与评分同组），右上角让位状态角标
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 154/154 通过（22 个文件，新增 5 条角标用例）
- 遗留: ↓（下载，T-23）/ ★（收藏，T-21）无真实数据源，组件已留插槽且不渲染空角标；角标是否遮挡缩略图主体、亮/暗主题对比度需本地桌面人工确认
- 下一步: T-20（隐藏已看 + 补页）

### 2026-11-04 会话 31
- 任务: T-17 查看器缩放下限调整（用户反馈）
- 改动文件: `src/shared/viewer.ts`、`tests/unit/viewer.test.ts`、`docs/{02-UX-Design,07-Progress}.md`
- 决策: `VIEWER_MIN_ZOOM` 由 0.5 改为 1（默认适应尺寸），可放大至 400%，但不能缩小到比默认更小；`zoomAtPoint` 缩到下限时返回 `{zoom:1, offsetX:0, offsetY:0}`，避免带偏移的图片停在非居中位置
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 155/155 通过（22 个文件，viewer 9 条，新增缩小重置用例）；`pnpm build` 三端成功（main 37.18 kB、preload 1.11 kB、renderer 287.40 kB / CSS 16.73 kB）
- 遗留: 滚轮与 `-` 键缩到 100% 的停止手感、拖动后缩小是否回到居中需本地桌面人工确认
- 下一步: T-20（隐藏已看 + 补页）

### 2026-11-04 会话 32
- 任务: T-17 查看器拖拽修复与边界限制（用户反馈）
- 改动文件: `src/shared/viewer.ts`、`src/renderer/components/ZoomLayer.tsx`、`src/renderer/components/ImageViewer.module.css`、`tests/unit/viewer.test.ts`、`docs/{02-UX-Design,07-Progress}.md`
- 决策: 原图加载后拖不动的根因是 `.stage` 尺寸不确定，图片 `max-width/max-height: 100%` 无法解析，原图按自然尺寸溢出预览区；改为 stage 铺满预览区、图片按 contain 适配。新增 `fitContentSize` / `clampViewerOffset`：放大后最多拖到图片四边与预览区四边对齐，100% 时偏移为 0；滚轮、拖动、键盘缩放与图片替换后统一夹取
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 160/160 通过（22 个文件，viewer 14 条含 contain 适配与边界用例）；`pnpm build` 三端成功（main 37.18 kB、preload 1.11 kB、renderer 289.54 kB / CSS 16.75 kB）
- 遗留: 需本地桌面确认原图替换后 100% 能完整显示、放大拖动在四边停住且不抖动
- 下一步: T-20（隐藏已看 + 补页）

### 2026-11-04 会话 33
- 任务: T-20 隐藏已看 + 补页
- 改动文件: `src/shared/posts.ts`、`tests/unit/posts.test.ts`、`src/renderer/components/Switch.tsx`（新增）、`src/renderer/components/Switch.module.css`（新增）、`src/renderer/components/PostGrid.tsx`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/styles/index.css`、`docs/07-Progress.md`
- 决策: DR-031——隐藏已看只做渲染层派生（`posts` 保留全部已加载数据，`filterUnviewed` 生成可见列表）；`PostGrid` 在 `scrollHeight - clientHeight < 300` 时上报 `onUnderfilled`，补页上限只统计自动补页；"已跳过 N 张"的 N 为连续 5 个空页中跳过的已看数；新页在追加前先 `views:list` 恢复已看，避免隐藏模式下已看项闪现后被移除
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 166/166 通过（22 个文件，`posts.test.ts` 新增 6 条：过滤 2 条、补页进度 4 条）
- 遗留: 自动补页触发时机、视口是否填满、5 页上限与"已跳过 N 张"文案需真实站点 + 本地桌面人工确认（P-11）；查看器仍按完整 `posts` 切图，隐藏已看只作用于网格，属本任务既定范围
- 下一步: T-21（收藏）

### 2026-11-04 会话 34
- 任务: T-21 收藏
- 改动文件: `src/main/storage/migrations/003_favorites.sql`（新增）、`src/main/storage/migrations/index.ts`、`src/main/storage/favorites.ts`（新增）、`src/main/ipc/favorites-input.ts`（新增）、`src/main/ipc/handlers/favorites-toggle.ts`（新增）、`src/main/ipc/handlers/favorites-list.ts`（新增）、`src/main/ipc/registry.ts`、`src/shared/favorites.ts`（新增）、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/renderer/components/PostCard.tsx`、`src/renderer/components/PostGrid.tsx`、`src/renderer/components/ImageViewer.tsx`、`src/renderer/components/ImageViewer.module.css`、`src/renderer/components/InfoPanel.tsx`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/pages/FavoritesPage.tsx`（新增）、`src/renderer/App.tsx`、`src/renderer/styles/index.css`、`tests/unit/db.test.ts`、`tests/unit/favorites.test.ts`（新增）、`tests/unit/favorites-handlers.test.ts`（新增）、`docs/{03-Architecture,07-Progress}.md`
- 决策: DR-032——`favorites:toggle` 入参改为 `{site, post}`，收藏时在同一事务内把 Post 快照 upsert 进既有 `posts` 表再写 `favorites`；`favorites:list` 支持 `query`（空格分词、全部命中）与 `sort`（`added` / `score`），全部本地完成，不请求站点。迁移 003 只新增 `favorites(site, post_id, added_at)` 与 `idx_favorites_added`；取消收藏不触碰 `post_views`，与已看完全独立
- 行为: `PostCard` 根层改为容器，打开按钮与左上角 ☆/★ 切换按钮平级（避免按钮嵌套），右上角 `BadgeStack` 显示 ★ 状态；查看器信息栏新增收藏按钮并接入 `F` 键；搜索页进入搜索时并行读取 `favorites:list` 恢复收藏集合，切换乐观更新失败回滚；收藏页按站点 tab 分组，支持标签筛选与排序，打开查看器后取消收藏会即时从列表移除；`App` 增加搜索/收藏最小导航（外壳任务落地前临时）
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 188/188 通过（24 个文件，新增 favorites 11 条、favorites-handlers 11 条，`db.test` 表清单补 `favorites`）
- 遗留: 收藏页筛选输入 120ms 防抖；`posts` 表不存 `source`，收藏页来源字段显示为 —；切换导航会卸载搜索页、丢失当前结果（等 T-38~ 外壳任务统一处理）；★ 即时反馈、重启保留、标签筛选/排序、查看器内取消收藏需本地桌面人工确认
- 下一步: T-22（清除浏览记录）

### 2026-11-04 会话 35
- 任务: T-21 收藏角标重复修复（用户反馈）
- 改动文件: `src/renderer/components/PostCard.tsx`、`docs/07-Progress.md`
- 决策: 卡片收藏状态只由左上角可点击的 ☆/★ 承担；`BadgeStack` 在提供 `onToggleFavorite` 时不再渲染 ★，避免右上角与左上角同时出现收藏图标。未提供切换按钮的调用方仍由 `BadgeStack` 显示 ★
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 188/188 通过（24 个文件）
- 遗留: 需本地桌面确认已看+已收藏卡片只显示一个 ★
- 下一步: T-22（清除浏览记录）

### 2026-11-04 会话 36
- 任务: T-22 清除浏览记录
- 改动文件: `src/main/storage/history.ts`（新增）、`src/main/ipc/views-clear-input.ts`（新增）、`src/main/ipc/handlers/views-clear.ts`（新增）、`src/main/ipc/registry.ts`、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/renderer/pages/SettingsPage.tsx`（新增）、`src/renderer/pages/SettingsPage.module.css`（新增）、`src/renderer/App.tsx`、`src/renderer/styles/index.css`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/pages/FavoritesPage.tsx`、`src/renderer/components/SearchBar.tsx`、`tests/unit/history.test.ts`（新增）、`tests/unit/history-handlers.test.ts`（新增）、`docs/{02-UX-Design,03-Architecture,07-Progress}.md`
- 决策: DR-033——`views:clear` 同时清理 `post_views` 与 `favorites`（`site` 缺省为全部站点，返回 `Result<{site, clearedViews, clearedFavorites}>`），成功后广播 `views:updated` `{site}`；清除在单个事务内先计数后删除，只动两张记录表，保留 `posts` 快照、`tag_cache` 与迁移记录。为支持"即时刷新"，`App` 的搜索/收藏/设置页改为常驻挂载（`hidden` 切换），搜索页与收藏页订阅事件后重置已看/收藏集合或重读本地收藏
- 行为: 设置页为 T-30 前的最小入口，只落地"隐私 - 清除浏览记录"；范围可选当前站点（yande.re）或全部站点，点击后出现二次确认卡片，确认前不可执行；成功后显示清除条数，0 条时提示"没有可清除的记录"；失败展示中文错误
- 追加（用户反馈）: 搜索框回车或点击"搜索"提交时同步关闭标签联想下拉（`SearchBar#handleSubmit` 调用 `cancelSuggest`），02 §3 已同步
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 197/197 通过（26 个文件；新增 `history.test.ts` 4 条：按站点隔离、全部清除、保留元数据、幂等；`history-handlers.test.ts` 5 条：缺省/指定站点、非法 site、非对象入参、存储异常）
- 遗留: 设置入口、二次确认与清除后即时刷新需本地桌面确认（P-12）；设置页其余分组与主题/网络/下载配置归 T-30；"当前站点"目前固定为 yande（T-28 前无站点切换）
- 下一步: T-23（下载队列）

### 2026-11-04 会话 37

- 任务: T-23 下载队列
- 改动文件: `src/shared/downloads.ts`（新增）、`src/shared/ipc-contract.ts`、`src/main/download/queue.ts`（新增）、`src/main/storage/downloads.ts`（新增）、`src/main/storage/migrations/004_downloads.sql`（新增）、`src/main/storage/migrations/index.ts`、`src/main/ipc/downloads-input.ts`（新增）、`src/main/ipc/handlers/downloads-{enqueue,control,list}.ts`（新增）、`src/main/ipc/registry.ts`、`src/main/network/hostmap.ts`、`src/preload/index.ts`、`src/renderer/components/ImageViewer.tsx`、`src/renderer/components/InfoPanel.tsx`、`src/renderer/components/ImageViewer.module.css`、`tests/unit/downloads.test.ts`（新增）、`tests/unit/downloads-store.test.ts`（新增）、`tests/unit/downloads-queue.test.ts`（新增）、`tests/unit/downloads-handlers.test.ts`（新增）、`tests/unit/db.test.ts`、`tests/unit/history.test.ts`、`docs/{03-Architecture,07-Progress}.md`
- 决策: DR-034——迁移 004 建 `download_tasks`（沿用 03 §6.1 字段）；`shared/downloads.ts` 定义 6 个状态与迁移表、4 个 control 动作、`config.json#downloads.concurrency` 解析（1–6，默认 3）；`downloads:control` 原 `{ok}` 改为 `{taskId, status}`（取消后 `status=null`）；下载目录 `userData/downloads/{site}`、文件名占位 `{postId}.{ext}`；暂停保留 `.part`，恢复/重试从 0 重下，取消删除任务行与文件；启动时把中断的 `downloading/verifying` 重置为 `queued` 继续。`Range` 续传、md5、模板命名、磁盘预检、403/CF 分类与下载页仍归 T-24~T-27
- 行为: 队列按站点独立并发，调度以 `download_tasks` 为准（FIFO），流式写盘并每 200ms 节流上报 `downloads:progress`，状态变化强制上报；入队校验 `posts` 1–100、站点一致、`fileUrl` 仅 https 且图片域名白名单；查看器新增 `D` 键与信息栏"下载"按钮，就地显示排队/进度/校验/完成/暂停/失败文案与失败原因；`F-`/`D` 均不影响其他快捷键
- 验证: `pnpm lint` 通过（先 `eslint --fix` 修 import 排序）；`pnpm typecheck` 通过（node + web）；`pnpm test` 227/227 通过（30 个文件；新增 30 条：`downloads.test.ts` 10 条状态机/配置/命名、`downloads-store.test.ts` 4 条迁移与读写、`downloads-queue.test.ts` 7 条并发/暂停/取消/失败/节流/恢复、`downloads-handlers.test.ts` 9 条入参与异常映射；`db.test.ts` 表清单与 `history.test.ts` 迁移数同步为 4）
- 遗留: 真实图床下载与窗口内交互需本地桌面确认（P-13）；恢复/重试暂从 0 重下（T-24）；`verifying → done` 未做 md5（T-25）；`template` 入参只校验不渲染（T-25）；无下载页与暂停/取消 UI（T-26）；并发只能改 `config.json` 后重启（T-30）
- 下一步: T-24（断点续传）

### 2026-11-04 会话 38

- 任务: T-24 断点续传
- 改动文件: `src/main/download/queue.ts`、`src/main/ipc/registry.ts`、`tests/unit/downloads-queue.test.ts`、`docs/{03-Architecture,07-Progress}.md`
- 决策: DR-035——`DownloadTransport` 改为 `(url, { signal, headers })` 以便透传 `Range`；恢复/重试读 `<dest_path>.part` 大小 `N` 发 `Range: bytes=N-`，206 追加写并按 `N + content-length` 计总进度，200 忽略 Range 时清空 `.part` 并强制上报 0 进度，416 且已有 `.part` 视为完整直接 `verifying`；`bytes_done` 在 `start` 与 `control.resume/retry` 先回填为文件大小；暂停落状态前校验"本协程仍是活动协程 + 库中状态仍为 paused"，修复"暂停后立刻恢复"被旧协程回写 `paused` 导致任务卡死的竞态（单测实测暴露）。下载 transport 与图片读取分离：`downloadTransport` 透传 headers，`imageTransport` 保持不变
- 行为: 暂停/恢复/重试/进程重启均从 `.part` 已有字节继续，最终文件大小与内容正确且不重复写入；服务器不支持 Range 时自动清空重下；`.part` 缺失按 0 处理；取消仍删除任务行与 `.part`
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 231/231 通过（30 个文件；`downloads-queue.test.ts` 由 7 条增至 11 条：206 追加续传且断言 `Range` 与最终字节、200 回退重下、416 视为完成、重启从已有 `.part` 续传）
- 遗留: 真实图床是否返回 206 需本地桌面确认（P-14）；md5 校验与模板命名归 T-25；磁盘预检、403/CF 刷新与失败重试次数仍待后续任务
- 下一步: T-25（md5 校验与命名）

### 2026-11-04 会话 39

- 任务: T-26 下载页（用户明确要求提前于 T-25）
- 改动文件: `src/renderer/pages/DownloadsPage.tsx`（新增）、`src/renderer/pages/DownloadsPage.module.css`（新增）、`src/renderer/components/TaskList.tsx` + `TaskList.module.css`（新增）、`src/renderer/components/TaskRow.tsx` + `TaskRow.module.css`（新增）、`src/renderer/components/ProgressBar.tsx` + `ProgressBar.module.css`（新增）、`src/renderer/App.tsx`、`src/renderer/components/ImageViewer.tsx`、`src/renderer/components/InfoPanel.tsx`、`src/renderer/components/ImageViewer.module.css`、`src/shared/downloads.ts`、`tests/unit/downloads.test.ts`、`docs/07-Progress.md`
- 决策: DR-036——按用户反馈将 T-26 提前于 T-25；下载页只依赖 `downloads:list` / `downloads:control` / `downloads:progress`，不轮询，进度事件直接并入本地列表（`applyDownloadProgress`），未知任务以 150ms 去抖补拉；行内按状态显示可用动作（`pause`/`resume`/`retry`/`cancel`）；查看器信息栏在状态文案下增加同一 `ProgressBar`，解决"点击下载看不见进度"；T-25 完成后页面自动显示新文件名与路径，无需再改页面
- 行为: `App` 新增"下载"页签；首次进入读取任务列表，之后由事件增量更新；每条任务显示文件名、站点/ID、字节进度、百分比与失败原因；操作在途时禁用本行按钮；取消成功后立即移除该行；空态提示从查看器 `D`/下载按钮入队
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 236/236 通过（30 个文件；`downloads.test.ts` 由 10 条增至 15 条，覆盖进度合并、未知任务、比例、标题与字节格式化）
- 遗留: 窗口内观感与交互需本地桌面确认（P-15）；T-25 未做，页面文件名仍是占位 `{postId}.{ext}` 且完成态未校验 md5；批量入口 T-27、顶部 ↓ 角标数据源仍未接
- 下一步: T-25（md5 校验与命名）

### 2026-11-04 会话 40

- 任务: T-25 md5 校验与命名
- 改动文件: `src/shared/downloads.ts`、`src/shared/ipc-contract.ts`、`src/main/download/queue.ts`、`src/main/storage/downloads.ts`、`src/main/storage/migrations/005_downloads_md5.sql`（新增）、`src/main/storage/migrations/index.ts`、`src/main/ipc/handlers/downloads-enqueue.ts`、`src/renderer/components/ImageViewer.tsx`、`tests/unit/downloads-template.test.ts`（新增）、`tests/unit/downloads-queue.test.ts`、`tests/unit/downloads-store.test.ts`、`tests/unit/downloads.test.ts`、`tests/unit/downloads-handlers.test.ts`、`tests/unit/history.test.ts`、`docs/{02-UX-Design,03-Architecture,07-Progress}.md`
- 决策: DR-037——模板在入队时渲染（`dest_path` 在暂停/重启后保持稳定）；迁移 005 只给 `download_tasks` 追加 `md5 TEXT` 与 `idx_tasks_md5`；`artist/copyright/character` 取首个同类型标签、缺失为 `unknown`；未知变量原样保留；非法字符与控制字符替换为 `_`，`.`/`..` 段替换为 `_`；渲染结果超过 120 字符回落到 `{site}/{rating}/{md5}.{ext}`。`finalize` 先对 `.part` 流式算 md5，一致才 `verifying → done`，不一致删除 `.part` 与最终文件并 `failed`（TC-27）；历史任务 `md5` 为 NULL 时跳过校验。入队先去重已 `done` 的 `site+md5`，再按 02 §7.4 跳过同尺寸文件、否则追加 ` (n)`，并避让同批/存量任务的 `dest_path`，避免模板缺 `id/md5` 时并发写同一文件；`downloads:enqueue` 返回 `{taskIds, skipped}`
- 行为: 默认模板落盘为 `downloads/<site>/<rating>/<artist>/<md5>.<ext>`；md5 校验失败显示"文件校验失败（md5 不一致）"且不产生最终文件；重复下载同一图片在查看器提示"该图片已下载，已跳过"；下载页标题自动显示新文件名
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 246/246 通过（31 个文件；新增 `downloads-template.test.ts` 7 条，`downloads-queue.test.ts` 增至 15 条：md5 一致落盘、md5 不一致失败且不落盘、md5 去重跳过、同尺寸跳过与 `(1)` 追加；`downloads-store.test.ts` 新增 `findCompletedMd5` 1 条；`history.test.ts` 迁移数同步为 5）
- 遗留: 真实图床 md5 与落盘路径、Windows 非法字符实际表现、跳过提示需本地桌面确认（P-13/P-14）；模板编辑与自定义目录归 T-30；批量入口 T-27 未做；旧占位命名任务（md5 为 NULL）不校验，需人工确认可正常结束
- 下一步: T-27（批量入口）

### 2026-11-04 会话 41

- 任务: T-27 批量入口
- 改动文件: `src/shared/selection.ts`（新增）、`src/shared/download-batch.ts`（新增）、`src/renderer/components/BatchDownloadBar.tsx` + `BatchDownloadBar.module.css`（新增）、`src/renderer/components/ConfirmDialog.tsx` + `ConfirmDialog.module.css`（新增）、`src/renderer/components/PostCard.tsx`、`src/renderer/components/PostGrid.tsx`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/styles/index.css`、`tests/unit/download-batch.test.ts`（新增）、`tests/unit/selection.test.ts`（新增）、`docs/{02-UX-Design,07-Progress}.md`
- 决策: DR-038——选中态以 `site:id` 存在页面层，与虚拟网格行回收解耦；`Shift` 从锚点连续并入可见区间、其余点击切换单项；查询级入口取当前可见且已加载的结果（尊重"隐藏已看"），因站点不返回总数，首版不做"前 N 张"输入；>50 张弹 `ConfirmDialog` 显示数量与按 `Post.fileSize` 求和的预估体积（缺失/0 标注未知）；确认后按 ≤100 分片调用 `downloads:enqueue`，汇总 `{taskIds, skipped}` 为"已加入/已跳过/失败"，单片失败计入该片并继续后续分片，有失败时保留选中便于重试；目标目录展示延后 T-30；不改 T-25 模板/校验/去重语义
- 行为: 搜索页卡片新增勾选框（收藏钮右侧，不遮挡右侧角标），选中卡片加强调色边框；结果区上方常驻批量条，显示"已选 N 张 · 预估体积"与"下载全部结果（N 张）"；≤50 张直接入队，>50 张先确认；入队完成后显示"已加入 X 项，已跳过 Y 项，失败 Z 项"，失败时另有红色 `role=alert` 提示
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 259/259 通过（33 个文件；新增 `download-batch.test.ts` 8 条覆盖阈值、分片、预估与失败汇总，`selection.test.ts` 5 条覆盖选中键、切换与正反方向连选）
- 遗留: 窗口内多选/连选、确认弹窗与滚动回收选中态需本地桌面确认（P-16）；查询级"前 N 张"与目标目录展示分别待 T-30、按需补；未接入真实图床大规模入队耗时测试
- 下一步: T-09（代理支持，T-30 网络组的前置）

### 2026-11-04 会话 42

- 任务: T-09 代理支持
- 改动文件: `src/shared/proxy.ts`（新增）、`src/main/network/proxy.ts`（新增）、`src/main/network/hostmap.ts`（`AppConfig` 增加 `network`）、`src/main/index.ts`、`src/main/ipc/registry.ts`、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/renderer/App.tsx`、`src/renderer/styles/index.css`、`tests/unit/proxy.test.ts`（新增）、`docs/{03-Architecture,07-Progress}.md`
- 决策: DR-039——`config.json#network.proxy` 三模式；app ready 后两站 `setProxy` + `resolveProxy` 复检；规则非法/未生效/被系统忽略立即回退；非直连时用既有 HTTP 客户端探测一次，仅 `NETWORK`/`TIMEOUT` 判定不可达；新增 `network:status` 与 `network:status-changed`，渲染层横幅提示。代理编辑入口仍归 T-30，当前手工编辑后重启生效
- 行为: 默认直连（`127.0.0.1:7890` 仅作占位）；启动时若配置代理且复检不通过，则显式 `mode:'direct'` 回退；探测在后台执行，不阻塞窗口创建；回退后导航下方出现可关闭的 `role=alert` 横幅，文案来自 `ProxyStatus.reason`
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 271/271 通过（34 个文件；新增 `proxy.test.ts` 12 条覆盖规则组装、配置解析、`resolveProxy` 解析与回退判定矩阵）
- 遗留: 真实 HTTP/SOCKS5 代理连通、不可达代理回退、重启持久化与两站实际请求需本地桌面验证；代理与 hostmap 同时开启的组合需人工确认；T-30 前无图形化编辑入口
- 下一步: T-30（设置页）

### 2026-11-04 会话 43

- 任务: T-30 设置页
- 改动文件: `src/shared/settings.ts`（新增）、`src/shared/downloads.ts`、`src/shared/ipc-contract.ts`、`src/main/network/hostmap.ts`、`src/main/download/queue.ts`、`src/main/ipc/registry.ts`、`src/main/ipc/settings-input.ts`（新增）、`src/main/ipc/handlers/settings-get.ts`（新增）、`src/main/ipc/handlers/settings-set.ts`（新增）、`src/preload/index.ts`、`src/renderer/pages/SettingsPage.tsx`、`src/renderer/pages/SettingsPage.module.css`、`src/renderer/components/SettingsSection.tsx` + `.module.css`（新增）、`src/renderer/components/IpMapEditor.tsx` + `.module.css`（新增）、`tests/unit/settings.test.ts`（新增）、`tests/unit/downloads.test.ts`、`tests/unit/downloads-queue.test.ts`、`docs/{03-Architecture,07-Progress}.md`
- 决策: DR-040——`Settings` 四组全量读写；`settings:set` zod + 语义校验（并发 1–6、Windows 绝对目录、模板非空 ≤200、非直连代理地址/端口、映射条目合法且不重复），非法返回 `CONFIG` 且不落盘；保存后队列 `updateConfig` 热更新目录/模板/并发（仅后续入队）、代理立即 `applyProxyConfig`，IP 映射变化返回 `restartRequired` 提示重启；R18 开启需二次确认；空下载目录回落 `userData/downloads`
- 行为: 设置页分四组各自保存并展示成功/失败文案；网络组展示"已配置/实际生效/回退原因"；下载组展示并发、目录（占位默认路径）、模板与可用变量；内容组默认关闭，开启前弹出确认；隐私组沿用 T-22 的清除范围与二次确认；代理回退时网络组直接显示 `ProxyStatus.reason`
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 286/286 通过（35 个文件；新增 `settings.test.ts` 12 条覆盖解析、校验矩阵、重启判定与 get/set handler，队列新增 1 条热更新用例）；`pnpm build` 通过（main 86.31 kB / preload 3.23 kB / renderer 360.30 kB）
- 遗留: 设置页布局、四项保存反馈、R18 确认层、代理切换与回退文案、映射表编辑与重启生效、下载目录实际落盘位置需本地桌面验证（P-17）；目录可写性与磁盘预检未在保存时校验；未提供"测试 IP 映射"按钮（02 §9 为可选能力）；T-27 批量条"目标目录展示"仍未接入（可后续复用 `settings:get`）
- 下一步: T-29（榜单页，先落地 yande）

### 2026-11-04 会话 44

- 任务: T-29 榜单页
- 改动文件: `src/shared/rankings.ts`（新增）、`src/main/ipc/rankings-input.ts`（新增）、`src/main/ipc/handlers/posts-rankings.ts`（新增）、`src/renderer/pages/RankingPage.tsx` + `RankingPage.module.css`（新增）、`tests/unit/rankings.test.ts`（新增）、`tests/unit/posts-rankings.test.ts`（新增）、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/sites/moebooru.ts`、`src/main/ipc/registry.ts`、`src/renderer/App.tsx`、`src/renderer/pages/SearchPage.tsx`、`tests/unit/moebooru.test.ts`、`docs/{02-UX-Design,03-Architecture,07-Progress}.md`
- 决策: DR-041——03 §5/§7 已定义 `rankings` 与 `posts:rankings` 但代码一直未实现（07 §6 原写"已具备"有误），本任务补齐；日期改为可序列化 `RankingDate = {year, month, day}`（05 §5 禁止 `Date` 跨 IPC），`buildRankingPath` 收敛到 `shared/rankings.ts`；端点统一带 `.json`（06 §5 实测），热门固定 `period=1d` 且只取第 1 页（DR-008），期榜带 `page` 并以"合并后无新增"停止；R18 关闭时 handler 本地过滤 explicit 并回传 `r18Filtered`（榜单端点不支持 `tags` 排除）；榜单查看器点击标签经 App 级 `searchRequest` 切到搜索页并立即执行该标签查询
- 行为: 导航新增"榜单"页签；页内四个入口"热门/日/周/月"，期榜显示日期选择器且 `max` 为今天；加载中、空结果、网络/限流错误均有文案与重试；热门 40 张不翻页，期榜触底加载下一 `page` 并按 `site+id` 去重；卡片复用 `PostGrid`，可打开查看器、收藏、下载；R18 关闭时显示"已过滤 R18"
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 309/309 通过（37 个文件；新增 `rankings.test.ts` 9 条覆盖标签/日期规则、四种路径与日期解析；新增 `posts-rankings.test.ts` 10 条覆盖入参校验、游标透传、站点限制、错误信封与 R18 过滤；`moebooru.test.ts` 新增 4 条榜单路径与 popular 单页断言）
- 遗留: 三个期榜端点的真实返回、`limit/page` 支持与 CF 行为、热门 `period=1d` 的实际周期（P-03/P-18）需本地桌面验证；榜单页四入口与日期选择的窗口观感需人工确认；konachan 榜单入口随 T-28
- 下一步: T-31（错误态与空态）

### 2026-11-04 会话 45

- 任务: 用户反馈缺陷修复（下载重复任务与取消误删），不占用 T-31
- 改动文件: `src/main/download/queue.ts`、`src/shared/downloads.ts`、`tests/unit/downloads-queue.test.ts`、`docs/07-Progress.md`
- 决策: DR-042——`enqueue` 按 `site + postId` / `site + md5` 复用未结束任务（`failed` 复用并回 `queued`、沿用 `.part`），同批重复条目计入 `skipped`；`cancel` 改为一律先删任务行，仅当无其它任务共享 `dest_path` 时才删文件；`recover` 启动时折叠历史重复行（已落盘 done > downloading > verifying > paused > queued > 失败，同级取最早创建），不删除已完成文件、只清理无人引用的 `.part`；`recover` 无条件 `tick()` 让遗留 `queued` 任务继续
- 行为: 同一图片连按 `D` 或同批重复提交只产生 1 条任务并复用同一 id；失败任务再次入队等价重试；取消任一重复任务不再删除共享的已完成文件；重启后历史 4 条重复任务折叠为 1 条并从 `.part` 继续；无中断任务时遗留队列也会自动开跑
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 315/315 通过（37 个文件；`downloads-queue.test.ts` 由 16 条增至 22 条）
- 遗留: 历史库中已存在但无任务行引用的 `(1)(2)` 重复文件按设计不自动删除，需人工清理；实机幂等与取消保留文件需本地桌面确认（P-19）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 46

- 任务: 用户反馈（下载目录扁平化 + 下载页每行“打开所在文件夹”），不占用 T-31
- 改动文件: `src/shared/downloads.ts`、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/ipc/downloads-input.ts`、`src/main/ipc/handlers/downloads-reveal.ts`（新增）、`src/main/ipc/registry.ts`、`src/renderer/pages/DownloadsPage.tsx`、`src/renderer/components/TaskList.tsx`、`src/renderer/components/TaskRow.tsx`、`tests/unit/downloads-template.test.ts`、`tests/unit/downloads-reveal.test.ts`（新增）、`docs/02-UX-Design.md`、`docs/03-Architecture.md`、`docs/07-Progress.md`
- 决策: DR-043——默认模板改为 `{site}/{md5}.{ext}`，紧凑回落路径同步去掉 rating；`config.json` 旧默认模板在 `parseDownloadConfig` 读取时迁移，自定义模板不变；新增 `downloads:reveal`，主进程按最终文件 → `.part` → 目录顺序打开并选中，路径只来自本地任务表
- 行为: 新下载文件直接落在 `downloads/yande/<md5>.<ext>`；下载页每行新增“打开所在文件夹”按钮，点击后资源管理器打开并选中对应文件；未完成时选中 `.part`，尚未产生文件时只打开目录
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 321/321 通过（38 个文件；新增 `downloads-reveal.test.ts` 5 条，`downloads-template.test.ts` 增加旧模板迁移用例）
- 遗留: 旧库中已有任务保持原 `dest_path`，不会自动搬迁；扁平目录与资源管理器选中行为需本地桌面确认（P-20）；历史遗留 `(1)(2)` 重复文件仍按设计不自动删除
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 47

- 任务: 用户反馈（卡片控件显隐与多选开关），T-27 视觉收敛，不占用 T-31
- 改动文件: `src/renderer/components/BadgeStack.tsx`、`src/renderer/components/PostCard.tsx`、`src/renderer/components/PostGrid.tsx`、`src/renderer/components/BatchDownloadBar.tsx`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/styles/index.css`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-039——卡片未 `hover` / `focus-within` 时隐藏右上角状态角标与多选勾选框，左上角收藏 ☆/★ 常显；多选默认关闭，批量条新增"多选/退出多选"按钮，开启后才渲染勾选框，退出、新搜索、切换"隐藏已看"均清空选中
- 行为: 静止的图墙只保留缩略图、信息条与收藏星标；悬停或键盘聚焦时显示状态角标（✓ 等）；点"多选"前卡片无勾选框，开启后悬停显示，退出即消失
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 321/321 通过（38 个文件，未改动纯函数与现有用例）
- 遗留: hover 揭示、键盘聚焦可达性与多选开关的实际观感需本地桌面确认（P-16 已补充）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 48

- 任务: 用户反馈（下载页删除单条任务 + 清空任务列表，删除前校验文件是否存在）
- 改动文件: `src/shared/downloads.ts`、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/download/queue.ts`、`src/main/ipc/downloads-input.ts`、`src/main/ipc/handlers/downloads-delete.ts`（新增）、`src/main/ipc/handlers/downloads-clear.ts`（新增）、`src/main/ipc/registry.ts`、`src/renderer/pages/DownloadsPage.tsx`、`src/renderer/pages/DownloadsPage.module.css`、`src/renderer/components/{TaskList,TaskRow,ConfirmDialog}.tsx`、`src/renderer/components/TaskRow.module.css`、`tests/unit/downloads-queue.test.ts`、`tests/unit/downloads-delete.test.ts`（新增）、`docs/03-Architecture.md`、`docs/07-Progress.md`
- 决策: DR-044——`deleteFile` 缺省时只检查文件存在性，不存在直接删记录，存在则由界面弹窗三选一；删除运行中任务先中止；共享 `dest_path` 不删文件；清空只删记录与 `.part`，保留最终文件
- 行为: 每行新增“删除”按钮；已下载文件存在时弹窗提供“删除文件和记录 / 仅删除记录 / 取消”；顶部“清空任务列表”二次确认后清空记录并保留已下载文件
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件；队列新增 5 条、handler 新增 5 条）
- 遗留: 三选项弹窗、运行中删除与清空后的磁盘行为需本地桌面确认（P-21）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 49

- 任务: 用户反馈（已收藏常显、未收藏 hover、已看 ✓ 角标移除），T-27 视觉收敛，不占用 T-31
- 改动文件: `src/renderer/components/PostCard.tsx`、`src/renderer/styles/index.css`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-045——已收藏 ★ 常显；未收藏 ☆ 只在 `hover` / `focus-within` 出现（`pointer-events` 同步禁用，键盘 Tab 聚焦仍可揭示）；`PostCard` 不再向 `BadgeStack` 传 `viewed`，已看不再渲染 ✓，仅保留缩略图变暗/降饱和
- 行为: 静止卡片只保留缩略图、信息条与已收藏的 ★；未收藏卡片悬停才出现 ☆；已看仅变暗，右上角无 ✓
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件，未改动用例）
- 遗留: hover 揭示、已收藏常显与 Tab 可达性需本地桌面确认（P-16 已更新）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 50

- 任务: 用户反馈（移除"下载全部结果"、多选入口改右键菜单且不占结果页空间），T-27 视觉与交互收敛，不占用 T-31
- 改动文件: `src/renderer/components/ContextMenu.tsx` + `ContextMenu.module.css`（新增）、`src/renderer/components/BatchDownloadBar.tsx` + `BatchDownloadBar.module.css`、`src/renderer/components/PostCard.tsx`、`src/renderer/components/PostGrid.tsx`、`src/renderer/pages/SearchPage.tsx`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-046——移除查询级"下载全部结果"按钮与对应处理；多选默认关闭，卡片右键菜单选"多选"开启；开启后批量操作以 `position: fixed` 悬浮条出现在右下（状态栏之上），不再占据结果页纵向空间；退出多选 / 新搜索 / 切换"隐藏已看"关闭菜单并清空选中
- 行为: 结果页无任何常驻批量条；右键卡片弹出"多选"菜单；开启后悬停卡片出现勾选框，右下滑出悬浮条显示已选数量/预估体积与"下载选中 / 清除选择 / 退出多选"
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件，未改动用例）
- 遗留: 右键菜单位置/关闭、悬浮条遮挡与"下载全部结果"移除后的入口发现性需本地桌面确认（P-16 已更新）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 51

- 任务: 用户反馈（开启多选后点击卡片应为选中而非打开详情），T-27 交互收敛，不占用 T-31
- 改动文件: `src/renderer/components/PostCard.tsx`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-047——多选开启时卡片主按钮（缩略图 + 信息条）点击改为切换选中，`Shift` 走连选；退出多选后恢复打开查看器；收藏按钮保持独立，不触发选中；`aria-label` 随模式切换为"选择/取消选择 #id"
- 行为: 多选期间点击卡片任意位置只取消/选择该张，不再弹出查看器；连选与滚动回收后的选中态不受影响；卡片左上角 ☆/★ 仍只切换收藏
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件，未改动用例）
- 遗留: 多选开启后点击不打开查看器、Shift 连选与收藏按钮独立可点需本地桌面确认（P-16 已更新）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 52

- 任务: 用户反馈（多选中最后点击的卡片常显收藏图标与勾选，多选态只应常显已选勾选、hover 无其它效果），T-27 视觉收敛，不占用 T-31
- 改动文件: `src/renderer/components/PostCard.tsx`、`src/renderer/styles/index.css`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-048——多选期间卡片追加 `post-card--select-mode`：收藏 ☆/★、状态角标、勾选框的 hover/focus 揭示全部归零，仅 `[data-selected='true']` 常显勾选框；未选中项 hover 不再有边框强调（`:not(.post-card--selected)` 保住选中态边框）；DR-047 的"收藏仍可独立点按"收窄为仅非多选态
- 行为: 进入多选后卡片不再显示任何收藏图标与角标，悬停也不出现；点击过的卡片移开鼠标后不再残留 ☆/★（原先由 `focus-within` 常显）；只有已选中的卡片保留勾选框与强调边框；退出多选恢复原有 hover 规则
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件，未改动用例）
- 遗留: 多选态下图标残留消失、hover 无揭示与选中边框保持需本地桌面确认（P-16 已更新）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 53

- 任务: 用户反馈（多选中最后选中的卡片仍常显收藏按钮；多选只勾选不收藏，无需收藏按钮），T-27 视觉收敛，不占用 T-31
- 改动文件: `src/renderer/components/PostCard.tsx`、`src/renderer/styles/index.css`、`docs/02-UX-Design.md`、`docs/07-Progress.md`
- 决策: DR-049——多选态直接不渲染收藏按钮（`onToggleFavorite !== undefined && !selectMode`），而不是仅靠透明度隐藏；同时修正 DR-048 未生效的根因：`.post-card:hover` / `:focus-within` 的揭示规则实为 3 个类的权重（伪类按类计），原两类选择器覆盖不了，改为 `.post-card.post-card--select-mode …` 同权重靠后覆盖
- 行为: 进入多选后卡片左上角不再出现收藏按钮（含已收藏卡片），右上角也无角标，未选中项悬停不出现勾选框；只有已选中卡片常显勾选框与强调边框；退出多选恢复收藏与 hover 规则
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 331/331 通过（39 个文件，未改动用例）
- 遗留: 多选态无收藏按钮、hover 无揭示与已选勾选常显需本地桌面确认（P-16 已更新）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 54

- 任务: 用户反馈（图片详情页对已下载图片改为“打开所在文件夹 + 重新下载”），不占用 T-31
- 改动文件: `src/shared/downloads.ts`、`src/main/ipc/downloads-input.ts`、`src/main/download/queue.ts`、`src/renderer/components/ImageViewer.tsx`、`src/renderer/components/InfoPanel.tsx`、`src/renderer/components/ImageViewer.module.css`、`tests/unit/downloads-queue.test.ts`、`docs/03-Architecture.md`、`docs/07-Progress.md`
- 决策: DR-050——查看器用 `downloads:list` 按 `site + postId + done` 判定已下载；`downloads:enqueue` 增加 `force`，跳过已下载判定、复用原任务并覆盖最终文件；D 键在已下载图片上等同重新下载
- 行为: 已下载图片的详情页不再出现“下载”，改为“打开所在文件夹”与“重新下载”；下载完成事件到达时立即切换；重新下载复用同一任务与目标路径，不产生 `(1)` 副本
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 332/332 通过（39 个文件；队列新增 force 1 条）
- 遗留: 已下载态查询、按钮切换、重下覆盖与 D 键行为需本地桌面确认（P-22）
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-04 会话 55

- 任务: 用户反馈（下载时可选择原图 / 较小 JPG），不占用 T-31
- 改动文件: `src/shared/models.ts`、`src/main/sites/moebooru.ts`、`src/shared/downloads.ts`、`src/shared/settings.ts`、`src/main/download/queue.ts`、`src/main/ipc/downloads-input.ts`、`src/main/ipc/settings-input.ts`、`src/main/ipc/registry.ts`、`src/renderer/pages/SettingsPage.tsx`、`src/renderer/components/{ImageViewer,InfoPanel}.tsx`、`src/renderer/components/ImageViewer.module.css`、`tests/unit/{downloads-queue,downloads-template,downloads-handlers,moebooru,settings}.test.ts`、`docs/{02-UX-Design,03-Architecture,07-Progress}.md`
- 决策: DR-051——站点只对 PNG 原图提供独立 JPEG 压缩版（`jpeg_url` 与 `file_url` 相同或 `jpeg_file_size` 为 0 视为无）；存在多个版本时下载按钮展开二级菜单（不做确认弹窗），单版本按钮直接下载；批量下载沿用设置页“批量默认格式”；队列按实际下载地址生成 URL/字节数/扩展名，JPG 任务不写 md5，已完成判定、复用与启动折叠加入 URL 维度
- 行为: PNG 原图帖子的“下载 / 重新下载”按钮带 `▾`，点击展开“原图 · 体积 / 较小 JPG · 体积”，选择后立即入队；点空白处或 Esc 收起菜单且不关闭查看器；选 JPG 后下载压缩版并落盘为 `.jpg`，原图仍可另行下载为 `.png`；JPG 原图帖子按钮直接下载；设置页新增“批量默认格式”
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 338/338 通过（39 个文件；新增队列 1 条、模板/纯函数 3 条、moebooru 归一化 1 条、handler 2 条，设置用例同步 `format`）
- 遗留: 二级菜单观感、体积展示、两种格式共存与批量默认格式需本地桌面确认（P-23）；JPG 任务因无独立 md5 不做完整性校验，依赖 `Content-Length` 与最终文件大小
- 下一步: T-31（错误态与空态），§6 NEXT 字段不变

### 2026-11-05 会话 56

- 任务: T-31（错误态与空态）
- 改动文件: `src/shared/error-guidance.ts`（新增）、`src/renderer/components/ErrorState.tsx`、`src/renderer/styles/index.css`、`src/renderer/pages/DownloadsPage.tsx`、`src/renderer/pages/SettingsPage.tsx`、`tests/unit/error-guidance.test.ts`（新增）、`docs/{02-UX-Design,05-Conventions,07-Progress}.md`
- 决策: DR-052——错误码→用户引导集中到 `describeErrorGuidance`（10 个 `ErrorCode` 全覆盖），`ErrorState` 统一渲染"原因 + 引导 + 错误码 + 折叠详情 + 重试"；下载页与设置页的首次读取失败改用 `Result` 信封 + `ErrorState` 重试，且下载页失败时不再同时渲染"暂无任务"空态；按 02 §2.5 约定暂不提供"打开诊断"（T-34 未实现），限流提示不新增事件通道而落在错误卡片
- 行为: 搜索/榜单/收藏沿用既有 `ErrorState` 复用了新引导行；下载页任务表读取失败显示卡片与重试，已有任务时仅显示行内错误；设置页读取失败显示卡片与重试，不渲染空白表单；五页空态文案分别区分"无搜索结果 / 该榜单暂时没有结果 / 还没有收藏 / 暂无下载任务"
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 344/344 通过（40 个文件；新增 error-guidance 6 条，覆盖全错误码、限流/CF/网络/解析/下载文案与"引导只取决于 code"）
- 遗留: 错误/空态观感、断网与 mock 429/CF 场景需本地桌面目视（P-24）；"打开诊断"与 429 退避期顶部气泡按 DR-052 暂不实现
- 下一步: T-32（打包验收），需纯净 Win11 人工环境；§6 NEXT 字段已同步

### 2026-11-05 会话 57

- 任务: T-32（打包验收）——已完成
- 改动文件: `docs/07-Progress.md`（DR-053、会话记录、§6）；重建 `release/` 产物（`pnpm build` + electron-builder，非源码改动）；恢复 `node_modules` 内 `better-sqlite3` 的 Electron ABI 二进制（非仓库文件）
- 决策: DR-053——11-03 旧产物 `app.asar` 仅 99 项、缺 `better-sqlite3`/`zod`/`@tanstack/react-virtual`，而 `out/main` 以 `externalizeDepsPlugin` 保留 `require(...)`，旧包不可用于验收；改用当前源码重建，产物为 `release/Bluu Setup 0.1.0.exe`（NSIS per-user）与 `release/Bluu 0.1.0.exe`（portable），旧名产物已删除；本机无 VS Build Tools 且 GitHub 预编译直连超时，改用 npmmirror 的 Electron ABI 130 预编译并以 `--config.npmRebuild=false` 打包
- 核查: 新 `app.asar` 971 项，含 `better-sqlite3`（37 条）、`zod`、`@tanstack/react-virtual`；`better_sqlite3.node`（1720320 字节）已解包到 `app.asar.unpacked\node_modules\better-sqlite3\build\Release\`；`productName` 为 Bluu，`nsis` per-user、`allowElevation=false`、可改目录、`deleteAppDataOnUninstall=false`
- 验证: `pnpm build` 通过（main/preload/renderer 均产出）；`pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 344/344 通过（40 个文件）
- 人工验收: 用户回报清单全部通过——纯净 Win11 x64 上 `Bluu Setup 0.1.0.exe` 免提权安装、启动、搜索→查看器→收藏→单张/批量下载→设置保存全流程、退出无残留进程、卸载无安装目录残留与自启动项
- 遗留: 应用图标未配置（使用 Electron 默认图标）、未配置代码签名（SmartScreen 有拦截提示，用户已接受并记录）；后续换机打包须先确认原生模块为 Electron ABI，否则 `@electron/rebuild` 会失败并删除二进制
- 下一步: T-33（文档同步），把 T-32 确认的产物名、依赖完整性、卸载数据口径与打包前置条件写回 02/03/06

### 2026-11-05 会话 58

- 任务: T-33（文档同步）——已完成
- 改动文件: `docs/02-UX-Design.md`、`docs/03-Architecture.md`、`docs/04-Task-Plan.md`、`docs/06-API-Contract.md`、`docs/07-Progress.md`（T-33 状态、DR-054、本记录、§6）；未改任何源码，未新增依赖
- 决策: DR-054——以当前代码为唯一事实源；已落地的设计保留并标注"当前实现"，未落地的保留为"设计目标"而非删除。02 修正外壳/预取/查看器动作/设置分组/主题默认/光斑与组件清单；03 修正技术选型、图片通道、目录树、适配器接口、迁移与表、缓存、IPC 通道、日志、构建配置、测试口径；06 补 `jpeg_url`/`jpeg_file_size` 与期榜端点并标注仅启用 yande；04 §5 逐项标注覆盖与未覆盖原因
- 核查（打包口径）: 产物 `release/Bluu Setup 0.1.0.exe` / `release/Bluu 0.1.0.exe`；`files: out/** + package.json`、`asarUnpack: '**/*.node'`、`nsis.perMachine:false`、`allowElevation:false`、`deleteAppDataOnUninstall:false`；运行时依赖 `better-sqlite3` / `zod` / `@tanstack/react-virtual` 必须进包；原生模块须 Electron ABI 130，否则需 VS Build Tools 或 npmmirror 预编译 + `--config.npmRebuild=false`
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 通过（40 个文件 / 344 条，含集成 6 条）
- 遗留: P-18 / P-23 / P-24 等人工目视项保持"待人工"；文档与实现不一致但无需改代码的项已按 DR-054 处理，未发现必须改代码才能消除的分叉
- 下一步: T-36（搜索历史，见 §6）

### 2026-11-05 会话 59

- 任务: T-36（搜索历史）——已完成
- 改动文件: 新增 `src/main/storage/migrations/006_search_history.sql`、`src/shared/search-history.ts`、`src/main/storage/search-history.ts`、`src/main/ipc/search-history-input.ts`、`src/main/ipc/handlers/search-history-{list,record,delete,clear}.ts`、`tests/unit/search-history.test.ts`、`tests/unit/search-history-handlers.test.ts`；修改 `src/main/storage/migrations/index.ts`、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/ipc/registry.ts`、`src/renderer/components/SearchBar.tsx`、`src/renderer/pages/SearchPage.tsx`、`src/renderer/styles/index.css`、`tests/unit/{db,history}.test.ts`、`docs/03-Architecture.md`、`docs/07-Progress.md`
- 决策: DR-055——迁移 006 建 `search_history`；`last_used_at` 取 `max(Date.now(), 当前最大值 + 1)`，同毫秒连续记录也能严格排序；`record`/`delete` 直接返回更新后的完整列表，避免渲染层二次 `list` 产生竞态；历史全局共享、不按站点分列
- 行为: 仅在 `runSearch` 首页成功后记录查询；输入框聚焦且为空时展示最近 50 条历史，点击整项填入并立即复用查询，单项 × 删除，顶部“清空”；空白查询不写入；记录按最近使用去重并自动截断到 50 条
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过（node + web）；`pnpm test` 364/364 通过（42 个文件；新增搜索历史 9 条、handler 11 条，`db`/`history` 迁移数断言同步为 6）
- 遗留: 历史下拉/清空观感、点击复用与 Esc 收起需本地桌面确认（P-25）；历史为全局共享，未来多站点启用后如需按站点隔离再评估
- 下一步: T-37（标签黑名单，见 §6）

### 2026-11-05 会话 60

- 任务: T-37（标签黑名单）——已完成可自动化部分；konachan 真实生效随 T-28
- 改动文件: `src/shared/content.ts`、`src/shared/models.ts`、`src/shared/settings.ts`、`src/main/ipc/settings-input.ts`、`src/main/ipc/handlers/{posts-search,posts-rankings,settings-set}.ts`、`src/main/ipc/registry.ts`、`src/renderer/pages/{SettingsPage.tsx,SettingsPage.module.css,SearchPage.tsx,RankingPage.tsx}`、`tests/unit/{content,settings,posts-search,posts-rankings}.test.ts`、`docs/02-UX-Design.md`、`docs/03-Architecture.md`、`docs/07-Progress.md`；未新增依赖
- 决策: DR-056——`ContentConfig` 扩展 `blacklist: string[]`，落盘前 trim + 小写、去重、上限 100，拒绝空串/含空白/含 `:`/以 `-` 开头的项；搜索在 R18 过滤后追加 `-tag` 并与用户显式 `-tag` 去重（大小写不敏感），追加数经 `PostPage#blacklistFiltered` 回传；榜单端点无 tags，按"先 R18 后黑名单"顺序本地过滤，计数只统计后者；`registry` 每次请求读配置，保存即生效
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 381/381 通过（42 个文件），新增内容归一化/拼接/命中、搜索黑名单、榜单本地过滤与计数归属、设置校验与落盘归一化等单测
- 遗留: konachan 两站真实生效需 T-28 后复验；黑名单编辑/保存观感、搜索与榜单提示计数需本地桌面目视（P-26）；黑名单不含收藏页过滤（04 仅要求搜索与榜单）
- 下一步: 无自动可领任务（见 §6），剩余 T-28 / T-34 / T-35 均需真实网络或发布凭据，须用户指定后再领

### 2026-11-05 会话 61

- 任务: T-28（konachan 适配 + 榜单入口）——用户指定；已完成可自动化部分，真实网络待人工复验
- 改动文件: 新增 `src/main/sites/adapters.ts`；删除 `src/main/sites/yande.ts`；修改 `src/main/ipc/handlers/{posts-search,posts-rankings,tags-suggest}.ts`、`src/main/ipc/registry.ts`、`src/shared/constants.ts`、`src/shared/sites.ts`、`src/renderer/index.html`（CSP）、`src/renderer/App.tsx`、`src/renderer/pages/{SearchPage,RankingPage}.tsx`、`tests/unit/{posts-search,posts-rankings,tags-suggest}.test.ts`、`docs/{02-UX-Design,03-Architecture,04-Task-Plan,06-API-Contract,07-Progress,09-Test-Cases}.md`；未新增依赖
- 决策: DR-057——两站共用 `moebooru.ts`，新增 `getSiteAdapter(site)` 按站点缓存单例并注入 HTTP 通道；三个 handler 改为注入 `getAdapter(site)`，`posts:rankings` 移除仅 yande 限制；搜索页/榜单页各加站点切换，切站按当前关键词/榜单参数重载；榜单标签跳搜索经 `App#searchRequest` 携带来源站点；`IMAGE_HOSTS` 与 CSP 补 `konachan.com` / `assets.konachan.com` / `files.konachan.com`；下载沿用 `post.site` 无需改动
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 383/383 通过（42 个文件；`posts-search` 新增按站点路由 1 条、`posts-rankings` 站点限制用例改为路由用例、`tags-suggest` 新增路由 1 条）
- 遗留: P-02（字段结构）与 P-04（图片 cookie）只能在真实网络下复验；P-27 覆盖切站重搜/重载、两站榜单与下载、标签跳搜索站点归属；若 konachan 预览或原图使用未列入 `IMAGE_HOSTS` 的 host，需按实测补充映射
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 需真实网络或发布凭据，须用户指定后再领

### 2026-11-05 会话 62

- 任务: 用户报障——搜索加载慢、下载提示「加入下载队列失败」；非 07 看板任务，按现场证据定位并修复
- 排查结论: ① 下载失败根因是 `config.json#downloads.destinationDir = H:\1\`，本机无 H 盘，`mkdirSync` 抛 ENOENT 被 `downloads:enqueue` 通用 catch 吞掉；② 搜索慢为网络层：curl 实测 yande `/post.json` 单次约 2.3s、`assets.yande.re` 预览单张约 2.6s，Chromium 单域并发约 6，首屏 30 张预览需十余秒；konachan 直连 403，首次搜索需 CF 挑战（06 §1 约 11s）。T-28 未引入额外请求，适配器路由为单次调用
- 改动文件: `src/main/download/queue.ts`（`mkdirSync` 兜底为 `DOWNLOAD` 可读错误）、`src/main/ipc/handlers/settings-set.ts`（保存前校验下载目录可创建）、`tests/unit/downloads-queue.test.ts`（新增目录不可用用例）、`docs/{02-UX-Design,07-Progress}.md`；未新增依赖
- 决策: DR-058——保存与入队两处都校验/兜底：保存时拦截错误目录，运行期盘符离线时入队给出可读原因，不再显示通用失败
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过；`pnpm test` 384/384 通过（42 个文件，新增 1 条目录不可用例）
- 遗留: 用户需在设置页把下载目录改到本机存在的盘（如 `D:\` 或 `E:\`）后重试；若搜索慢发生在 konachan，属首次 CF 挑战与真实网络延迟，待 T-34 诊断页可视化；P-27 两站全流程仍需人工复验
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 63

- 任务: 用户现场反馈延续——按用户明确要求「下载先检查下载路径是否有效，无效就弹出路径选择框」实现入队前目录校验；并确认搜索慢仅发生在 konachan（首次 CF 挑战约 11s，后续正常，未改代码）
- 改动文件: 新增 `src/main/download/destination.ts`；修改 `src/main/ipc/handlers/downloads-enqueue.ts`、`src/main/ipc/registry.ts`（原生目录框接线、写回配置并热更新队列）；新增 `tests/unit/download-destination.test.ts`；修改 `tests/unit/downloads-handlers.test.ts`、`docs/{02-UX-Design,03-Architecture,07-Progress,09-Test-Cases}.md`；未新增依赖
- 决策: DR-059——guard 在入参校验之后执行：默认目录（配置为空）缺失时自动 `mkdir` 后放行；自定义目录不存在或指向文件时弹 `dialog.showOpenDialog`（`openDirectory` + `createDirectory`，当前目录可用时作为 `defaultPath`）；选中后创建目录、写回 `config.json` 并由 `queue.updateConfig` 热更新再继续入队；取消返回 `DOWNLOAD`「未选择下载目录，下载未开始」且不入队；选中后保存失败返回 `CONFIG`
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 391/391 通过（43 个文件，新增 `download-destination` 6 条与入队前 guard 拦截 1 条）
- 遗留: P-28 需窗口内目视目录框与取消/选中行为；P-27 两站全流程仍需真实网络人工复验；konachan 首次搜索慢属 CF 挑战，如需可观测性由 T-34 诊断页覆盖
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 64

- 任务: 用户报障——`pnpm dev` 关闭窗口后进程不退出，需 Ctrl+C；非看板任务，按代码定位
- 排查结论: konachan 首次请求会创建隐藏 CF 挑战窗口（`network/cloudflare.ts#ensureWindow`），该窗口只在 `will-quit` 销毁；主窗口关闭后仍有窗口存活，`window-all-closed` 不触发，`app.quit()` 不执行，主进程与 `electron-vite dev` 持续等待。仅访问过 konachan 才复现，属 T-28 引入的回归；yande 单站时关窗可正常退出
- 改动文件: `src/main/index.ts`（主窗口 `closed` 时非 darwin 平台主动 `app.quit()`，并带注释说明原因）、`docs/07-Progress.md`；未新增依赖，未改 CF 通道
- 决策: DR-060——单窗口应用在 Windows/Linux 上以"关闭主窗口 = 退出应用"为准，不依赖 `window-all-closed`；`app.quit()` 会关闭隐藏 CF 窗口并走 `will-quit`（销毁通道 + 关库）；macOS 保持关窗常驻；原 `window-all-closed` 兜底保留
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 391/391 通过（43 个文件）
- 遗留: P-29 需窗口内确认关窗退出与下载中关窗行为（本执行环境 GUI 崩溃，见 P-08）；konachan 首搜慢与两站全流程仍待 P-27
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 65

- 任务: 用户现场反馈——下载前选了目录，完成后文件仍在默认目录；要求下载时目录无效弹框并同步设置，设置页改目录也要弹框且从当前可用目录打开
- 排查结论: guard 本身有效（写回配置 + `updateConfig` 在入队前完成）；文件仍在旧目录的根因是 DR-042 复用——已完成任务按 `task.url` 命中后直接跳过，或重新下载沿用旧 `destPath`。另：设置页常驻挂载，`settings:get` 只在加载时读取，guard 写回后界面不刷新
- 改动文件: `shared/ipc-contract.ts`（`settings:pick-download-dir`、`settings:destination-changed` 与相关类型）、`preload/index.ts`、`main/ipc/handlers/settings-pick-download-dir.ts`（新增）、`main/ipc/registry.ts`（注册选择框、写回后广播）、`main/download/queue.ts`（目录归属判断与已完成任务迁移）、`main/storage/downloads.ts`（`relocate`）、`renderer/pages/SettingsPage.tsx` + `.module.css`（「选择文件夹…」、订阅广播、提示）；新增 `tests/unit/settings-pick-download-dir.test.ts`，扩充队列与存储单测；02 §7.4/§7.5、03 §7、09 TC-37/38/39；未新增依赖
- 决策: DR-061（设置页选择框 + 广播同步草稿：草稿目录可用时作 `defaultPath`，空/不可用回退配置目录或默认目录；选择结果进草稿，沿用保存按钮）；DR-062（已完成任务不在当前下载目录时迁到新目录重新下载，旧文件保留；运行中/排队/暂停任务仍保持原目录，DR-040 不变）
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 398/398 通过（44 个文件，新增 `settings-pick-download-dir` 5 条、队列迁移 1 条、`relocate` 存储 1 条）
- 遗留: P-30 需窗口内确认（选择框起始目录、取消、保存生效、广播同步、迁移落点）；P-28/P-29 仍待窗口内验证
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 66

- 任务: 用户报障——删掉设置里的下载文件夹后，重新下载/普通下载均失败且不弹选择路径；非看板任务，按现场取证修复
- 排查结论: DB 中两次失败任务 `bytes_done=0`、`dest_path` 在 `C:\Users\10217\Pictures\Camera Roll\yande\`，`error` 为通用「下载失败，请重试」；两个原图 URL 经 hostmap 直连 curl 均 200 且完整下载；Electron 内用同一 `persist:yande` 会话复测 `ses.fetch` 206 + Content-Length 正常 → 失败不在网络。删掉 `Camera Roll` 后 Windows 立即重建同名"已知文件夹"（含 `desktop.ini`），`isUsableDirectory` 只判断"存在且是目录"→ guard 放行、不弹框；写盘阶段打开 `.part` 抛 `EPERM`/`ENOENT`（Electron 实测复现），被 run 的通用 catch 吞成"下载失败，请重试"（DR-063）
- 改动文件: `src/main/download/destination.ts`（`isUsableDirectory` 加可写探测）、`src/main/download/queue.ts`（`requestDestination` 选项、写盘前 `mkdirSync`、文件系统错误分类、`repairDestination` 迁移重排）、`src/main/ipc/registry.ts`（抽取 `applyDownloadDestination`、接线弹框且并发失败复用同一次选择）、`tests/unit/downloads-queue.test.ts`（新增 2 条）；02 §7.5、03 §8、09 TC-40/41、07 本行；未新增依赖
- 决策: DR-063——目录"可用"= 存在 + 是目录 + 可写；写盘时目录失效不直接落通用失败，而是弹目录选择框，选中后 `relocate` 到新目录（保留原子路径）并重排，取消才失败且文案为"下载目录不可用，请重新选择目录"；网络/HTTP 错误不弹目录框
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 400/400 通过（44 个文件，新增队列迁移重排与取消失败 2 条）
- 遗留: P-31 需窗口内确认（删目录后弹框、下载中删目录迁移、取消失败文案、网络失败不弹框）；P-28/P-29/P-30 仍待窗口内验证
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 67

- 任务: 用户要求「选择了路径就不需要再生成 `yande` 文件夹，直接把图片保存在设置的路径下」；非看板任务，按现场反馈调整默认命名模板
- 改动文件: `src/shared/downloads.ts`（`DEFAULT_DOWNLOAD_TEMPLATE` 改为 `{md5}.{ext}`、新增旧默认集合迁移、`compactDownloadPath` 去掉站点层）、`tests/unit/downloads-template.test.ts`（默认值与迁移/回落用例）、`tests/unit/downloads-queue.test.ts`（DR-062 迁移断言与 DR-063 两条用例改为平铺路径）；02 §7.3/§7.5、03 §8、09 TC-42、07 本行；未新增依赖
- 决策: DR-064——默认模板 `{md5}.{ext}`，下载文件直接平铺在设置的下载目录；`config.json` 中 DR-043 旧默认与更早多层默认在 `parseDownloadConfig` 读取时统一迁移，用户自定义模板保持原样；既有 `done` 任务仍按 DR-062 只在更换目录时迁移，旧目录已下载文件不移动、不删除
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 400/400 通过（44 个文件）
- 遗留: P-31/P-30 仍待窗口内验证（改为平铺后需确认新下载不再出现 `yande` 子目录）
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 68

- 任务: 用户报障——点击关闭 18R 后整页向上平移约半屏、顶部导航不可见、下半部分空白；非看板任务，按现场取证修复
- 改动文件: `src/renderer/components/Switch.module.css`（`.root` 增加 `position: relative`）；02 §9 与变更记录、09 TC-43 / M4 人工项、07 本行；未改业务逻辑、未新增依赖
- 决策: DR-065——隐藏 checkbox 的包含块必须是 label；设置页长内容由 `.page` 自身滚动；`body{overflow:hidden}` 不阻止聚焦引起的文档滚动，修复靠消除文档级溢出而不是重设滚动位置
- 验证: Electron 33 无窗口布局探针（`show:false` + `executeJavaScript`）对比：修复前文档 `scrollHeight 865` / `clientHeight 638`，聚焦隐藏 checkbox 后 `scrollTop 227.2`（整页被滚走）；修复后 `scrollHeight == clientHeight == 638`、`scrollTop` 保持 0，仅设置页容器滚动；`pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 400/400 通过（44 个文件）
- 遗留: P-32 需窗口内确认（关闭 R18 / Tab 聚焦开关后整页不位移、设置页内部滚动正常、其它页面无回归）；P-28/P-29/P-30/P-31 仍待窗口内验证
- 下一步: 无自动可领任务（见 §6），剩余 T-34 / T-35 须用户指定后再领

### 2026-11-05 会话 69

- 任务: T-35 自动更新（用户指定领取）。目标：检查更新、下载、重启生效；本次完成客户端可自动化部分，真实升级链路留人工验证
- 改动文件: `package.json`（新增依赖 `electron-updater@6.8.11`）、`electron-builder.yml`（`publish.provider=github`，owner `LeDonX` / repo `bluu-wallpaper`）、`src/shared/updates.ts`（新增：`UpdateState` / 进度与 notes 归一化纯函数）、`src/main/update/service.ts`（新增：状态机与 electron-updater 事件接线）、`src/shared/ipc-contract.ts`、`src/preload/index.ts`、`src/main/ipc/registry.ts`（服务实例化、`updates:status` 广播与 4 个 handler）、`src/renderer/pages/SettingsPage.tsx` + `.module.css`（「关于与更新」分组、进度条与按钮）、`tests/unit/updates.test.ts`（新增 14 条）；02 §9、03 §3/§7/§10、04 §4/§5、09 TC-44/45、07 本行；未改与任务无关的代码
- 决策: DR-066——仅 NSIS 安装版支持自动更新：`app.isPackaged=false`（pnpm dev）或存在 `PORTABLE_EXECUTABLE_DIR`（portable）时返回 `unsupported` 并给出中文原因，不抛错；`autoDownload=false`、`autoInstallOnAppQuit=true`、`allowPrerelease=false`，检查/下载/安装全部由设置页手动触发，状态经 `updates:status` 全量广播；安装调用 `quitAndInstall(false, true)`；检查或下载进行中重复点击不并发；异常只落 `error` 状态与中文提示，不阻塞其它功能
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 414/414 通过（45 个文件，新增 `updates.test.ts` 14 条）；`pnpm build` 通过（main 133.08 kB / preload 5.65 kB / renderer 411.59 kB）
- 发布测试（会话 69 后续）: 用户级 `GH_TOKEN` 已验证（`LeDonX`，仓库 push/admin=true）；`package.json` 升到 `0.1.1`，用 `pnpm exec electron-builder --win --publish always --config.npmRebuild=false` 打包并上传，GitHub Release `v0.1.1` 已从 Draft 发布为正式版，资产含 `Bluu-Setup-0.1.1.exe`、blockmap、`latest.yml`（`version: 0.1.1`），`resources/app-update.yml` 指向 `LeDonX/bluu-wallpaper`；另用当前代码打了一个 `0.1.0` 测试安装包（`release-0.1.0-test/`，已加入 .gitignore）并以 `/S` 安装到 `%LOCALAPPDATA%\Programs\Bluu`，已确认安装包内含 `updates:*` 通道与 `electron-updater`，应用已启动等待人工点击验证
- 环境限制: 本机无 Visual Studio，`pnpm add electron-updater` 重装依赖后 `better-sqlite3` 的 Electron ABI 二进制被清除，`electron-builder` 默认 `npmRebuild` 会在 node-gyp 阶段失败；已从旧 `release/win-unpacked/resources/app.asar.unpacked` 恢复二进制并使用 `--config.npmRebuild=false`，已写入 03 §10
- 遗留: TC-45 只剩窗口内点击验证——安装版 `0.1.0`（含本次更新代码）已启动，需依次点「检查更新」（应发现 v0.1.1）→「下载更新」→「重启并安装」，升级后再检查应为"已是最新版本"；断网、`pnpm dev`、portable 三种"不支持/失败"表现也需目视；未签名安装包可能触发 SmartScreen；P-28~P-32 等既有待人工项保持原状
- 下一步: 看板仅剩 T-34（诊断页），其验收依赖真实网络探测与窗口内目视，按规则停止并等用户指定（见 §6）

### 2026-11-06 会话 70

- 任务: T-34 诊断页（用户指定领取）。目标：实现 `diag:run` 与六项诊断（DNS/TCP/TLS/代理/CF/磁盘）及诊断页 UI，支持逐项建议与一键复制报告；真实网络探测与窗口观感留人工验证
- 改动文件: `src/shared/diagnostics.ts`（新增：`DiagItemId`/`DiagStatus`/`DiagItem`/`DiagReport`/`DiagRunInput`、标签、汇总、`formatDiagReport`）、`src/main/diagnostics/probes.ts`（新增：系统 DNS、TCP 443、TLS 握手探测）、`src/main/diagnostics/service.ts`（新增：六项编排与依赖注入）、`src/main/ipc/diag-input.ts`（新增：zod 入参校验）、`src/main/ipc/handlers/diag-run.ts`（新增：`Result` 信封与异常兜底）、`src/shared/ipc-contract.ts`（`diag:run` 通道与 `runDiagnostics` 契约）、`src/preload/index.ts`、`src/main/ipc/registry.ts`（服务接线与 handler 注册）、`src/renderer/pages/DiagnosticsPage.tsx` + `.module.css`（新增：站点切换、运行按钮、逐项结果、复制报告）、`src/renderer/App.tsx`（顶部导航第六项）、`tests/unit/diagnostics.test.ts`（新增 13 条）；02 §1/§1.1/§2.5/§10/§15、03 §3/§7/§9、04 §5、09 TC-46 / M5、07 本行；未改与任务无关的代码，未新增依赖
- 决策: DR-067——六项按 07 §6 验收取 DNS/TCP/TLS/代理/CF/磁盘（02 §10 原"限速"改为"磁盘"）；hostmap 命中时 TCP/TLS 直连映射 IP、TLS `servername` 用站点域名，未命中回退系统 DNS；每项独立结算（异常只标记该项并附建议），5s / 8s 超时；CF 只读 session 中 `cf_clearance`，不主动触发挑战窗口；磁盘复用 DR-063 的 `isUsableDirectory`；复制报告为纯文本 `formatDiagReport`，错误卡片暂不加跳转入口
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 427/427 通过（46 个文件，新增 `diagnostics.test.ts` 13 条，其中含 hostmap 命中/回退、DNS 空结果、TCP/TLS 异常、代理回退、CF 三态、默认目录创建、磁盘不可写与 handler 校验）
- 遗留: P-34 需窗口内确认六项真实结果、状态色/耗时/建议文案、站点切换与复制报告，并覆盖"关闭 hostmap"与"konachan 验证前后"两种场景
- 下一步: 看板无 `todo`，等待用户指定后续方向（见 §6）

### 2026-11-06 会话 71

- 任务: T-46 konachan 首访优化（用户明确指定推荐方案：启动预热 + 缩短轮询 + 加载提示）。目标：把 CF 验证等待从用户点击后移到启动阶段，缩短 cookie 轮询延迟，并在首屏明确提示，避免误判卡死
- 改动文件: `src/main/network/cloudflare.ts`（`POLL_INTERVAL_MS` 1s→400ms，新增 `prewarm()`：`ensureClearance()` + `ensurePage()`）、`src/main/network/http-site.ts`（新增 `prewarmKonachan()`，失败静默）、`src/main/index.ts`（主窗口创建后调用 `prewarmKonachan()`）、`src/renderer/pages/SearchPage.tsx`、`src/renderer/pages/RankingPage.tsx`（首屏 loading 且站点为 konachan 时追加 Cloudflare 验证提示，复用 `.state-view__description`）；02 §2.5、03 §4.3、09 TC-47 / M5、07 本行；未改无关代码，未新增依赖
- 决策: DR-068——预热而非每次点击后等待；轮询 400ms 平衡响应与 CPU；提示只在首屏 loading 出现，不做全局常驻；不伪造 `cf_clearance`、不引第三方镜像；`cf_manualVerify` 仍为独立任务
- 验证: `pnpm lint` 通过（`eslint .`，无输出）；`pnpm typecheck` 通过（node + web）；`pnpm test` 427/427 通过（46 个文件，无新增/改动用例）
- 遗留: P-35 需窗口内确认冷启动首访收益、提示文案、预热失败静默、关窗进程退出（DR-060 不回归）与有效期内不重复挑战
- 下一步: 看板无 `todo`，等待用户指定后续方向（见 §6）

### 2026-11-06 会话 73（任务规划）

- 任务: 多源壁纸接入任务拆分（用户确认 wallhaven / pexels / Bing 每日壁纸三项均可接入）。只拆分任务与登记文档，不写业务代码
- 改动文件: `docs/04-Task-Plan.md`（§1 新增 M6、§2 T-48~T-54、§3 关键路径、§7 变更记录）；`docs/07-Progress.md`（§2 新增 M6 看板、DR-070/DR-071、§4 P-37~P-39、本记录、§6 后续顺序）；未改源码、未新增依赖
- 决策: DR-070——站点抽象为 provider + `SITE_CAPABILITIES` 能力表，`Post` 对无 md5/分级/标签的站点做占位归一化，下载身份键与命名模板增加回退；DR-071——图库密钥存 `config.json#providers`、设置页掩码编辑、不进日志/错误 detail/诊断报告。补充未入 DR 的取舍：wallhaven 搜索默认 `sorting=toplist` + `topRange=1M`（榜单能力仍只保留 yande/konachan）；pexels 空查询走 `/v1/curated`，不扩展榜单入口；Bing 做成独立页面而不是并进搜索页，避免空查询语义混乱
- 验证: `pnpm lint` 失败（1 条 `src/main/ipc/registry.ts` 导入排序，属会话 72/T-47 进行中的改动，本次未触源码）；`pnpm typecheck` 通过（node + web）；`pnpm test` 424/427 通过，3 条失败均因迁移 007（`subscriptions` / `subscription_posts`）尚未同步 `tests/unit/db.test.ts` 期望表名与 `tests/unit/history.test.ts` 迁移计数，同属 T-47 范围
- 遗留: T-47（会话 72）仍为 `doing`，其 lint 导入排序与两处测试断言需由该会话收尾；P-37~P-39 需真实网络与 API key 人工验证
- 下一步: 等 T-47 与 P-36 完成后从 T-48 开始（见 §6）

### 2026-11-06 会话 74（T-47 收尾）

- 任务: T-47 关注动态收尾（会话 72 实施中断后继续）。目标：修复会话 73 记录中指出的 lint 导入排序与两条失败单测，跑通 lint / typecheck / test，并补齐 02/03/04/09/07 文档
- 改动文件: `src/main/subscriptions/service.ts`（`prepareQuery` 计算 `effectiveTags`，黑名单把正向标签全部排除时返回 `null` 跳过拉取；`refresh` 的 `checked += 1` 移到循环开头，统计"尝试检查的关注数"）；`docs/02-UX-Design.md`（§5.2 标签 chip 旁「＋关注」、§8 拆 8.1/8.2、§14.1 登记 `FollowsPanel`、§15 变更记录）；`docs/03-Architecture.md`（§3 目录树、§6.1 迁移 007、§7 6 个 `follows:*` 通道与 `follows:updated` 广播、§12 测试口径、§14）；`docs/04-Task-Plan.md`（§2 P1 新增 T-47、§7）；`docs/09-Test-Cases.md`（新增 §3.7 与 TC-48、M5 手工项）；`docs/07-Progress.md`（T-47 置 `done`、本记录、§6）；未改与收尾无关的代码，未新增依赖
- 决策: 沿用 DR-069，不新增决策编号。补充口径：`prepareQuery` 必须剔除被黑名单排除的正向标签，否则"关注标签本身命中黑名单"仍会发起请求；`checked` 语义定为"尝试检查的关注数"（含失败项），与返回 `failedTags` 对齐
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（48 个测试文件、449/449 条，exit 0，含 `subscriptions.test.ts` 14 条与 `follows-handlers.test.ts` 8 条）
- 遗留: P-36 需窗口内确认关注全流程（首次拉取已读、刷新新作品未读、双视图、启动/手动刷新、红点与计数、按条/分组清未读、查看器「＋关注」、konachan CF 通道）；P-37~P-39 仍待 M6 实施后验证
- 下一步: T-48 多源适配架构（会话 73 已登记 `doing`，DR-070），见 §6

### 2026-11-06 会话 75（T-48）

- 任务: T-48 多源适配架构。只做共享层与主进程架构，不做 UI 站点切换/入口隐藏（归 T-53），也不修改 T-47 正在改的渲染层与 IPC 契约文件
- 改动文件: `src/shared/constants.ts`（新增 `PROVIDER_SITE_IDS` / `ALL_SITE_IDS` / `AnySiteId`，`IMAGE_HOSTS` 补 wallhaven/pexels/bing 图片域）；`src/shared/sites.ts`（5 站地址与名称、`SiteCapabilities` / `SITE_CAPABILITIES` / `siteSupports`）；`src/shared/sessions.ts`、`src/main/network/sessions.ts`、`src/main/network/http.ts`（session 与 HTTP 类型扩到 `AnySiteId`）；`src/main/network/http-site.ts`（`createSessionTransport(site)` 统一普通 `ses.fetch`，仅 konachan 保留 CF 通道）；`src/main/network/proxy.ts`（代理覆盖全部站点 session）；新增 `src/main/sites/types.ts`（`SiteAdapter` 最小契约）、`src/main/sites/adapters.ts` 改返回 `SiteAdapter` 且仍只注册 booru 两站；`src/main/ipc/handlers/{posts-search,posts-rankings,tags-suggest}.ts`（按可选能力拒绝并提示）；`src/shared/downloads.ts`（`{md5}` 为空回退 `site_id`，紧凑路径同步）；`src/renderer/index.html`（CSP `img-src` 补第三方图片域）；单测 `constants` / `downloads-template` / `posts-rankings` / `tags-suggest`
- 决策: 沿用 DR-070，不新增编号。实施口径：为避开 T-47 收尾中的 `FavoritesPage`（`Record<SiteId, string>`）与 IPC 契约，`SiteId` 语义保留 booru 两站，新增 `AnySiteId` 表示 5 站全集；能力表、网络层、代理、图片域名已按全集生效，`Post.site` 与 `favorites` / `views` / `downloads` 的站点入参待 T-50/T-51/T-53 随 UI 一起扩宽；无 md5 图片的下载身份继续使用 `site:post:{id}`，`{md5}` 模板回退为 `{site}_{id}`
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（48 个测试文件、455/455 条，exit 0）
- 遗留: 第三方站点适配器与页面（T-50/T-51/T-52）、密钥设置（T-49）、能力表驱动的 UI 与站点切换（T-53）均未实现；P-37~P-39 待 M6 实施后人工验证
- 下一步: T-49 图库服务密钥设置（见 §6）

### 2026-11-06 会话 76（T-55 关注动态浏览改版）

- 任务: 按用户反馈重做关注动态的浏览布局。原「按关注分组」每个标签渲染全部作品（最多 100 条），一个标签占满一屏，找指定标签需长距离滚动。目标：时间轴按日期展示当天新增，标签页每个关注只占一行、按窗口宽度自适应，超出时提供「查看更多」就地展开
- 改动文件: `src/shared/subscriptions.ts`（新增 `SubscriptionDayGroup` 与 `buildSubscriptionDays`、`formatFollowDayLabel`，按本地自然日分组、跳过空日期、日期倒序）；`src/renderer/components/FollowsPanel.tsx`（两页签改为「时间轴 / 标签」；`useRowColumns` 用 `ResizeObserver` 按容器宽度算单行列数；日期/标签共用单行 + 行末「查看全部 / 查看更多」磁贴；`expanded` 同一时间只展开一个日期或标签；展开后就地渲染完整网格并可「收起」；查看器按分区作品列表导航）；`src/renderer/components/FollowsPanel.module.css`（`scroll / section / sectionHeader / sectionAction / row / rowGrid / moreTile` 等，移除旧的 `groups / group / grid`）；`tests/unit/subscriptions.test.ts`（新增 4 条日期分组与日期标题用例）；`docs/02-UX-Design.md`（§8.2 改为时间轴/标签、§15）；`docs/04-Task-Plan.md`（P1 新增 T-55、§7）；`docs/09-Test-Cases.md`（新增 TC-53、M5 手工项、TC-48 口径同步）；`docs/07-Progress.md`（T-55、DR-072、P-36、本记录）
- 决策: 新增 DR-072（时间轴按 `first_seen_at` 的本地日期分组、跳过空日期；每日期/每标签单行 + 宽度自适应列数 `max(1, floor((可用宽 + 12) / (200 + 12)))`；同一时间只展开一组；不改存储、IPC 与刷新服务）。未改 `storage/`、`subscriptions/service.ts`、`ipc-contract.ts`，未新增依赖
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出；期间对 `FollowsPanel.tsx` 的 import 顺序执行过一次 `eslint --fix`）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（48 个测试文件、459/459 条，exit 0）
- 遗留: P-36 增补人工确认项（时间轴按日期、无空日期、窗口缩放列数变化、「查看全部/查看更多」展开与收起、同一时间只展开一组）；P-37~P-39 仍属 M6
- 下一步: T-49 图库服务密钥设置（见 §6）

### 2026-11-06 会话 77（T-49）

- 任务: T-49 图库服务密钥设置（DR-071）
- 改动文件: 新增 `src/shared/providers.ts`（`ProvidersConfig` / 默认值 / 读取解析 / 保存前 trim / `hasProviderKey` / 密钥校验文案，空白视为未配置）；`src/shared/settings.ts`（`Settings.providers` 组、默认值、解析与 `validateSettings` 接入）；`src/main/network/hostmap.ts`（`config.json` 默认值与读取补 `providers`，避免读写时丢 key）；`src/main/ipc/settings-input.ts`（providers 组 zod 校验，缺失时补齐为空）；`src/main/ipc/handlers/settings-set.ts`（先 trim 再校验并落盘）；`src/renderer/pages/SettingsPage.tsx`（新增「图库服务」分组：两个 `type=password` 输入、已配置/未配置状态、保存反馈；副标题同步）；`tests/unit/settings.test.ts`（新增解析、校验、trim 落盘、报错不回显密钥、providers 缺失补齐共 5 条）
- 决策: 沿用 DR-071，不新增编号。密钥以明文存 `userData/config.json#providers`（本机配置文件），界面掩码显示；校验只拒绝含空白/控制字符或超长，留空合法；报错文案只含字段名，不含密钥内容；Bing 无需密钥。`config.json` 读取必须解析该组，否则任意一次设置保存都会丢失密钥
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（48 个测试文件、464/464 条，exit 0；首次运行 1 条失败为 trim 校验顺序，修正为先 trim 再校验后全绿）
- 遗留: 「未配置时站点不可选并说明原因」的站点切换 UI 归 T-53（wallhaven/pexels 尚未接入，当前不会出现在站点列表）；P-39 待 T-50/T-51 后人工验证密钥保存与重启保留
- 下一步: T-50 wallhaven 接入（见 §6）

### 2026-11-06 会话 78（T-50）

- 任务: T-50 wallhaven 接入（DR-073）
- 改动文件: 新增 `src/main/sites/wallhaven.ts`（`/api/v1/search` 查询映射、响应归一化、401/429 错误映射与缺 key CONFIG）、`tests/unit/wallhaven.test.ts`（13 条：查询串 / purity / atleast / 分页 / id 与时间归一化 / 空页 / 下载命名回退 / 缺 key / 401 / 429 / 非法 JSON）；`src/main/sites/adapters.ts`（`getSiteAdapter(AnySiteId)` 注册 wallhaven 并按 CONFIG 拒绝未接入站点、`setProviderKeySource`）；`src/main/ipc/registry.ts`（启动时注入 providers 读取）；`src/shared/{constants,models,downloads,ipc-contract}.ts`（`isSiteId` / `isAnySiteId`、`Post.site` 与收藏/已看/下载及搜索类 IPC 扩到 `AnySiteId`）；7 个 `src/main/ipc/*-input.ts`（站点枚举改用 `ALL_SITE_IDS`）；`src/main/storage/{downloads,favorites,views,history,tags}.ts` 与 `src/main/download/queue.ts`（站点参数扩宽，下载读回用 `isAnySiteId` 回落）；`src/main/ipc/handlers/{posts-search,posts-rankings,tags-suggest}.ts`（适配器注入签名扩宽）；`src/renderer/components/{FollowsPanel,ImageViewer}.tsx`（关注入口仅对 booru 站点生效）；`tests/unit/{favorites-handlers,history-handlers,tags-suggest,views-handlers}.test.ts`（断言类型同步扩宽）
- 决策: 新增 DR-073（查询映射、purity R18 映射、id base36、401/429 文案、密钥热读取）。界面站点切换与能力表入口仍按 `SITE_IDS`，多源入口收敛归 T-53
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（50 个测试文件、480/480 条，exit 0）
- 追加（同日）: 用户自备 key 后要求立即试用，提前落地 T-53 的 wallhaven 入口：`SearchPage.tsx` 站点切换增加 wallhaven（读取 `settings.providers`，未配置时置灰并提示「设置 → 图库服务」）、`SearchBar.tsx` / `download-batch.ts` 站点类型扩宽；`FavoritesPage.tsx` 增加 wallhaven 收藏 tab（关注动态仅 booru 站点，wallhaven 下禁用并回退到收藏作品页）。lint / typecheck 再次通过
- 遗留: P-37 需真实 wallhaven API key 人工验证（无 key/有效期/1080P 筛选/R18/下载/连续翻页）；P-39（Bing）随 T-52；最小分辨率筛选、pexels/bing 入口与能力表驱动切换仍归 T-53
- 下一步: T-51 pexels 接入（见 §6）

### 2026-11-06 会话 79（品牌改名 LePic）

- 任务: 品牌命名与改名（非看板任务，DR-074）
- 改动文件: `package.json`（`name=lepic`、描述）、`electron-builder.yml`（`appId=com.lepic.app`、`productName/shortcutName=LePic`）、`src/shared/{constants,diagnostics,settings}.ts`、`src/main/index.ts`（`setAppUserModelId`）、`src/main/bootstrap.ts`（数据库改用 `DB_FILE_NAME`）、`src/main/storage/legacy-profile.ts`（新增：旧目录自动迁移）、`src/main/download/destination.ts`（写盘探针前缀）、`src/renderer/index.html`（窗口标题）、`scripts/spike-sqlite.cjs`、`tests/unit/{settings,downloads,downloads-store}.test.ts`、`tests/unit/legacy-profile.test.ts`（新增 3 条）；文档 01~10 标题与产品名、`docs/index.txt`
- 决策: 新增 DR-074。产品名 **LePic**（不设中文名），源自 LeDon + picture；保留技术命名（`window.booru`、`BooruApi`、`booru://`、IPC 前缀）不跟随品牌
- 迁移: 用户确认自动迁移旧数据。`bootstrap()` 在 app ready 之前调用 `migrateLegacyProfile(appData, userData)`，把 `%APPDATA%\bluu\config.json` 复制为 `%APPDATA%\lepic\config.json`、`bluu.db` 复制为 `lepic.db`；目标已存在则跳过，不复制 `Partitions`，旧目录保留可回退
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（50 个测试文件、480/480 条，exit 0）
- 遗留: 站点 cookie / CF clearance 需在新目录重新获取；GitHub 仓库原名 `LeDonX/bluu-wallpaper`，已于 2026-11-06 改名为 `LeDonX/lepic`，`git remote origin`、`electron-builder.yml#publish.repo` 与 03 §10 配置示例均已同步；安装器与快捷方式名、`%APPDATA%\lepic` 迁移结果需本地人工确认；品牌角色与图标归 T-43 重新设计
- 下一步: T-51 pexels 接入（§6 `NEXT_TASK` 未变）

### 2026-11-06 会话 80（T-51）

- 任务: T-51 pexels 接入（DR-075）
- 改动文件: `src/main/sites/pexels.ts`（新增：查询/精选路径、归一化、署名拼接、401/429 映射、密钥热读取）、`src/main/sites/adapters.ts`（pexels 路由与密钥注入）、`src/main/ipc/handlers/posts-search.ts`（curated 站点空查询放行且跳过 R18/黑名单）、`tests/unit/pexels.test.ts`（新增 11 条）、`tests/unit/posts-search.test.ts`（新增 1 条 curated 用例）、`docs/07-Progress.md`（本记录、看板、DR-075、P-38、§6）
- 决策: 新增 DR-075。空查询对 `SITE_CAPABILITIES.curated=true` 的站点交给适配器并走 `/v1/curated`，替代 TC-06 的统一空页；pexels `md5=''`、`rating='safe'`、`score` 取 `liked`（无计数）、`createdAt=0`、`fileSize=0`；摄影师署名写入 `Post.source`（`姓名（主页URL）`），供 T-53 展示；未配置 key 不请求直接 CONFIG
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（51 个测试文件、492/492 条，exit 0）
- 遗留: P-38 需真实 pexels key 人工验证（无 key/精选/搜索/翻页/限额/下载/署名）；pexels 搜索入口与信息栏署名样式仍归 T-53；现有 `posts` 快照表不持久化 `source`，收藏页展示署名需在 T-53 前补存储（本次未改表结构）
- 下一步: T-52 Bing 每日壁纸页（§6 `NEXT_TASK`）

### 2026-11-06 会话 81（T-52）

- 任务: T-52 Bing 每日壁纸页（DR-076）
- 改动文件: 新增 `src/main/sites/bing.ts`（请求路径、日期解析、`urlbase` 变体拼接、归一化、PARSE/429 映射、搜索 CONFIG）、`src/main/ipc/daily-input.ts`（zod 站点校验）、`src/main/ipc/handlers/daily-list.ts`（能力缺失 CONFIG + Result 信封）、`src/renderer/pages/DailyPage.tsx` + `DailyPage.module.css`（8 张卡片、日期倒序、查看器复用、首次激活加载）、`tests/unit/bing.test.ts`（11 条）、`tests/unit/daily-list.test.ts`（4 条）；改 `src/shared/sites.ts`（`daily` 能力位）、`src/main/sites/{types,adapters}.ts`（`daily?()` 契约与 bing 路由）、`src/shared/ipc-contract.ts`（`daily:list` / `DailyListInput` / `listDaily`）、`src/preload/index.ts`、`src/main/ipc/registry.ts`、`src/renderer/App.tsx`（导航项 + `active` 门控）、`tests/unit/constants.test.ts`（能力表断言）；03 §5/§5.1/§7/§14 同步
- 决策: 新增 DR-076。每日壁纸独立通道 + `daily` 能力位；`id` 取 `enddate`（`YYYYMMDD` 整数），`createdAt` 为本地零点；预览 `400x240`、原图与下载 `1920x1080`；版权文案写入 `Post.source`；空 `images` 为空页，缺字段/坏 JSON 为 PARSE，429 给 Bing 文案
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（53 个测试文件、507/507 条，exit 0）
- 遗留: P-39 需真实网络人工验证（8 天顺序、图片与版权、1920x1080 落盘、断网重试、1024 宽导航与网格）；bing 收藏已写入本地库但收藏页 bing tab 仍归 T-53；`posts` 快照表不持久化 `source` 的既有问题仍同 P-38，T-53 展示署名/版权前需处理；06 契约、02 UX、09 用例归 T-54
- 下一步: T-53 多源 UI 收尾（§6 `NEXT_TASK`）

### 2026-11-06 会话 82（T-53）

- 任务: T-53 多源 UI 收尾（DR-077）
- 改动文件: `src/shared/sites.ts`（新增 `resolutionFilter` 能力位与 `sitesWithCapability`）、`src/shared/constants.ts`（新增 `isProviderSiteId`）、`src/renderer/pages/SearchPage.tsx`（能力表驱动站点 tab、第三方密钥置灰、最小分辨率下拉与 `width:>=N` 拼接、curated 空查询与翻页、切站重搜）、`src/renderer/components/SearchBar.tsx`（`suggestEnabled` 门禁与切站清理联想）、`src/renderer/pages/RankingPage.tsx`、`src/renderer/pages/FavoritesPage.tsx`（收藏 tab 改 `ALL_SITE_IDS`）、`src/renderer/components/TaskRow.tsx`（站点名走 `SITE_LABELS`）、`src/renderer/App.tsx`（每日入口按 `sitesWithCapability('daily')`）、`src/renderer/components/InfoPanel.tsx` + `ImageViewer.module.css`（pexels 标注「摄影」、来源 URL 可点）、`src/renderer/styles/index.css`（`.app-nav` 换行、`.search-resolution`）、`src/main/storage/migrations/008_posts_source.sql`（新增）与 `migrations/index.ts`、`src/main/storage/favorites.ts`（快照读写 `source`）、`tests/unit/{constants,favorites,db,history}.test.ts`
- 决策: 新增 DR-077。站点差异继续收敛到 `SITE_CAPABILITIES`，UI 不再散落站点判断；最小分辨率复用原站 `width:` 语法，wallhaven 由 `atleast` 映射、moebooru 原样透传，pexels/bing 不显示筛选；curated 站点切站自动加载精选并允许空查询翻页；收藏快照补 `source` 以保留 pexels 署名与 bing 版权
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、510/510 条，exit 0）
- 遗留: P-37 / P-38 / P-39 仍需真实网络与自备 key 人工验证；本轮新增的人工项：搜索页最小分辨率筛选与切站重搜、pexels 精选切站自动加载、收藏页 bing/pexels 分组与署名、1024 宽 7 项导航不溢出；06 契约、02 UX、03/09 同步归 T-54
- 下一步: T-54 测试与文档同步（§6 `NEXT_TASK`）

### 2026-11-06 会话 83（T-54）

- 任务: T-54 测试与文档同步（09 / 06 / 02 / 03）
- 改动文件: `docs/06-API-Contract.md`（新增 §7 wallhaven / pexels / bing 契约、§8 fixtures 清单增三站、原 §7~§9 顺延为 §8~§10、变更记录）、`docs/09-Test-Cases.md`（新增 §3.8 TC-49~TC-52、§4 新增 M6 手工清单）、`docs/02-UX-Design.md`（七页导航、能力表驱动站点 tab、密钥置灰、分辨率筛选、curated、来源字段差异、收藏 5 站、设置新增「图库服务」、导航换行）、`docs/03-Architecture.md`（目录补三站适配器 / 迁移 008 / Daily·Diagnostics 页面、`SiteId` vs `AnySiteId` 与能力表、`Post.site`、IPC 能力门禁、`settings:set` providers、CSP、§12 口径、变更记录）、`docs/07-Progress.md`；`tests/unit/{wallhaven,pexels,bing}.test.ts`（改为读取 fixtures）；新增 `fixtures/{wallhaven/search.json,pexels/search.json,bing/daily.json}`
- 决策: 三站 fixtures 为按公开接口文档结构构造的**离线样本（未实测）**，已在 06 §8 标注，取得真实 key 后替换为实测响应；单测改为直接读取 fixtures，避免内联样本与文档漂移；能力位与 06 契约表对齐（search / rankings / suggest / needsKey / curated / daily / resolutionFilter）；未改任何源码与依赖
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、510/510 条，exit 0）
- 遗留: P-36（关注动态全流程）、P-37（wallhaven 密钥/分辨率/R18/下载）、P-38（pexels 密钥/限额/署名）、P-39（Bing 接口与 1920×1080 落盘）仍需真实网络或窗口内人工验证；三站 fixtures 待实测替换
- 下一步: M6 全部任务已完成，无自动可领取任务；等待用户指定新任务，或先完成 §4 的 M6 手工清单

### 2026-11-06 会话 84（T-56）

- 任务: T-56 系统代理跟随模式（DR-078）
- 改动文件: `src/shared/proxy.ts`（`PROXY_MODES` 增 `system`、标签、`buildProxyRules` 与 `judgeProxyFallback`）、`src/main/network/proxy.ts`（按模式映射 Electron 配置、`system` 跳过探测与回退）、`src/renderer/pages/SettingsPage.tsx`（禁用地址/端口、说明文案）、`tests/unit/proxy.test.ts`（新增 3 条断言）；`docs/{02,03,04,07,09}` 同步
- 决策: 新增 DR-078。默认仍 `direct`；`system` 映射 `setProxy({mode:'system'})` 读取 Windows 系统代理（含 PAC），不生成固定规则串；`system` 下 `resolveProxy` 返回 `DIRECT` 视为系统代理关闭的正常状态，不做回退与可达性探测；HTTP/SOCKS5 保留原有规则校验、复检与回退逻辑
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、512/512 条，exit 0）
- 遗留: P-40 需窗口内验证（Clash 系统代理/规则生效、关闭系统代理不回退、代理异常退出不自动切直连、HTTP/SOCKS5 与直连无回归）；真实系统代理链路未在自动化环境验证
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-40 人工验证

### 2026-11-06 会话 85（T-57）

- 任务: T-57 慢请求期间允许切站（DR-079）
- 改动文件: `src/renderer/pages/SearchPage.tsx`（站点 tab 移除 `disabled={loading}`、`handleSiteChange` 在途请求作废分支）；`docs/{02,04,07,09}` 同步（03 架构无变更）
- 决策: 新增 DR-079。复用既有请求序号机制：切站时 `requestSeq.current += 1` 使旧响应失效，清空 `loadingRef` / `loading` 后立即按新站点重搜；保留未配置密钥的 `!ready` 置灰。不新增跨进程取消 IPC，旧请求在主进程自然超时，结果被渲染层丢弃
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、512/512 条，exit 0）
- 遗留: P-41 需窗口内验证（wallhaven 悬挂时切回 yande/konachan、旧响应不覆盖、密钥站点仍置灰）；无 React 组件测试环境，本次未新增单测
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-41 人工验证

### 2026-11-06 会话 86（窗口尺寸调整）

- 任务: 用户反馈「打开默认分辨率太大、手动缩放最小值太高」的窗口尺寸调整（非看板任务，DR-080）
- 改动文件: `src/shared/constants.ts`（`DEFAULT_WINDOW_SIZE` 1280×860 → 1200×800、`MIN_WINDOW_SIZE` 1024×720 → 800×560，新增 `WINDOW_WORK_AREA_RATIO` 与纯函数 `resolveWindowBounds`）、`src/main/index.ts`（启动时按 `screen.getPrimaryDisplay().workAreaSize` 计算宽高与最小宽高）、`tests/unit/constants.test.ts`（尺寸断言更新 + 大屏/小屏/极小屏 3 条边界用例）；`docs/{02,07}` 同步（03/04/09 无契约或任务变化）
- 决策: 新增 DR-080。默认尺寸在启动时按主屏可用区域 90% 收敛，小屏或高 DPI 下不超出屏幕；最小尺寸下调到 800×560 让用户能继续缩小；最小尺寸不超过 workArea，避免极小屏下窗口无法落位。不引入窗口尺寸持久化，不改变窗口外观与页面布局
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、515/515 条，exit 0）
- 遗留: P-42 需窗口内验证（小屏/高 DPI 启动不超出屏幕、800×560 下各页无横向滚动、大屏仍为 1200×800）；本执行环境无 GUI，未做真机观感验证
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-42 人工验证

### 2026-11-06 会话 87（窗口默认尺寸二次下调）

- 任务: 用户反馈 1200×800 仍偏大，继续下调窗口默认尺寸（沿用 DR-080，不新增编号）
- 改动文件: `src/shared/constants.ts`（`DEFAULT_WINDOW_SIZE` 1200×800 → 1080×720；最小 800×560 与 workArea 90% 收敛逻辑不变）、`tests/unit/constants.test.ts`（三处期望值同步）、`docs/02-UX-Design.md` 与 `docs/07-Progress.md`（DR-080、P-42、T-04 结论同步）
- 决策: 默认尺寸取 1080×720（3:2，较 1200×800 宽高各降 10%）；仍受 workArea 90% 上限约束，1366×768 下实际为 1080×655；未改最小尺寸与持久化策略
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（53 个测试文件、515/515 条，exit 0）
- 遗留: P-42 仍需窗口内确认（1080×720 默认观感、800×560 下无横向滚动）
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-42 人工验证

### 2026-11-06 会话 88（移除 pexels）

- 任务: 用户反馈 pexels 不再开放 API 申请，移除该站点相关功能（非看板任务，DR-084）
- 改动文件: 删除 `src/main/sites/pexels.ts`、`tests/unit/pexels.test.ts`、`fixtures/pexels/`；`src/shared/{constants,sites,providers,settings}.ts`（移除 pexels 站点/能力/key/curated）；`src/main/ipc/{settings-input,handlers/posts-search}.ts`、`src/main/sites/adapters.ts`、`src/main/network/http-site.ts`、`src/renderer/index.html`；`src/renderer/pages/{SearchPage,SettingsPage,FavoritesPage}.tsx`、`src/renderer/components/{SearchBar,InfoPanel}.tsx`；新增 `src/main/storage/migrations/009_remove_pexels.sql` 与迁移登记；`tests/unit/{constants,favorites,settings,posts-search,db,history}.test.ts`（`settings.test.ts` 的未知密钥字段改用 `unknownApiKey`）；文档 02/03/04/06/07/09 同步（09 的 TC-50 标记移除、TC-52 改为 4 站/`toplist`、M6 手工清单去掉 pexels）
- 决策: 新增 DR-084。搜索/收藏入口继续按能力表驱动，删除 pexels 后自动收敛为搜索 3 站、收藏 4 站；移除 `curated` 能力与空查询精选分支，Bing / wallhaven 的空查询热门（DR-085）保持不变；信息栏来源统一为「来源」，保留 URL 可点；迁移 009 清理本地残留，避免历史记录出现无适配器的站点
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、507/507 条，exit 0）
- 遗留: P-38（pexels 密钥/限额/署名）随站点移除而关闭；P-37 / P-39 / P-40 / P-41 / P-42 仍需真实网络或窗口内人工验证；既有本地 pexels 收藏/已看/下载记录会被迁移 009 删除
- 下一步: 看板无 doing / todo，等待用户指定新任务

### 2026-11-06 会话 89（T-58）

- 任务: T-58 空查询首页与切站切换视图（DR-085 / DR-086 / DR-087）
- 改动文件: `src/shared/sites.ts`（`SiteCapabilities.toplist`、`homeFeedFor`）、`src/main/ipc/handlers/posts-search.ts`（对 `toplist` 站点放行空查询并保留 R18 过滤）、`src/main/sites/wallhaven.ts`（空查询 `sorting=toplist&topRange=1d`）、`src/renderer/pages/SearchPage.tsx`（`feedMode`、启动首页、空查询首页、`kind:'popular'` 首页单页、切站重置到新站点首页、移除 `resultSite` 与归属提示）、`src/renderer/styles/index.css`（删除归属提示样式）、`tests/unit/{constants,wallhaven,posts-search}.test.ts`；`docs/{02,03,04,06,07,09}` 同步
- 决策: 新增 DR-085（空查询首页 / `homeFeedFor` / wallhaven toplist）；按用户反馈新增 DR-086 修订切站语义——切站按普通页面切换处理，丢弃上一站点列表并回到新站点首页，不自动重搜旧关键词，移除 `resultSite` 与归属提示，翻页/批量统一使用 `site`；实测 konachan 日榜空列表后新增 DR-087——首页改为 `popular_recent period=1d`（单页，两站实测各 40 条）
- 验证: `pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、507/507 条，exit 0）；单测覆盖 `homeFeedFor` 推导、wallhaven 空查询路径与 handler 空查询放行；接口实测：`konachan/yande popular_recent?period=1d` 各 40 条，`konachan popular_by_day` 当天仅 1 条 pending
- 遗留: P-43 需窗口内验证（启动首页、空查询切站、konachan 首页非空、切站不保留旧站内容、慢请求切站、回车按新站点搜索）
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-43 人工验证

### 2026-11-06 会话 90（T-59）

- 任务: T-59 榜单并入首页（DR-088）
- 改动文件: `src/renderer/pages/SearchPage.tsx`（`rankingKind` / `rankingDate` + refs、首页按类型/日期请求 `listRankings`、榜单控件、首页空态与计数文案）、`src/renderer/App.tsx`（导航六页、移除 `RankingPage` 与 `searchRequest`）、`src/renderer/styles/index.css`（`.search-date`）、删除 `src/renderer/pages/RankingPage.tsx` 与 `RankingPage.module.css`；文档 02/04/06/07/09 同步
- 决策: 新增 DR-088。榜单页除类型/日期外与首页完全重复，故删除独立页签；类型与日期作为首页工具条（仅具备 `rankings` 的站点显示），默认热门；提交关键词后隐藏，清空回车恢复；因榜单标签跳转入口消失，移除 App 层 `externalQuery` 与 `SearchPageProps`
- 验证: `pnpm lint` 通过（`eslint .`，exit 0）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、507/507 条，exit 0）
- 遗留: P-44 需窗口内验证（导航无榜单页签、类型/日期重载、wallhaven 无榜单控件、搜索与榜单互不干扰）；榜单类型与日期不持久化
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-44 人工验证

### 2026-11-06 会话 91（T-60）

- 任务: T-60 诊断并入设置（DR-089）
- 改动文件: `src/renderer/App.tsx`（导航五项、移除 `DiagnosticsPage` 页面）、`src/renderer/pages/SettingsPage.tsx`（末端新增「诊断」分组与副标题）、新增 `src/renderer/components/DiagnosticsPanel.tsx` 与 `DiagnosticsPanel.module.css`、删除 `src/renderer/pages/DiagnosticsPage.tsx` 与 `DiagnosticsPage.module.css`；文档 02/03/04/07/09 同步
- 决策: 新增 DR-089。诊断是低频排障入口，放在设置页与网络/下载配置邻近；页面本身无独立状态，组件化后嵌入不改变 IPC 与六项探针
- 验证: `pnpm lint` 通过（`eslint .`，exit 0）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、507/507 条，exit 0）
- 遗留: P-45 需窗口内验证（设置页诊断分组可用、导航无诊断页签、诊断只读不弹 CF）；诊断结果随设置页常驻挂载而保留
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-45 人工验证

### 2026-11-06 会话 92（T-61）

- 任务: T-61 首页翻页到底与加载条抖动修复（DR-090）
- 改动文件: `src/renderer/pages/SearchPage.tsx`（`pagingErrorRef` / `postsRef`、失败后暂停触底自动重试、手动重试解锁、合并无新增即 `hasMore=false`）、`src/renderer/components/PostGrid.tsx`（加载提示改为固定高度常驻槽位）、`src/renderer/styles/index.css`（`.post-grid__loading` 去掉 sticky、固定 44px）；文档 02/04/07/09 同步
- 决策: 新增 DR-090。追页未推进（请求失败或返回重复页）后 `hasMore` 仍为 true 是抖动根因：滚动到底的每个事件都会再请求，`loadMore` 开头清错误条、失败后再加回，底部错误条属于 flex 布局导致内容区反复伸缩；原 sticky 加载条还会覆盖末行卡片。修复为失败暂停自动重试 + 无新增即到底 + 固定高度加载槽
- 验证: `pnpm lint` 通过（`eslint .`，exit 0）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、507/507 条，exit 0）
- 遗留: P-46 需窗口内验证（日/周/月榜滚到底不再反复请求或抖动、失败时滚动不自动重试且点重试可恢复、重复页不无限加载、加载槽不改变滚动高度）；到底与失败暂停无可视文案，错误条承担重试入口
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-46 人工验证

### 2026-11-06 会话 93（T-62）

- 任务: T-62 榜单期选择与默认期（DR-091）
- 改动文件: `src/shared/rankings.ts`（`isoWeekOf` / `dateFromIsoWeek` / `isoWeeksInYear` / `defaultRankingDate` / `shiftRankingDate` / `formatRankingPeriodLabel`）、`src/renderer/pages/SearchPage.tsx`（周榜「年 + 周数」、月榜「年 + 月份」下拉，切类默认上一个完整周期，计数行期标签）、`tests/unit/rankings.test.ts`（ISO 周与默认期用例）；文档 02/04/07/09 同步
- 决策: 新增 DR-091。用户反馈日/周/月榜图片偏少，根因是把「今天」当作三种榜单的锚点，进行中的当天/本周/本月数据不完整；同时周榜应选周数、月榜应选月份。改为完整期默认 + 周数/月份选择，请求参数结构不变（周榜换算为该周周一日期）
- 验证: `pnpm lint` 通过（`eslint .`，exit 0）；`pnpm typecheck` 通过（`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`，exit 0）；`pnpm test` 通过（52 个测试文件、512/512 条，exit 0）
- 遗留: P-47 需窗口内验证（周榜/月榜下拉可用且不可选未来期、切类默认昨天/上周/上月、切换后按当前站点重载、计数行期标签正确、结果数量与站点完整期一致）；周数为 ISO 8601，站点周界若不同可能偏移一两天
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-47 人工验证

### 2026-11-06 会话 94（T-63）

- 任务: T-63 期榜返回量与翻页（DR-092）
- 改动文件: `src/shared/rankings.ts`（新增 `rankingDateRange`，`buildRankingPath` 的日/周/月改为 `/post.json?tags=date:… order:score&limit=100&page=N`）、`tests/unit/rankings.test.ts`（日/周/月路径与月末/跨周断言）、`tests/unit/moebooru.test.ts`（榜单路径断言）；文档 02/03/04/06/07/09 同步
- 决策: 新增 DR-092。经代理实测 `popular_by_day/week/month` 固定 40 条且忽略 `limit`/`page`，是「图片太少」的根因；`/post.json` 的 `date:` 单日/区间 + `order:score` 可用（日榜 83 条、周/月区间前 3 页各 100 条），且排序与原前 40 条大体一致
- 验证: `pnpm lint` / `pnpm typecheck` / `pnpm test` 结果见本轮回复；新增用例覆盖周区间归一化、月末 28/29/30/31 天与期榜缺失日期
- 遗留: P-48 需窗口内验证（期榜条数不再截断为 40、周/月可继续翻页、跨月与跨年周区间正确、R18 本地过滤仍生效）；`order:score` 与站点加权排序可能有个别位次差异
- 下一步: 看板无 doing / todo，等待用户指定新任务，或先完成 §4 的 P-36~P-48 人工验证

### 2026-11-07 会话 97（T-64，合并冲突后重编）

- 任务: T-64 查看器只加载预览图（DR-104，取代 DR-103；原记为会话 95，因上游 2026-11-20 已使用会话 95 / 96，重编为 97）
- 改动文件: `src/renderer/components/ImageViewer.tsx`（移除原图快照、原图请求键与放大触发逻辑，`originalSrc` 恒为 `null`，移除原图进度/失败提示；原图仅下载时获取）；文档 02 §5.1、07 T-64/DR-103~104/P-50 同步
- 决策: 新增 DR-104。用户进一步确认「放大也不用加载原图，只有下载时需要」；查看器只保留 sample，避免 yande 窄链路下任何大文件流量
- 验证: `pnpm lint` / `pnpm typecheck` / `pnpm test` 全绿（52 个测试文件 / 513 个用例）
- 遗留: P-50 需窗口内验证（打开/放大/切图均不加载原图、下载取原图、sample 失败提示与重试）
- 下一步: 看板 M7 待实施任务从 T-39 起，按 §6 字段领取

### 2026-11-20 会话 95（新设计方案落档，未编码）

- 任务: 按 `design/设计方案.md` + `主界面功能项.png` 与用户逐项确认结果，更新文档并拆分任务（按用户要求先不改代码）
- 改动文件: `docs/02-UX-Design.md`（§1 两层架构与亮色外壳、§2.1 工具栏、§2.2 跨列瀑布流与卡片、§2.5 空错态、§4 榜单时间控件、§5.0 覆盖式详情、§12 / §14 视觉与 token、§15 变更记录）、`docs/04-Task-Plan.md`（§1 新增 M7、§2 M7 任务表、§3 关键路径、§7 变更记录）、`docs/07-Progress.md`（§2 M7 看板、§3 DR-093 ~ DR-101、§4 P-49、§5 本记录、§6 NEXT_TASK）、`docs/10-UI-Shell-Plan.md` 顶部标注已被取代
- 决策: 新增 DR-093 ~ DR-101——亮色玻璃外壳与两套底色、光斑复用 fund-tracker 参数、五项侧栏与 1100px 自动收起、工具栏固定顺序与时间控件常显（覆盖 DR-091 默认期/周数选择）、纵向跨列瀑布流与统一间距（卡片无留白、列底参差）、纯图片卡片与宽×高/画师浮层、覆盖式详情 1s 自动隐藏、其余页白卡统一与简化插画、T-38 ~ T-45 重新定义
- 验证: 仅文档改动，未运行 lint / typecheck / test；与现有代码的差距已在 02 / 04 / 07 中列明
- 遗留: 方案待用户审阅；审阅通过后按 T-38 → T-45 实施；P-49 为新设计人工验收项
- 下一步: T-38 主题与玻璃背景（等待用户确认后开始编码）

### 2026-11-20 会话 96（T-38 主题与玻璃背景）

- 任务: T-38 主题与玻璃背景（M7，DR-093 / DR-094）
- 改动文件: `src/shared/theme.ts`（新增外观模型）、`src/shared/settings.ts`、`src/main/network/hostmap.ts`、`src/main/ipc/settings-input.ts`（`settings:set` 增 `appearance` 组，缺失补齐、非法枚举拒绝）、`src/main/index.ts`（`nativeTheme` 按配置、亮色默认）、`src/shared/constants.ts`（窗口首帧底色改亮色）、`src/renderer/theme.ts`（新增根节点属性应用）、`src/renderer/components/GlassBackground.tsx` + `.module.css`（新增）、`src/renderer/App.tsx`、`src/renderer/styles/tokens.css`（亮色默认 + 暗色保留 + 底色/光斑 token）、`src/renderer/styles/index.css`、`src/renderer/pages/SettingsPage.tsx` + `.module.css`（新增「外观」分组）、`eslint.config.mjs`（忽略 `design/**` 设计参考包）、`tests/unit/theme.test.ts`（新增 5 条）、`docs/02-UX-Design.md` §9 外观行
- 决策: 外观存于 `config.json#appearance`（`theme: light|dark`、`background: design|neutral`），旧配置缺失按亮色 + 设计稿逐项回落；切换底色即时预览并保存，失败回滚草稿与根节点属性；暗色 token 保留但单选入口 disabled 并标注「即将支持」；`GlassBackground` 为固定层、`.app-shell` 置 `z-index: 1`，三个光斑只动 `transform`、`prefers-reduced-motion` 停用；`eslint.config.mjs` 追加 `design/**` 忽略，避免设计参考包（含 `.wrangler` 缓存）中断 lint
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 53 个文件 / 518 条全部通过（新增 theme 5 条）
- 补充（用户反馈「看不到移动、也没有减少动态效果选项」）: 光斑颜色 / 位置 / 关键帧改为与 fund-tracker `login.css` 完全一致（含 120~160px 位移与 `scale(.85~1.2)`）；`AppearanceConfig` 新增 `motion`（`system` / `reduced` / `full`，默认 `system`），根节点写 `data-motion`，外观分组新增「动效」三档，选择随 `config.json#appearance` 持久化（DR-102）；lint / typecheck / test 复跑全绿
- 遗留: P-49 中 T-38 部分待窗口内验证（两套底色切换与重启保留、光斑动画与三档覆盖、暗色入口置灰）；页面白卡与工具栏归 T-39 及之后
- 下一步: T-39 应用壳层与响应式（DR-095）

### 2026-11-21 会话 98（T-65）

- 任务: T-65 查看器缩略图占位（DR-105）
- 改动文件: `src/renderer/components/ZoomLayer.tsx`（新增 `previewSrc`，`src = originalSrc ?? sampleSrc ?? previewSrc`）、`src/renderer/components/ImageViewer.tsx`（传入 `post.previewUrl`）；文档 02 §5.1、04 T-43、07 T-65/DR-105/P-51 同步
- 决策: 明确三级品质为「结果页缩略图 → 查看器 sample → 原图」，其中原图仅下载；sample 加载期间复用网格已缓存的 `previewUrl` 占位，加载失败时缩略图保留且错误提示可重试
- 验证: `pnpm lint` / `pnpm typecheck` / `pnpm test` 全绿（53 个文件 / 518 条）
- 遗留: P-51 待窗口内验证（首帧即缩略图、替换无闪烁、失败保留缩略图、缩放拖动不变）
- 下一步: 回到 §6，T-39 应用壳层与响应式

### 2026-11-21 会话 99（T-39）

- 任务: T-39 应用壳层与响应式（M7，DR-095）
- 改动文件: 新增 `src/renderer/navigation.ts`（五项菜单 + 能力表过滤）、`src/renderer/components/AppShell.tsx` + `.module.css`、`Sidebar.tsx` + `.module.css`、`TitleBar.tsx` + `.module.css`、`PageCard.tsx` + `.module.css`；改写 `src/renderer/App.tsx`（外壳挂载、侧栏记忆与 1100px 自动收起、五页包 `PageCard`）；`src/renderer/styles/tokens.css`（42px 标题栏、180 / 68 侧栏、280ms 收起动效）；`src/renderer/styles/index.css`（移除旧 `app-shell` / `app-nav` / `app-body` / `app-page`，全局提示改由 AppShell 承载）；`src/shared/constants.ts`（`SIDEBAR_AUTO_COLLAPSE_WIDTH` + `shouldAutoCollapseSidebar`）；`tests/unit/constants.test.ts`（+1 条 1100px 边界用例）
- 决策: 侧栏展开状态用渲染层 `localStorage`（`lepic.sidebar.collapsed`）记忆，不扩展 `config.json#appearance`，避免主进程 schema 与设置页草稿扩散；只在进入 < 1100px 时自动收起一次，之后仍可用标题栏开关手动展开并记忆，不反复强制收起；白卡由 `PageCard` 统一提供，页面内部留白暂保留，五页细节统一归 T-44；标题栏保留系统原生窗口按钮，`TitleBar` 只做拖拽区 + 侧栏开关（DR-095 验收未要求自绘窗口按钮）
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 53 个文件 / 519 条全部通过
- 遗留: P-49 中 T-39 部分待窗口内验证（侧栏五项与图标、展开 180 / 收起 68 的 280ms 动画、开关重启记忆、跨 1100px 自动收起、800 宽无横向滚动与白卡联动）；自绘窗口按钮、页面内部留白与空错态归后续设计收尾
- 下一步: T-40 首页工具栏（DR-096）

### 2026-11-21 会话 100（T-40）

- 任务: T-40 首页工具栏（M7，DR-096 / DR-106）
- 改动文件: `src/shared/rankings.ts`（新增 `RankingRange` / `RankingPeriod` / `weekRangeOf` / `defaultRankingPeriod` / `formatRankingPeriodLabel(period)` / `sameRankingPeriod` / `compareRankingDates`，`buildRankingPath(period, page, limit)`，移除 `defaultRankingDate` 与旧 `formatRankingPeriodLabel(kind, date)`）、`src/shared/ipc-contract.ts`（`PostsRankingsInput` 改为 `{site, period, page?}`）、`src/main/ipc/rankings-input.ts`（判别联合 zod + 周榜区间校验）、`src/main/sites/types.ts`、`src/main/sites/moebooru.ts`、`src/main/ipc/handlers/posts-rankings.ts`；新增 `src/renderer/components/HomeToolbar.tsx` / `SiteSelect.tsx` / `RankingTabs.tsx` / `TimeControl.tsx` 及四个 `.module.css`、`src/renderer/pages/SearchPage.module.css`；改写 `src/renderer/pages/SearchPage.tsx` 工具栏与计数行；测试 `tests/unit/rankings.test.ts`（重写期模型用例）、`tests/unit/moebooru.test.ts`、`tests/unit/posts-rankings.test.ts`（含周榜区间与非法区间）；文档 02 §2.1 / §4 / §14.1 / §15、03 §5 / §7 / 变更记录、06 §5 / 变更记录、07 §2 / §3 / §4 / §5 / §6
- 决策: 期榜入参合并为 `RankingPeriod`（热门无日期、日/月带 `date`、周带 `range`），周榜直接请求界面区间而非从单日反推 ISO 周，起止同日沿用 `date:<日期>`；切类默认当期（当天 / 本周一至周日 / 当月），DR-091 的上一个完整周期与周数下拉作废；工具栏四项在任何状态常显，提交关键词后点击榜单或时间即回到榜单视图（搜索框文本保留、回车重搜）；切站把期重置为热门 + 默认时间；隐藏已看移到计数行右侧；排序 / 评级 / R18 / 分辨率入口不进入工具栏，`resolutionFilter` 能力与 `queryWithResolution` 保留（`HIDDEN_MIN_RESOLUTION = 0`）；首页移除大标题，计数行改 12px
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 53 个文件 / 522 条全部通过
- 遗留: P-52 待窗口内验证（四项顺序与单行、时间控件常显与禁用、周区间纠正、切站重置、榜单点击回榜单、wallhaven 置灰、800 宽无横向滚动）；P-44 / P-47 已标记为被 P-52 取代
- 下一步: T-41 跨列瀑布流网格（DR-097）

### 2026-11-21 会话 101（T-41）

- 任务: T-41 跨列瀑布流网格（M7，DR-097 / DR-107）
- 改动文件: 新增 `src/shared/layout-metrics.ts`（`MASONRY_GAP` 14 / `MASONRY_BASE_COLUMN` 240 / 3–6 列 / 跨度 3 / 全景 2.4 / 提升上限 520 与 60%）、`src/shared/masonry.ts`（`masonryColumnCount` / `masonryColumnWidth` / `computeMasonryLayout` + skyline 与大卡规则）、`src/renderer/components/MasonryGrid.tsx`、`tests/unit/masonry.test.ts`（12 条）；`src/renderer/pages/SearchPage.tsx`（结果区 `PostGrid` → `MasonryGrid`）；`src/renderer/components/PostCard.tsx`（新增 `fill`）、`src/renderer/styles/index.css`（`.masonry-grid*` 与 `.post-card--fill`）；文档 07 §2 / §3 / §4 / §5 / §6
- 决策: 新增 DR-107——列宽等分到网格边缘；全景图放不下 3 列时按 02 §2.2「退回 1 列」且不占 2 列名额；2 列卡取每批第一张满足提升高度上限的卡片；批次边界由网格维护（追加为新批次、列表替换或缩短从 0 重算）；瀑布流卡片由槽位给定宽高、图片按原比例铺满，信息条先浮在底部不占高度（hover 浮层归 T-42）；列数变化整体重算并按首张可见卡恢复滚动；`FavoritesPage` 仍用行虚拟化 `PostGrid`，收藏时间轴归 T-44
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 54 个文件 / 534 条全部通过（新增 masonry 12 条：列数与列宽、skyline 与同高取左、等比不裁切、每批 1 张 2 列卡、2/3 列提升上限、全景退回、追加不重排、1000 项不重叠且间距 ≥14px）
- 遗留: P-53 待窗口内验证（列宽等分、无裁切与卡内留白、14px 统一间距、全景 3 列、追加不跳动、1000 项无白屏、跨列数变化滚动位置、加载槽不抖动）；P-49 的瀑布流项随 P-53 一并复验；T-42 将把信息条改成 hover 浮层
- 下一步: T-42 卡片交互与 hover 浮层（DR-098）

### 2026-11-27 会话 102（T-42）

- 任务: T-42 卡片交互与 hover 浮层（M7，DR-098 / DR-108）
- 改动文件: 新增 `src/shared/hover-meta.ts`（`postHoverMeta` 尺寸 + 首个画师）、`src/renderer/components/HoverMeta.tsx` + `HoverMeta.module.css`、`tests/unit/hover-meta.test.ts`（4 条）；`src/renderer/components/PostCard.tsx`（删除常显信息条 / rating / 评分，图片内嵌 `HoverMeta`）；`src/renderer/styles/index.css`（移除 `.post-card__meta` / `.post-card__meta-end` / `.post-card__rating*` / `.post-card--fill .post-card__meta`）；`src/renderer/pages/SearchPage.module.css`（计数行 11px → 12px）；文档 07 §2 / §3 / §4 / §5 / §6
- 决策: 新增 DR-108——尺寸文案为 `1920 × 1080`（宽高间空格），画师取首个 `type=artist` 标签原文，无画师时只显示尺寸；浮层绝对定位在图片底部渐变上、`pointer-events: none`，仅 hover / focus-within 淡入，不占卡片高度；多选态仍显示浮层（仅信息，不属于 DR-048 隐藏项）；收藏页共用 `PostCard` 同步为纯图片卡，时间轴与页壳归 T-44
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过（新增 hover-meta 4 条：尺寸格式、首个画师、无画师、空标签）；`pnpm build` 通过（CSS Modules `:global(.post-card)` 悬停规则正常编译）
- 遗留: P-54 待窗口内验证（浮层内容与位置、不改变布局、纯图片卡、★/☆ 与角标显隐、已看变暗恢复、多选与右键、收藏页纯图片卡不破版、计数 12px、加载槽不抖动）；P-49 的 hover 浮层项随 P-54 一并复验
- 下一步: T-43 覆盖式详情（DR-099）

### 2026-11-27 会话 103（T-43）

- 任务: T-43 覆盖式详情（M7，DR-099）
- 改动文件: 新增 `src/renderer/components/DetailOverlay.tsx` / `DetailInfoPanel.tsx` / `DetailQueue.tsx` / `DetailOverlay.module.css`（取代 `ImageViewer.tsx` / `InfoPanel.tsx` / `ImageViewer.module.css`，已删除旧文件）；`src/renderer/components/ZoomLayer.tsx`、`TagList.tsx`（样式模块引用改名）；`src/renderer/components/PageCard.module.css`（`position: relative` 作为覆盖定位锚点）；`src/renderer/pages/SearchPage.tsx`、`FavoritesPage.tsx`、`DailyPage.tsx`、`src/renderer/components/FollowsPanel.tsx`（导入与组件名切换）；`src/shared/viewer.ts`（新增 `DETAIL_CONTROLS_HIDE_MS` / `DETAIL_EDGE_HOTZONE` / `isNearDetailEdge`）；`tests/unit/viewer.test.ts`（+4 条）；文档 03 §文件树、07 §2 / §4 / §5 / §6
- 决策: 覆盖层由 `position: fixed` 全屏模态改为 `position: absolute` 覆盖 `PageCard` 白卡，侧栏与标题栏保持可见；顶部工具栏、信息栏、队列与箭头统一受 `data-controls` 控制，避免各自显隐导致错位；打开时无条件 1s 计时后整体淡出，指针进入四边/四角 48px 热区立即显示并取消计时，离开热区 1s 后再淡出；计时 effect 不依赖 `index`，切图不重新计时；信息栏移除「收起信息」开关（02 §5.2 已规定随面板自动隐藏）；新增底部 `DetailQueue` 只渲染当前索引前后各 4 张缩略图，点击切图并复位缩放；遮罩层保留 `Esc` / 方向键 / Space / ± / F / D 快捷键与下载、收藏、关注全部逻辑；缩略图 → sample 的三级品质不变（DR-104 / DR-105）
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 542 条全部通过（新增 4 条：四边四角热区、面板中部不唤出、自定义热区与非法输入、1s 常量）；`pnpm build` 通过（CSS Modules 与覆盖层样式正常编译）
- 遗留: P-55 待窗口内验证（白卡内覆盖、1s 一起淡出、边缘/四角唤出、切图不重新计时、队列切图、下载/收藏/关注无回归、Esc 回网格、收藏/每日/关注页覆盖范围）；P-49 的详情项随 P-55 复验
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 104（T-43 修正）

- 任务: T-43 覆盖式详情布局修正（DR-109）
- 改动文件: `src/renderer/components/DetailOverlay.module.css`（画布 `absolute inset:0`、信息栏绝对定位覆盖图片右侧、队列 `left:50%` + `translateX(-50%)`、工具栏与箭头浮层化）；`src/shared/viewer.ts`（`DETAIL_EDGE_HOTZONE` 48 → 120）；文档 02 §5.0 / §5.2、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-109——详情图片以整块白卡为基准水平垂直居中；右侧信息栏、顶部工具栏、左右箭头与底部队列全部改为覆盖在图片上层的绝对定位控件，不再占据 flex 空间；边缘唤出热区扩大到 120px，降低触发难度。显隐状态、1s 计时、切图不重新计时与快捷键逻辑不变
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 542 条全部通过
- 遗留: P-55 待窗口内验证（图片居中、队列居中、信息栏覆盖图片、120px 热区、显隐与快捷键无回归）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 105（T-43 交互修正）

- 任务: T-43 覆盖式详情交互修正（DR-110）
- 改动文件: `src/renderer/components/DetailOverlay.tsx`（删除顶部 header 与计时/热区逻辑，改为 hover 状态控制 `data-controls`）；`DetailOverlay.module.css`（删除 header / counter / zoomBadge / closeButton 样式，显隐选择器只保留信息栏与队列）；`src/shared/viewer.ts`（删除 `DETAIL_CONTROLS_HIDE_MS` / `DETAIL_EDGE_HOTZONE` / `isNearDetailEdge`）；`tests/unit/viewer.test.ts`（移除对应 4 条）；文档 02 §5.0 / §5.2、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-110——详情不再显示顶部信息条，关闭仅保留 Esc 与点击遮罩；右侧信息栏与底部队列只在鼠标悬停详情区域（整块白卡）时显示，指针移出立即隐藏；左右箭头保持常显；移除 1s 自动隐藏与 120px 边缘热区逻辑，避免残留死代码
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过
- 遗留: P-55 待窗口内验证（无顶部条、hover 显示/移出隐藏、箭头常显、图片居中与信息栏覆盖、下载 / 收藏 / 关注 / Esc 无回归）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 106（T-43 hover 触发区）

- 任务: T-43 覆盖式详情 hover 触发区修正（DR-111）
- 改动文件: `src/renderer/components/DetailOverlay.tsx`（新增 `infoZoneRef` / `queueZoneRef`、`isPointInExpandedRect` 与 `onPointerMove` 命中检测，初始 `hovered=false`）；`DetailOverlay.module.css`（新增 `infoSlot` / `queueSlot` 承载定位与命中，隐藏选择器改为槽位）；文档 02 §5.0 / §5.2、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-111——显示条件从「整块白卡 hover」收窄为「指针进入右侧信息栏或底部队列本体外扩 24px」；命中检测基于两个槽位的 `getBoundingClientRect`，任一命中两个控件一起显示；隐藏态保留布局尺寸用于命中，但 `pointer-events: none` 不阻断图片拖动；鼠标在图片中部移动不再弹出
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过；`pnpm build` 三端成功（CSS 68.06 kB）
- 遗留: P-55 待窗口内验证（鼠标移到信息栏 / 队列附近才显示、外扩 24px 容错、图片中部移动不弹出、移出立即隐藏、下载 / 收藏 / 关注 / Esc 无回归）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 107（T-43 返回按钮）

- 任务: T-43 顶部返回按钮（DR-112）
- 改动文件: `src/renderer/components/DetailOverlay.tsx`（新增 `backVisible` 状态与 `TOP_BACK_ZONE = 96`，`onPointerMove` 同时计算顶部区域，渲染圆形返回按钮）；`DetailOverlay.module.css`（新增 `.backButton` 及显隐态样式）；文档 02 §5.0、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-112——白卡顶部居中放置 36px 圆形返回按钮，指针进入顶部约 96px 区域时淡入、移出即隐藏；点击调用 `onClose`；隐藏态 `pointer-events: none`，不遮挡图片拖动与缩放；Esc 与点击遮罩仍可退出
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过；`pnpm build` 三端成功（CSS 68.82 kB）
- 遗留: P-55 待窗口内验证（按钮位置与圆形样式、顶部区域出现 / 移出隐藏、点击退出、隐藏态不挡图片操作）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 108（T-43 关闭按钮样式）

- 任务: T-43 顶部关闭按钮改为液态玻璃样式（DR-113）
- 改动文件: `src/renderer/components/DetailOverlay.tsx`（按钮内容改为 SVG `×`，`aria-label` 改为「关闭详情」）；`DetailOverlay.module.css`（`.backButton` → `.closeButton`，48px、渐变 + `backdrop-filter` 模糊与饱和、内高光、深色外轮廓与投影、hover 放大）；文档 02 §5.0、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-113——按钮从 36px 返回箭头改为 48px 液态玻璃 `×`；不依赖纯白底，叠加 1px 深色外轮廓与投影，保证白底图片上仍可辨识；显隐逻辑（顶部约 96px 区域出现、移出隐藏、点击退出）不变
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过；`pnpm build` 三端成功（CSS 69.78 kB）
- 遗留: P-55 待窗口内验证（按钮尺寸与液态玻璃质感、白色 / 深色图片上的可辨识度、hover 放大、点击退出、顶部区域显隐）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 109（T-43 翻页按钮遮挡）

- 任务: T-43 修复信息栏遮挡右侧翻页按钮（DR-114）
- 改动文件: `src/renderer/components/DetailOverlay.tsx`（新增 `nextButtonRef`，hover 命中纳入右侧箭头矩形）；`DetailOverlay.module.css`（信息栏显示时右侧箭头 `right: calc(340px + var(--space-2))`，`right` 增加过渡）；文档 02 §5.2、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-114——采用「信息栏显示时右侧箭头左移」而非抬高 z-index，避免箭头覆盖信息栏内容；同时把右侧箭头自身矩形纳入 hover 命中，防止指针移向箭头时面板收起造成箭头回弹
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过；`pnpm build` 三端成功（CSS 69.97 kB）
- 遗留: P-55 待窗口内验证（信息栏显示时右侧箭头完整可见、可点击翻页、移向箭头不闪退）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 110（T-43 信息面板重设计）

- 任务: T-43 信息面板紧凑化与操作区重排（DR-115）
- 改动文件: `src/renderer/components/DetailInfoPanel.tsx`（重写结构：摘要行、更多信息弹层、标签区、右下操作区；菜单状态合并为 `variants | details`，菜单内 Esc 只收起菜单）；`DetailOverlay.module.css`（`--detail-info-width: 260px`、`infoSlot` 宽度与右侧箭头让位共用变量；新增 `panelMain` / `summaryRow` / `detailsMenu` / `panelActions` / `iconAction` / `primaryAction`，格式菜单改向上展开；删除旧的全宽收藏 / 下载按钮样式）；文档 02 §5.2、07 §2 / §3 / §4 / §5
- 决策: 新增 DR-115——常驻信息只保留尺寸、文件大小与标签；评分 / 分级 / 上传时间 / 来源收进「更多信息」二级菜单；收藏、打开文件夹与下载固定在右下角，下载格式菜单向上展开；信息栏宽度 260px，减少对图片的遮挡
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 538 条全部通过；`pnpm build` 三端成功（CSS 70.66 kB）
- 遗留: P-55 待窗口内验证（260px 面板布局、更多信息弹层、标签滚动、右下收藏 / 打开文件夹 / 下载、格式菜单向上展开、下载进度与错误提示）
- 下一步: T-44 其余页与空错态统一（DR-100）

### 2026-11-27 会话 111（T-44 其余页与空错态统一）

- 任务: T-44 其余页与空错态统一（M7，DR-100）
- 改动文件: `src/renderer/components/EmptyState.tsx`（新增内联 SVG 空态插画，`aria-hidden`）；`src/renderer/components/ErrorState.tsx`（新增内联 SVG 错误插画）；`src/renderer/styles/tokens.css`（新增 `--text-page-title: 24px`）；`src/renderer/styles/index.css`（空 / 错态间距与插图样式、错误卡圆角 / 阴影；标签联想与搜索历史改 `radius-lg` 浮层、`primary-weak` hover、类型胶囊与等宽计数；收藏 / 搜索页主标题改用 `--text-page-title`）；`src/renderer/pages/DailyPage.module.css`（主标题 24px、卡片 `radius-lg` 与 hover 边框 / 阴影）；`src/renderer/pages/DownloadsPage.module.css`、`src/renderer/pages/SettingsPage.module.css`（主标题 24px）
- 决策: 沿用 DR-100，不新增 DR——五页白卡结构已由 T-39 的 `PageCard` 覆盖，本次只补齐页内一致性与空 / 错态；插画用内联 SVG 而非外链图片，满足「网络只走主进程」与离线可用；新增 `--text-page-title` token 统一非首页主标题 24px（02 §12），首页维持无大标题；联想与历史仅改视觉，交互（300ms 防抖、↑↓/Tab/Esc、历史选中 / 删除 / 清空）不动
- 验证: `pnpm lint` 通过（eslint 无输出告警）；`pnpm typecheck` 通过（node + web 两个 tsconfig 均无错误）；`pnpm test` 55 个文件 / 538 条全部通过
- 遗留: P-49 待窗口内人工验证（五页白卡与留白一致、空 / 错态插画显示正常、联想下拉与搜索历史新样式、各页主标题 24px）；`state-view` 加载态未加插画，保持原样
- 下一步: T-45 收尾与文档同步（token / 组件清单回写、09 用例）

### 2026-11-27 会话 112（T-45 收尾与文档同步）

- 任务: T-45 收尾与文档同步（M7，DR-101）
- 改动文件: `docs/02-UX-Design.md`（§12 视觉规范按 `tokens.css` 核对：字号 11/13/15/18/24、间距 4/8/12/16/24、白卡圆角 22px、侧栏收起 68px、两套底色渐变与光斑 rgba；§14.1 补登 `PostGrid`（收藏页保留）、`ImageProgress`、`DiagnosticsPanel`，修正「`PostGrid` 被取代 / `ImageViewer`、`InfoPanel` 已移除」旧表述；§14.2 token 表按实现重写并补 `text-page-title`、`muted`；§15 增本次变更记录）；`docs/09-Test-Cases.md`（新增 §3.9 TC-54~TC-60 覆盖外观模型 / 壳层 / 工具栏 / 瀑布流 / 卡片浮层 / 覆盖式详情 / 五页白卡与空错态；§4 新增 M7 人工验收清单）；`docs/07-Progress.md`（本记录与 §6）
- 决策: 沿用 DR-101，不新增 DR——本次为纯文档同步，未改业务代码；token 以 `src/renderer/styles/tokens.css` 实现值为准回写，避免文档与代码继续漂移；明确 `PostGrid` 仍服务收藏页纵向时间轴、`MasonryGrid` 仅用于首页搜索结果，组件清单同步补登遗漏项；M7 验收拆为单测可覆盖部分（`theme` / `masonry` / `hover-meta`）与窗口内人工部分（P-49~P-55）
- 验证: `pnpm lint` 通过（eslint 无输出告警）；`pnpm typecheck` 通过（node + web 两个 tsconfig 均无错误）；`pnpm test` 55 个文件 / 538 条全部通过
- 遗留: 仅剩人工验收——P-49（外观 / 壳层 / 五页白卡）、P-52（首页工具栏）、P-53（瀑布流）、P-54（卡片浮层）、P-55（覆盖式详情）；与设计图逐屏比对需在窗口内完成，接受的差异应回登 02 / 07
- 下一步: M7 已全部完成，无自动可领任务；等待人工验收或用户指定新任务

### 2026-11-27 会话 113（T-66 每日壁纸铺满布局）

- 任务: T-66 每日壁纸铺满布局（用户指定：8 张壁纸按窗口大小铺满、不留空白）
- 改动文件: `src/renderer/pages/DailyPage.module.css`（`.content` 移除滚动；`.grid` 改为固定 4×2、行列 `1fr`、`flex: 1`；`.card` 与 `.cardOpen` 改纵向 flex 自适应；`.cardImage` 取消 `aspect-ratio` 改为填充；`.cardMeta` 收紧为 `space-2` 纵向间距；`.cardCopyright` 改单行；删除 `.subtitle`）；`src/renderer/pages/DailyPage.tsx`（移除「Bing 每日壁纸 · 最近 8 天，按日期倒序」副标题与其外层包裹）；`docs/02-UX-Design.md`（§1 页面表、§14.1、§15）；`docs/04-Task-Plan.md`（P1 增 T-66）；`docs/07-Progress.md`（本记录、看板、DR-116、P-56、§6）
- 决策: 新增 DR-116。先用 PowerShell 探测官方接口确认无法取整月（`idx=0` 返回 8 天，`idx=8/16/24/31` 均返回同一批最旧 8 天，`n=31` 仍为 8 张），因此不做「最近一个月」与月份选择；布局改为 4×2 满铺，图片按格裁切填充
- 验证: 接口探测如上；`pnpm lint` 通过（`eslint .`，exit 0，无输出）；`pnpm typecheck` 通过（node + web，exit 0）；`pnpm test` 通过（55 个测试文件、538/538 条，exit 0）
- 遗留: P-56 待窗口内验证（1080×720 与 800×560 铺满效果、无滚动条、裁切比例、日期 / 版权单行不溢出、详情与下载无回归）
- 下一步: 无自动可领任务，等待人工验收或用户指定新任务

---

### 会话 114 · 2026-11-27

- 任务：T-67 原生半透明毛玻璃窗口（用户指定）。
- 改动：`src/main/index.ts` 透明窗口与 Acrylic 材质；`src/shared/constants.ts` 透明首帧底色；`src/renderer/styles/index.css` 根背景透明；`src/renderer/components/GlassBackground.module.css` 半透明底色与背景模糊。保留其他已有修改。
- 决策：DR-117；移除类型不合法的 `vibrancy: 'acrylic'`，采用 `backgroundMaterial`。
- 验证：主进程 tsc exit 0；测试 55 文件、538 项通过；全量 lint exit 1（17 处其他组件导入/导出排序）；全量 typecheck exit 2（DatePicker.tsx:20 的 year/month 可能 undefined）。本次 TS 文件 ESLint 无错误；CSS 未配置 ESLint，不计作通过。
- 遗留：T-67 blocked；P-57 为重启 Electron 后验证桌面透色与模糊、拖动/缩放/最大化、主题切换及白卡可读性，尚未实际验证。
- 下一步：先处理全量校验阻断，再完成窗口人工验收，不宣称实际效果已通过。

### 会话 115 · 2026-11-27

- 任务：T-67 用户补充要求：四角圆角，半透明毛玻璃保留原有渐变与动态圆形。
- 决策：DR-118；Windows 使用 setShape 裁切原生 Acrylic，普通窗口 22px 圆角，最大化/全屏为矩形；渲染层同步裁切。
- 改动：`src/main/index.ts`、`src/renderer/components/AppShell.tsx`、`src/renderer/styles/index.css`、`src/renderer/styles/tokens.css`、`src/renderer/components/GlassBackground.module.css`。两套原有渐变均保留原色与方向，透明度 68%；三个光斑参数与动画未改。
- 验证：依次运行 pnpm lint（exit 1：原有 17 处导入/导出排序错误）、pnpm typecheck（exit 2：DatePicker.tsx:20 的 year/month 可能 undefined）、pnpm test（exit 0：55 文件、538 项通过）；另 pnpm build exit 0。完整原始日志位于系统临时目录 lepic-{lint,typecheck,test,build}115.log。本次修改文件未出现在 lint/typecheck 错误中。
- 遗留：T-67 blocked；P-57 待重启 Electron 人工确认桌面模糊、四角、缩放/最大化还原、渐变主题切换和光斑动画；不宣称 UI 实测通过。

### 会话 116 · 2026-11-30

- 任务：T-67 修正圆角弧度并去除直角方块背景（用户反馈参考图二）。
- 决策：DR-119；确认 Windows 下透明窗口按矩形合成，`setShape` 无法裁切 Acrylic，改为非透明无边框窗口交给 DWM 原生圆角。
- 改动：`src/main/index.ts`（移除 transparent / setShape，启用 roundedCorners，保留 backgroundMaterial: acrylic）、`src/renderer/styles/tokens.css`（新增 `--radius-window: 8px`）、`src/renderer/styles/index.css`（根层裁切改用窗口圆角，最大化置 0）、`src/renderer/components/GlassBackground.module.css`（根层同步圆角）。渐变与光斑未改。
- 验证：`pnpm dev` 启动真实窗口并截图，左上 / 右上 / 左下角均为贴合窗口的 8px 圆角，无直角方块与方形材质残留；`npx tsc --noEmit -p tsconfig.node.json` exit 0；`pnpm test` exit 0（55 文件 / 538 项）；`pnpm lint` exit 1（仓库既有 17 处导入排序）、`pnpm typecheck` exit 2（DatePicker.tsx:20 既有错误），本次改动文件不在报错列表中。
- 遗留：T-67 blocked（仅因仓库既有 lint / typecheck 阻断）；P-57 中桌面模糊强度、最大化还原、主题切换与光斑动画仍待人工复验。

### 会话 118 · 2026-11-30

- 任务：用户指定取消内容区纯白面板，代码完成；全量验收仍受仓库既有 lint / typecheck 错误阻断，窗口观感待确认。
- 决策：DR-121；共享 PageCard 容器改为透明，移除面板边框、圆角及阴影，保留布局、内容与页面状态，使内容直接呈现在窗口毛玻璃渐变背景上。
- 验证：依次运行 `pnpm lint` exit 1（既有 17 处导入 / 导出排序错误）、`pnpm typecheck` exit 2（既有 DatePicker.tsx:20 的 year / month 可能 undefined）、`pnpm test` exit 0（55 文件 / 538 项通过）。完整原始输出保存于系统临时目录 `booru-panel-{lint,typecheck,test}.log`。","} DUMMY

### 会话 117 · 2026-11-30

- 任务：T-68 视频参考流动渐变背景（用户指定），blocked（代码完成；全量检查存在原有阻断，窗口观感待确认）。
- 决策：DR-120；依据 `ex/Camera_xhs_1796027269987.mp4` 的 01:19–01:30，背景调整为紫 / 粉 / 蓝 / 橙四个模糊色块、约 20 秒不同轨迹循环与 3% 静态噪点。沿用现有玻璃外壳、主题预设及减少动态效果配置，不引入依赖。
- 改动：`src/renderer/components/GlassBackground.tsx`、`src/renderer/components/GlassBackground.module.css`、`src/renderer/styles/tokens.css`；两套底色预设沿用原有透明度。
- 验证：依次执行 `pnpm lint` exit 1（既有 17 处导入 / 导出排序错误）、`pnpm typecheck` exit 2（既有 DatePicker.tsx:20 的 year / month 可能 undefined）、`pnpm test` exit 0（55 文件 / 538 项通过）。`pnpm exec eslint src/renderer/components/GlassBackground.tsx` exit 0。完整原始输出保存至系统临时目录 `booru-gradient-{lint,typecheck,test}.log`。
- 遗留：实际窗口视觉尚未验收；需要确认四色慢速流动、循环连续、噪点轻微、减少动态效果时静止，以及页面内容可读性。既有全量检查失败项不属于本任务，未修改。
- 下一步：T-68 窗口人工确认与既有校验阻断清理；T-67 原验收项继续保留。

### 会话 119 · 2026-12-01

- 任务：T-68 补充（用户反馈「背景灰蒙蒙」）：在保留 Acrylic 透桌面的前提下做去灰调优；blocked（代码完成，窗口观感待确认；全量 lint 仍有既有阻断）。
- 决策：DR-122；定位到灰色来自四层叠加——Acrylic 灰白 tint 透过 32% 半透明渐变、页内二次 `backdrop-filter` 模糊压色、四个互补色光斑大面积重叠互相中和、3% 灰度噪点。按用户选择「保留透桌面，只做去灰」，只提高颜色层覆盖率与光斑浓度，不改窗口材质与光斑几何，也不改 3% 噪点。
- 改动：`src/renderer/styles/tokens.css`（设计稿渐变四处颜色 0.68 → 0.82、中性预设同步 0.82；四个光斑 alpha 0.48 / 0.44 / 0.42 / 0.42 → 0.58 / 0.54 / 0.52 / 0.52）；`src/renderer/components/GlassBackground.module.css`（移除根层 `backdrop-filter: blur(28px) saturate(125%)` 与 `-webkit-` 前缀、光斑 `opacity` .78 → .82，补 DR-122 注释）。
- 验证：`pnpm lint` exit 1（16 处既有错误：`liquid-glass-bg.js` no-undef + 15 处 simple-import-sort，均不在本次改动文件中）；`pnpm typecheck` exit 0；`pnpm test` exit 0（55 文件 / 538 项通过）。
- 遗留：实际窗口观感待人工确认（粉紫蓝是否明显、仍能看见桌面模糊、光斑与动效无回归）；P-57 保留。
- 下一步：窗口内观感确认；清理仓库既有 lint 阻断后再复跑全量校验。

### 会话 120 · 2026-12-01

- 任务：T-68 三次调整（用户反馈「要做到干净通透的毛玻璃，现在不通透、发灰、圆形色块发暗」）；blocked（代码完成，需重启窗口确认观感）。
- 排查：启动真实窗口逐层截图取证——`backgroundMaterial: 'acrylic'` 下把渐变与光斑临时置 0（纯系统材质）后采样到整窗中性灰 `#949494`，说明 Acrylic 对深色壁纸做了亮度混合，灰罩来自系统材质本身；叠加 82% 不透明渐变后桌面完全不可见，即「不通透」。
- 决策：DR-123 取代 DR-122。放弃系统 Acrylic，改为透明窗口 + 渲染层自绘薄白玻璃；噪点层删除（薄玻璃下可见杂点，与「干净」冲突）；光斑 alpha 略降避免过饱和。
- 改动：`src/main/index.ts`（去掉 `backgroundMaterial` 与 `roundedCorners`，`transparent: true`）；`GlassBackground.tsx`（删除噪点 SVG 与 `useId`）；`GlassBackground.module.css`（根层薄白玻璃 + `backdrop-filter: blur(28px) saturate(130%)`、删除 `.noise`）；`tokens.css`（设计稿 `rgba(255,255,255,0.66) → rgba(243,246,255,0.58)`、中性预设暖白 0.66 / 0.60、光斑 alpha 0.50 / 0.46 / 0.44 / 0.44）。
- 验证：`pnpm typecheck` exit 0；`pnpm test` exit 0（55 文件 / 538 项）；`pnpm lint` 沿用会话 119 的 16 处既有错误，本次未新增（改动文件为 CSS 与注释）。
- 遗留：主进程改动需重启 dev 才生效；重启后需确认桌面可透出、无灰罩、文字与白卡清晰，以及透明窗口下的圆角、拖动与最大化是否正常（失去 DWM 窗口阴影与原生桌面模糊）。
- 下一步：重启窗口人工确认；若「无模糊」不可接受，再评估回到 Acrylic + 更薄彩色层的折中方案。

### 会话 121 · 2026-12-01

- 任务：T-68 定稿（用户反馈「这样太透，之前彩色通透那版效果好」）；blocked（代码完成，需重启窗口确认）。
- 决策：DR-124 取代 DR-123 / DR-122；恢复 Acrylic + 系统圆角，渐变回到 30% 的四色薄底，光斑恢复高饱和 alpha（0.58 / 0.54 / 0.52 / 0.52），去掉根层 `backdrop-filter`，噪点层保持移除。
- 改动：`src/main/index.ts`（恢复 `roundedCorners` / `backgroundMaterial: 'acrylic'`，移除 `transparent`）；`src/renderer/styles/tokens.css`（渐变四段 0.30、光斑 alpha 恢复、中性预设 0.40）；`GlassBackground.module.css`（删除 `backdrop-filter`）。
- 验证：`pnpm typecheck` exit 0；`pnpm test` exit 0（55 文件 / 538 项）。
- 遗留：主进程改动需重启 dev；重启后确认彩色通透观感、灰罩被光斑盖住、文字与白卡清晰。
- 下一步：重启窗口人工确认后置 done。

### 会话 122 · 2026-12-01

- 任务：窗口按钮尺寸与位置微调（用户反馈右上角按钮偏小、上下与右侧间距不一致）。
- 决策：DR-125；按钮 32×30 → 40×32、图标 14 → 16、间距 2 → 4；标题栏用 `margin-right: -16px` + `padding-right: 5px` 抵消外壳内边距，使上边距与右边距同为 5px。
- 改动：`src/renderer/components/TitleBar.module.css`、`TitleBar.tsx`。
- 验证：`pnpm typecheck` exit 0；`pnpm test` exit 0（55 文件 / 538 项）；真实窗口截图确认三个按钮右上角贴齐、上下与右侧留白一致。
- 遗留：若仍觉得偏小，可再放大到 46×32（docs/10 历史规格）。
- 下一步：确认观感后收尾。

### 会话 123 · 2026-12-01

- 任务：去掉窗口灰色边框（用户反馈「窗口有个灰色的边框」）。
- 排查：DPI 感知截图逐像素采样，四边最外层均为 1px 灰色（左 170 / 上 178 / 右 175 / 下 146）；先移除渲染层 `clip-path` + 圆角后采样，灰线原样存在 → 排除 CSS，判定为 Windows 11 系统窗口边框（系统深色模式下偏灰）。
- 决策：DR-126；用 `DwmSetWindowAttribute(DWMWA_BORDER_COLOR = DWMWA_COLOR_NONE)` 关闭系统边框；Electron 无对应 API，通过一次隐藏 PowerShell P/Invoke 调用，失败自动回退。验证阶段临时改动的 `clip-path` / 圆角已回滚。
- 改动：`src/main/index.ts`（新增 `removeNativeWindowBorder` 并在窗口创建后调用）。
- 验证：手动对运行中窗口调用同一 API 返回 rc=0，四边灰色细线消失；`pnpm typecheck` exit 0；`pnpm test` 538 项通过；`pnpm lint` 仍为 16 处既有错误，本次文件无新增。
- 遗留：需重启窗口让主进程改动生效；PowerShell 被策略禁用时边框会保留（不影响功能）。
- 下一步：重启确认后置 done。

### 会话 124 · 2026-12-01

- 任务：增加玻璃边缘高光，强化「玻璃面板」质感（用户提议）。
- 决策：DR-127；用 `::after` 叠层加顶部 1px 亮线、左右微弱内反光、底部极淡暗线，`border-radius: inherit` 跟随窗口圆角。
- 改动：`src/renderer/components/GlassBackground.module.css`。
- 验证：真实窗口采样顶部最外层 `244,242,252`（内层玻璃 `207,196,243`），左上角放大图确认高光沿圆角连贯、无生硬白边；`pnpm typecheck` exit 0；`pnpm test` 538 项通过。
- 遗留：观感微调（亮度 / 是否加底部反射）待用户确认。
- 下一步：确认后收尾。

### 会话 125 · 2026-12-01

- 任务：最大化 / 全屏时不显示玻璃高光边缘（用户反馈）。
- 决策：DR-128；复用 `AppShell` 已写入的 `data-window-maximized`（最大化或全屏时为 true），在 CSS Module 内用 `:global()` 选择器让 `.root::after` 在该状态下 `display: none`。
- 改动：`src/renderer/components/GlassBackground.module.css`。
- 验证：`pnpm typecheck` exit 0；`pnpm test` 538 项通过；状态来源与 `--radius-window` 圆角共用同一个 `data-window-maximized`，最大化 / 全屏时 `::after` 不渲染。
- 遗留：无。
- 下一步：确认后收尾。

### 会话 126 · 2026-12-01

- 任务：系统深色主题下减弱玻璃高光（用户反馈顶部高光过于显眼）。
- 决策：DR-129；`WindowState` 新增 `systemDark`，主进程启动时用「临时切 `themeSource='system'` 读取再还原」拿到系统深色偏好，渲染层写 `data-system-dark`，该状态下高光整体减弱约一半。
- 改动：`src/shared/ipc-contract.ts`、`src/main/index.ts`、`src/renderer/components/AppShell.tsx`、`src/renderer/components/GlassBackground.module.css`。
- 验证：独立 Electron 脚本实测 `themeSource='system'` 时 `shouldUseDarkColors=true`、还原 light 后为 false，读取方式可靠；`pnpm typecheck` exit 0；`pnpm test` 538 项通过。
- 遗留：运行中切换系统主题需重启应用才生效（启动时读取一次）。
- 下一步：重启确认深色系统下高光观感。

### 会话 127 · 2026-12-01

- 任务：去掉应用启动时调用 PowerShell 的行为（用户反馈电脑管家每次启动都告警，问是否必须）。
- 排查：全仓库仅 `src/main/index.ts#removeNativeWindowBorder` 一处 `spawn('powershell.exe')`，用途为 DR-126 去除 Win11 1px 系统边框，与产品功能无关。
- 决策：DR-130；改用 koffi 3.4.0 在进程内加载 `dwmapi.dll` 并调用 `DwmSetWindowAttribute`，去边框效果与失败回退行为保持不变，主进程不再引用 `node:child_process`。
- 改动：`src/main/index.ts`、`package.json`（新增 koffi）、`pnpm-lock.yaml`、`pnpm-workspace.yaml`（`allowBuilds.koffi: true`，pnpm 自动追加 21 条 minimumReleaseAgeExclude）。
- 验证：`tsc --noEmit`（node / web）exit 0；`vitest run` 55 个文件 / 538 项全部通过；`eslint .` 仍为 16 处既有错误（本次改动文件无新增）；`electron-vite build` 成功，产物 `out/main/index.js` 中 koffi 为外部依赖、无 powershell 残留；Electron 33.4.11 运行时 `require('koffi')` 与 `load('dwmapi.dll')` 正常；`electron-builder --win --dir --config.npmRebuild=false` exit 0，`app.asar` 内含 koffi 与 `@koromix/koffi-win32-x64`，`app.asar.unpacked` 内有 1.3MB `koffi.node`。
- 遗留：直接 `electron-builder --dir` 在本机因 better-sqlite3 触发 node-gyp 重编（缺少 Visual Studio）失败，属既有环境问题；该次重编同时删除了 better-sqlite3 原有 `.node`，导致 `pnpm dev` 弹「数据库初始化失败 / Could not locate the bindings file」，已用 `prebuild-install`（runtime=electron、target=33.4.11、ABI v130）重新下载并恢复到 `build/Release/better_sqlite3.node`，`Electron` 下建库查询复验通过；`release/win-unpacked` 为跳过重编的验证产物。
- 下一步：重启应用确认电脑管家不再告警、窗口四边仍无灰线。

### 会话 128 · 2026-12-01

- 任务：按用户确认的方案在打包配置中关闭原生模块自动重编。
- 决策：DR-131；`electron-builder.yml` 增加 `npmRebuild: false`，打包不再触发 `@electron/rebuild` / node-gyp。
- 改动：`electron-builder.yml`。
- 验证：`electron-builder --win --dir` exit 0，日志为 `skipped dependencies rebuild reason=npmRebuild is set to false`；`node_modules` 内 `better_sqlite3.node` 保留（1.72MB），Electron 下建库查询通过；产物 `app.asar.unpacked` 同时包含 `better_sqlite3.node` 与 `koffi.node`。
- 遗留：全新环境（清空 `node_modules`）首次打包前需先用 `prebuild-install`（runtime=electron、target=33.4.11）准备 ABI v130 的 `better_sqlite3.node`，否则产物会带入 Node ABI 版本。
- 下一步：无。

### 会话 129 · 2026-12-01

- 任务：修复 `pnpm dist` 打包报错（用户反馈 packaging 阶段 `connect ETIMEDOUT 20.6.7.17:443`）。
- 排查：直连 GitHub 下载 Electron 33.4.11 二进制超时；本机 `%LOCALAPPDATA%\electron\Cache` 仅有 v40.4.0，无 33.4.11；npmmirror 镜像 HEAD 请求返回 200。
- 决策：DR-132；`electron-builder.yml` 增加 `electronDownload.mirror` 指向 npmmirror。
- 改动：`electron-builder.yml`。
- 验证：`pnpm dist` exit 0，成功产出 `release/LePic Setup 0.2.1.exe`（87.7MB）与 `release/LePic 0.2.1.exe`（80.3MB）；NSIS 与 portable 均构建完成；GitHub 发布因当前提交不是 tag 被跳过（预期行为）。
- 遗留：未配置代码签名证书（沿用现状）；如需自动发布需打 tag 并配置 GH_TOKEN。
- 下一步：无。

### 会话 130 · 2026-12-01

- 任务：修复安装包 / 免安装版打开只有空白窗口（用户反馈）。
- 排查：`app.asar` 内缺少 `out/renderer`；本地 `out` 仅有 `main` 与 `preload`。原因是 `electron-vite dev` 不产出 renderer 且会覆盖上一次 build 结果，而 `dist` 脚本原为 `electron-builder --win`，不含构建步骤，先 `pnpm dev` 再 `pnpm dist` 就会打出没有页面的包。
- 决策：DR-133；`pnpm dist` 改为 `pnpm build && electron-builder --win`。
- 改动：`package.json`（`dist` 脚本）。
- 验证：`pnpm dist` exit 0；`app.asar` 内含 `\out\renderer\index.html` 与 `index-*.js` / `index-*.css`；`release\win-unpacked\LePic.exe` 启动后主窗口存在、进程存活，`--enable-logging` 临时日志无 ERROR / ERR_FILE 记录。
- 遗留：用户此前已安装的白屏 0.2.1 版本需用新产物重新安装或替换 portable。
- 下一步：用户打开新产物确认界面正常。

### 会话 131 · 2026-12-02

- 任务：T-69 图库视觉规范与浏览动效，已集成，状态为 blocked。
- 决策：DR-134 参考视频的液态玻璃折射与墨水扩散章节，使用统一玻璃面板、本地线性图标、420 / 300 ms 开合与常显详情工具。DR-135 依据窄窗截图修正瀑布流可用宽度。
- 改动：`docs/11-Visual-System.md`、`docs/07-Progress.md`；渲染层的 `App`、`PageCard`、`Sidebar`、`PostCard`、`PostGrid`、`MasonryGrid`、`SearchBar`、`DetailOverlay`、`DetailInfoPanel`、`FollowsPanel`、`detail-transition`、`ui/{Icon,Controls,Select,DatePicker}`、`pages/{SearchPage,FavoritesPage,DailyPage}`、`styles/{tokens,index}.css`。
- 验证：依次执行 `pnpm lint` exit 1（7 处既有错误，均在本轮未改文件中）、`pnpm typecheck` exit 0、`pnpm test` exit 0（55 文件 / 538 项通过）；`pnpm build` exit 0。离线 Electron 截图与断言验证 1080×720 和 800×560、卡片上浮与扫光、开合关键帧、翻图与队列、收藏与模拟下载、返回焦点和减少动态效果；原始日志在 `.screenshots/lepic-{lint,typecheck,test}.log`。
- 遗留：P-58 待真实 Windows 桌面、真实图片和高 DPI 验证玻璃对比与转场流畅度，并在首页、收藏、每日壁纸和关注入口复验键鼠操作。P-57 保留。
- 下一步：清理剩余全量 lint 阻断，再复跑三项检查和 P-58。T-68 原验收继续保留。

### 会话 132 · 2026-12-02

- 任务：继续 T-69，清除全量 lint 阻塞并复验。
- 决策：为直接访问 `window` 的玻璃参考脚本声明单文件浏览器全局，其余校验规则照常运行。
- 改动：`eslint.config.mjs`；仅排序 `BatchDownloadBar.tsx`、`ConfirmDialog.tsx`、`DiagnosticsPanel.tsx`、`IpMapEditor.tsx`、`TaskRow.tsx` 的导入和 `components/ui/index.ts` 的导出。
- 验证：依次执行 `pnpm lint` exit 0、`pnpm typecheck` exit 0、`pnpm test` exit 0（55 文件 / 538 项通过）。原始输出在 `.screenshots/lepic-132-{lint,typecheck,test}.log`。
- 遗留：T-69 的 P-58 仍需在 Windows 实际桌面验收玻璃对比、动效流畅度及四个入口的键鼠操作。
- 下一步：按 P-58 验收后关闭 T-69。

### 会话 133 · 2026-12-03

- 根据用户反馈处理 T-68 / P-57 中最大化其他程序后切回 LePic 背景变深灰的问题。
- 按 DR-136 修改 `src/main/index.ts`，让重新获得焦点复用既有的 Acrylic 刷新，同时继续推送窗口状态。本会话同步更新 `docs/07-Progress.md`。
- 独立 Electron 窗口执行两轮最大化遮挡和切回。改动前每轮未调用 DWM 刷新，改动后每轮两次调用均返回 0。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0（55 文件 / 538 项通过）。完整输出见 `.screenshots/lepic-133-{lint,typecheck,test}.log`。
- T-68 待 P-57 实际桌面目视确认。自动接续仍为 T-69，其余验收见 P-58。

### 会话 134 · 2026-12-03

- 根据用户反馈处理 T-68 / P-57 的首次最大化瞬间闪深灰。
- 按 DR-137 修改 `src/main/index.ts`，在原有 250 ms 刷新窗口内约每 16 ms 重设 DWM 客户区边距。窗口关闭时清理刷新计时器。本会话同步更新 `docs/07-Progress.md`。
- 以独立 Electron 窗口运行主进程窗口逻辑并在同一位置采样。改动前首次最大化采到 RGB (28,30,34)。改动后首次与后续共三轮最大化的采样均未出现深灰，三次还原均成功。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0（55 文件 / 538 项通过）。原始输出见 `.screenshots/lepic-134-{native,lint,typecheck,test}.log`。
- T-68 待完整应用的 P-57 目视复验。自动接续为 T-69 的 P-58 桌面材质和交互动效验收。

### 会话 135 · 2026-12-03

- 根据用户截图处理 T-69 的侧栏菜单问题，修正收起态导航图标未居中，以及底部展开侧栏按钮图标不可见。
- 按 DR-138 修改 `src/renderer/components/Sidebar.tsx` 与 `Sidebar.module.css`。底部按钮改用与导航项相同的图标槽和布局，收起态统一使用实际按钮宽度居中图标，并保留玻璃态背景。
- 当前运行窗口仍可能来自此前的开发进程，完整应用窗口内的最终目视确认列入 P-58。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0（55 文件 / 538 项通过）。原始输出见 `.screenshots/lepic-135-{lint,typecheck,test}.log`。
- T-69 状态改为 blocked，等待 P-58 实际桌面确认。自动接续仍为 T-69。

### 会话 137 · 2026-12-03

- 根据用户澄清恢复展开态菜单文字。收起状态隐藏文字，展开状态延迟到侧栏宽度过渡完成后显示，避免文字闪现；设置保持最下方，展开/收起开关保持纯图标。
- 按 DR-140 修改 `src/renderer/components/Sidebar.tsx` 与 `Sidebar.module.css`，用固定图标列和标签列统一展开态布局，收起态改为单列居中。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0（55 文件 / 538 项通过）。原始输出见 `.screenshots/lepic-137-{lint,typecheck,test}.log`。
- T-69 改为 blocked，待 P-58 完整应用窗口目视确认。

### 会话 136 · 2026-12-03

- 按 DR-139 修改 `src/renderer/components/Sidebar.tsx` 与 `Sidebar.module.css`。设置固定在最下方，只有方向图标的展开与收起开关位于其上方。展开与收起两种状态均使用纯图标导航，保留无障碍名称。所有图标随侧栏宽度同步移动。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0（55 文件 / 538 项通过）。原始输出见 `.screenshots/lepic-136-{lint,typecheck,test}.log`。
- T-69 保持 blocked，下一步在完整应用窗口内按 P-58 目视验收。

### 会话 138 · 2026-12-03

- 按 DR-141 修正 `src/renderer/components/Sidebar.tsx` 和 `Sidebar.module.css`。图标在展开、收起时共享固定列，开关箭头随宽度转向，标签在展开后短暂淡入，设置仍在最下方。
- 独立 Electron 窗口逐帧验证两套玻璃样式，收起时六个图标居中，切换时图标中心最大位移小于 0.001 CSS px。标签显隐、箭头转向、减少动态效果直接切换均通过。
- 依次执行 `pnpm lint`、`pnpm typecheck`、`pnpm test`，退出码均为 0，55 个测试文件、538 项通过。原始输出见 `.screenshots/lepic-138-{geometry,lint,typecheck,test}.log`。
- T-69 待完整应用中的 P-58 验收，包括高 DPI 下的侧栏和图库交互动效。

### 会话 139 · 2026-12-03

- 按用户要求新增独立的 `design/button-click-effects.html`，汇集十款从 GitHub 示例改编的点击动效，每款提供原始链接、重播和选择编号。
- Electron 验证十款的点击、重播、选择和来源链接，并检查约 280、320、390、800、1120px 宽度下无横向溢出。
- 依次通过 `pnpm lint`、`pnpm typecheck`、`pnpm test`，55 个测试文件、538 项通过。等用户选择后再应用到 LePic，T-69 继续待 P-58 实机验收。

### 会话 140 · 2026-12-04

- 按用户反馈重做 `design/button-click-effects.html`。从 Magic UI、Motion、Motion Primitives、mo.js、canvas-confetti 和 SVG Spinners 的示例改编十款动效，来源仓库星标为 7,036–36,048。示例页标注星标和源码链接。
- Electron 验证十款的触发、重复点击、状态切换和选择操作，检查约 280、390、800、1200px 宽度的布局。
- 依次通过 `pnpm lint`、`pnpm typecheck`、`pnpm test`，55 个测试文件、538 项通过。完整输出见 `.screenshots/lepic-140-{lint,typecheck,test}.log`。应用动效待用户选定，T-69 的 P-58 实机验收继续保留。

### 会话 141 · 2026-12-04

- 根据用户选定的按钮示例，将 04「选中底板滑动」改为晴空玻璃主题设置开关的拖动交互；将 08「收藏星芒绽放」改为卡片、详情顶部工具栏和信息面板共用收藏按钮。
- 修改 src/renderer/components/Switch.tsx / .module.css、新增 FavoriteButton.tsx / .module.css、将收藏回调改为返回操作是否成功；涉及调用方 PostCard、PostGrid、MasonryGrid、DetailOverlay、DetailInfoPanel、SearchPage、FavoritesPage、DailyPage、FollowsPanel 与 SettingsPage；同步 docs/11-Visual-System.md。
- 独立 Electron 端到端验证确认滑块拖动时拇指跟随指针，松开后落到对应端点，不会附加第二次点击；鼠标点击、空点、Space 和减少动态效果路径通过。模拟收藏服务确认卡片、详情工具栏和信息面板添加成功播放星芒，取消与失败不播放。
- pnpm build、pnpm lint、pnpm typecheck、pnpm test 均通过。单测共 55 文件 / 538 项。原始命令输出另存 .screenshots/lepic-141-{build,lint,typecheck,test,ui}.log。
- T-69 为 blocked，仅待 P-58 完整应用桌面观感确认；自动接续仍为 T-69。

### 会话 142 · 2026-12-04

- 按用户反馈重绘收藏图标为更圆润的五角星，并换用玫瑰红收藏色；移除收藏成功时星形周围的星芒，只保留星形本体的 280 ms 轻弹。
- 修改 `src/renderer/components/ui/Icon.tsx` 与 `FavoriteButton.module.css`；更新 `src/renderer/styles/tokens.css` 的亮色、晴空玻璃和暗色收藏色；同步 `docs/11-Visual-System.md`。
- Electron 截图确认未收藏和已收藏均为单独五角星，预览见 `.screenshots/lepic-142-star-preview.png`；依次通过 `pnpm build`、`pnpm lint`、`pnpm typecheck`、`pnpm test`（55 文件 / 538 项）。原始输出见 `.screenshots/lepic-142-{build,lint,typecheck,test}.log`。
- T-69 改为 blocked，待 P-58 实际桌面确认。

### 会话 143 · 2026-12-08

- 任务: T-70 作者与上传者字段（DR-144，用户指定）
- 改动文件: `src/shared/models.ts`（新增 `Post.uploader`）、`src/main/sites/moebooru.ts`（解析 `author`；`/post.json` 追加 `api_version=2&include_tags=1` 并消费 `{posts, tags}`；热门按 id 列表补取类型）、`src/main/ipc/favorites-input.ts` / `downloads-input.ts`（快照保留 `uploader`）、`src/renderer/components/DetailInfoPanel.tsx`（「更多信息」新增作者 / 上传者）、`tests/unit/moebooru.test.ts`、新增 `fixtures/yande/posts-safe-v2.json`；文档 02 / 04 / 06 / 09 / 07
- 决策: 作者不新增独立字段，仍由首个 `type=artist` 标签派生，hover 浮层、下载模板与详情共用同一规则；标签类型表缺失或站点不支持 `api_version` 时全部按 general 降级，不阻塞上传者展示
- 验证: `pnpm lint` 通过；`pnpm typecheck` 通过；`pnpm test` 55 个文件 / 542 项全部通过
- 遗留: P-59（窗口内核对详情作者 / 上传者、热门页、卡面 hover 画师；konachan 真机确认 `/post.json?api_version=2` 是否生效）
- 下一步: 回到 §6，T-69 继续等待 P-58 实机验收

### 会话 144 · 2026-12-09

- 任务: 窗口最大化状态记忆（DR-145，用户反馈启动时设置最大化、下次打开仍是窗口模式）
- 改动文件: `src/main/window-state.ts`（新增，`userData/window-state.json` 读写与容错）、`src/main/index.ts`（`maximize` / `unmaximize` / `close` 落盘，`ready-to-show` 先最大化再显示）、`tests/unit/window-state.test.ts`（新增 4 条）
- 决策: 窗口记忆不并入 `config.json`，避免设置页整体回写时丢失；读取失败回落窗口模式，持久化失败静默忽略
- 验证: 本次会话工作区处于未授信状态，未执行 `pnpm lint` / `pnpm typecheck` / `pnpm test`，需在可信环境补跑
- 遗留: P-60（最大化后关闭并重启，确认直接以最大化打开；还原后重启，确认仍是窗口模式；删除 `window-state.json` 后重启不报错）
- 下一步: 回到 §6，T-69 继续等待 P-58 实机验收

### 会话 145 · 2026-12-18

- 任务: T-71 自研安装器（DR-146，用户指定）
- 改动文件: 新增 `installer/src-tauri/`（Tauri v2 安装器后端与配置）、`installer/ui/`（安装界面与图标资源）、`installer/uninstaller/`（卸载器）、`installer/launcher/`（单文件外壳）；新增 `scripts/build-installer.mjs`；`package.json` 新增 `installer` 脚本；`eslint.config.mjs` 补充安装器忽略目录与 `scripts/*.mjs`、`installer/ui/*.js` 语言环境；`.gitignore` 忽略安装器产物；文档 07 / 08
- 决策: 安装器自研为 Tauri v2 + WebView2（HTML/CSS 界面），离线内嵌 `release/win-unpacked` 压缩包与卸载器；支持自定义安装目录、进度展示、桌面 / 开始菜单快捷方式、HKCU 卸载键、覆盖更新与静默安装（`/S`、`--updated /S --force-run`），并清理旧 NSIS 卸载键；最外层单文件外壳用于兼容 windows-gnu 对同目录 `WebView2Loader.dll` 的依赖；构建脚本生成 `release/latest.yml` 并为载荷写入 `resources/app-update.yml`（DR-146）
- 验证: `node scripts/build-installer.mjs --skip-app` 产出 `release/LePic-Setup-0.2.1.exe`（130 MB）与 `latest.yml`；实测静默安装（`/S /D=...`）、`--updated /S` 覆盖更新与旧 NSIS 注册表迁移、GUI 全流程（欢迎 → 进度 → 完成 → 启动应用）、卸载（目录 / 注册表 / 快捷方式 / 更新缓存）通过；`pnpm lint`、`pnpm typecheck`、`pnpm test`（56 文件 / 546 项）通过
- 环境: 本机无 MSVC / Windows SDK，使用 `stable-x86_64-pc-windows-gnu`（tuna 镜像 + `~/.cargo/config.toml` 源替换 + `~/.local/share/lepic-toolchain` 下 msys2 binutils 与 gcc shim）
- 遗留: P-61（干净 Windows 真机验收：欢迎 / 进度 / 完成页视觉与高 DPI、自定义目录与无权限目录提示、桌面 / 开始菜单快捷方式、应用内检查更新后完整自动更新链路、卸载确认框与保留用户数据、SmartScreen 签名提示）
- 下一步: 回到 §6，T-69 继续等待 P-58 实机验收

### 会话 146 · 2026-12-18

- 任务: T-71 补充自研卸载界面 + 修复 `pnpm installer`（用户指定）
- 改动文件: `installer/uninstaller/` 重写为 Tauri v2 卸载器（复用 `installer/ui/`）；`installer/ui/` 新增卸载确认视图与卸载进度 / 完成文案；`installer/src-tauri/src/setup.rs` 写入 `Uninstall LePic.exe` 与 `WebView2Loader.dll`；`scripts/build-installer.mjs` 改为直接调用 `electron-vite` / `electron-builder` 的 JS 入口（避开 pnpm.ps1 冲突），三个 Rust crate 共享 `installer/target`；`.gitignore` / `docs/07`
- 决策: 卸载器独立为 Tauri 应用 `lepic-uninstaller.exe`，安装为 `Uninstall LePic.exe` 并随安装目录放置 `WebView2Loader.dll`，界面与安装器共用 HTML/CSS/JS（后端返回 `mode: uninstall` 切换视图），支持确认页、进度页、完成页与 `--quiet` 静默卸载；退出时通过延迟批处理移除卸载器自身与目录（DR-147）
- 验证: `pnpm installer` 全量构建通过，产出 `release/LePic-Setup-0.2.1.exe`（139.4 MB）与 `latest.yml`；实测静默安装、GUI 卸载（确认 → 进度 → 完成 → 退出后进程、目录、注册表、快捷方式全部清除）、`--quiet` 静默卸载与再次静默安装通过；`pnpm lint` 通过。清理过程说明：构建 Rust target 曾占满 C 盘并误入回收站，已清理构建产物并清空回收站，保留 Rust 工具链，现有可用约 6.6 GB（含 `installer/target` 构建缓存）
- 遗留: P-61 仍需真机验收（高 DPI、无权限目录提示、应用内自动更新完整链路、SmartScreen 签名提示）
- 下一步: 回到 §6，T-69 继续等待 P-58 实机验收

## 6. 下一步（自动接续）

> 新会话按以下字段自动领取任务；字段缺失、与 §2 看板冲突、依赖未满足时，**停止并询问，不要猜**。

- **NEXT_TASK**: T-69（blocked，仅待 P-58 实机验收）
- **NEXT_REASON**: 侧栏、设置滑块、五角星轮廓和收藏色已实现，Electron 端到端验证及全量自动化检查通过。P-58 待完整应用桌面验收。
- **NEXT_ACCEPTANCE**: 按 P-58 复验明暗壁纸、高 DPI、800×560、卡片扫光、详情开合和减少动态效果，并检查四个入口的切图、返回焦点和滚动位置、收藏及下载操作。侧栏设置在最下方，收起时图标居中，切换时图标保持原位、箭头转向，展开后文字淡入。晴空玻璃设置滑块拖动跟手且归位。卡片、详情工具栏和信息面板使用同一玫瑰红五角星，只有成功收藏时五角星轻弹。
- **NEXT_DEPENDS**: T-41、T-43 均为 done。关闭 T-69 需要 Windows 实际桌面的 P-58 验收结果。
- **NEXT_MANUAL**: P-61（自研安装器真机验收：欢迎 / 进度 / 完成页视觉与高 DPI；自定义目录与无权限目录提示；快捷方式生成；应用内检查更新触发 `--updated` 静默覆盖并重启；卸载确认框与保留用户数据；未签名 SmartScreen 提示）；P-60（窗口记忆：最大化后关闭并重启应用，应直接以最大化打开且无窗口模式闪帧；还原为窗口模式后重启应保持窗口模式；删除 `%APPDATA%` 下的 `window-state.json` 后重启应正常回落窗口模式）；P-58（真实桌面窗口下检查控件对比、墨水开合节奏、明暗图扫光和高 DPI；首页／收藏／每日／关注入口确认切图、返回位置、收藏和下载；侧栏确认设置位置、图标居中、文字显隐和转场；晴空玻璃主题下拖动 IP 映射与 R18 开关，确认滑块跟手与归位；在卡片、详情工具栏和信息面板收藏图片，确认收藏图形为单独玫瑰红五角星，成功收藏时只弹动星形，取消与失败无额外装饰；复验减少动态效果）；P-57（重启后第一次最大化期间确认毛玻璃无深灰闪帧，复验还原及再次最大化；最大化其他程序后反复切回 LePic，确认毛玻璃恢复；核对主题与光斑）；P-56（T-66 每日壁纸铺满布局：8 张卡片 4×2 等分铺满、图片裁切填充无留白与滚动、800×560 下日期 / 版权不溢出、详情与下载无回归）；P-49（M7 新设计验收：两套底色切换与持久化、光斑动画、侧栏 1100px 自动收起与白卡联动、五页白卡与空 / 错态风格统一、联想与搜索历史新样式、页标题 24px——T-44 / T-45 部分本次补验）；P-55（保留图片适配、Esc 和收藏 / 每日 / 关注入口验证；交互规范改用 P-58）；P-54（T-42 卡片交互与 hover 浮层）；P-53（T-41 跨列瀑布流）；P-52（T-40 首页工具栏）；P-51（T-65 查看器缩略图占位）；P-50（T-64 查看器只加载预览图）；P-48（T-63 期榜返回量与翻页）；P-46（T-61 首页翻页到底）；P-45（T-60 诊断并入设置）；P-43（T-58 首页与切站切换视图）；P-42（DR-080 窗口尺寸）；P-41（T-57 慢请求期间切站）；P-40（T-56 跟随系统代理）；M6 手工验收清单见 09 §4（T-49 / P-37 / P-39 / TC-52 / P-36）；wallhaven / bing 两站 fixtures 待真实 key 实测后替换；P-59（T-70 作者与上传者：搜索 / 期榜 / 热门打开详情「更多信息」核对作者与上传者，卡面 hover 显示画师；konachan 真机确认 `api_version=2` 生效）

后续顺序（按用户指定的优先级推进，并同步更新本字段）：

1. ~~**T-37 标签黑名单**~~：已于会话 60 完成（DR-056），konachan 真实生效已具备代码路径，待 P-26/P-27 复验
2. ~~**T-28 konachan 适配**~~：已于会话 61 完成可自动化部分（DR-057），整体验收需 P-02/P-04/P-27 真实网络人工复验
3. ~~**T-35 自动更新**~~：已于会话 69 完成客户端流程（DR-066）；TC-45 真机升级与 P-33 观感待人工验证
4. ~~**T-34 诊断页**~~：已于会话 70 完成可自动化部分（DR-067）；P-34 真实网络探测结果与窗口观感待人工验证
5. ~~**T-46 konachan 首访优化**~~：已于会话 71 完成（DR-068）；P-35 预热收益与退出行为待人工验证
6. ~~**T-47 关注动态**~~：会话 72 实施、会话 74 收尾并置 `done`（DR-069）；**T-55 浏览改版**已于会话 76 置 `done`（DR-072）；P-36 待窗口内人工验证
7. ~~**M6 多源壁纸接入（T-48~T-54）**~~：T-48 / T-49 / T-50 / T-52 / T-53 / T-54 已于会话 75 / 77 / 78 / 81 / 82 / 83 完成（DR-070 / DR-071 / DR-073 / DR-076 / DR-077）；T-51 / pexels 于会话 88 移除（DR-084）；wallhaven / bing 契约与离线 fixtures 已同步，真实响应待自备 key 实测后替换
8. ~~**T-56 系统代理跟随模式**~~：已于会话 84 完成（DR-078），设置页可选「跟随系统」、免填端口、`system` 不回退；P-40 待窗口内人工验证
9. ~~**T-57 慢请求期间允许切站**~~：已于会话 85 完成（DR-079），loading 不再锁站点 tab、切站作废旧响应；P-41 待窗口内人工验证
10. ~~**T-58 空查询首页与切站切换视图**~~：已于会话 89 完成（DR-085 / DR-086 / DR-087），启动即加载站内 24h 热门、切站按普通页面切换（丢弃旧站列表、回到新站点首页）；P-43 待窗口内人工验证
11. ~~**T-59 榜单并入首页**~~：已于会话 90 完成（DR-088），导航收敛为六页、首页工具条承载榜单类型与日期；P-44 待窗口内人工验证
12. ~~**T-60 诊断并入设置**~~：已于会话 91 完成（DR-089），导航收敛为五页、设置末端新增「诊断」分组；P-45 待窗口内人工验证
13. ~~**T-61 首页翻页到底与加载条抖动修复**~~：已于会话 92 完成（DR-090），失败暂停触底自动重试、无新增即视为到底、加载槽固定高度不覆盖末行；P-46 待窗口内人工验证
14. ~~**T-62 榜单期选择与默认期**~~：已于会话 93 完成（DR-091），周榜选周数、月榜选月份、切类默认上一个完整周期；P-47 待窗口内人工验证
15. ~~**T-63 期榜返回量与翻页**~~：已于会话 94 完成（DR-092），日/周/月改用 `date:` 单日/区间 + `order:score`，不再受固定 40 条限制；P-48 待窗口内人工验证
16. **M7 亮色外壳重构**：T-38 已于会话 96 完成（亮色 token 默认、两套底色预设、`GlassBackground` 三光斑、设置页「外观」分组、`config.json#appearance` 持久化；DR-093 / DR-094）；T-39 已于会话 99 完成（外壳四个组件、侧栏五项与 180 / 68 记忆、< 1100px 自动收起、白卡联动；DR-095）；T-40 已于会话 100 完成（`HomeToolbar` 四项固定单行、时间控件常显、周榜区间、切站重置、隐藏入口保留能力；DR-096 / DR-106）；T-41 已于会话 101 完成（`MasonryGrid` skyline 跨列瀑布流、12 条布局单测、首页结果区接入；DR-097 / DR-107）；T-42 已于会话 102 完成（纯图片卡 + `HoverMeta` 尺寸/画师浮层、移除常显信息条与 rating/评分、计数行 12px；DR-098 / DR-108）；T-43 已于会话 103 ~ 110 完成（覆盖式详情 `DetailOverlay` / `DetailInfoPanel` / `DetailQueue`、图片居中、260px 紧凑信息栏与右下操作、无顶部信息条、队列与信息栏仅在靠近控件本体时显示、顶部液态玻璃关闭按钮、右侧箭头避让；DR-099 / DR-109 / DR-110 / DR-111 / DR-112 / DR-113 / DR-114 / DR-115）；T-44 已于会话 111 完成（五页白卡统一与页标题 24px、空 / 错态内联 SVG 插画、联想 / 历史新样式；DR-100）；T-45 已于会话 112 完成（02 §12 / §14 token 与组件清单按实现回写、09 §3.9 TC-54~TC-60 与 §4 M7 人工验收；DR-101）；M7 全部任务完成，P-49 / P-52 / P-53 / P-54 / P-55 为剩余人工验收项
17. ~~**旧期选择形态**~~：P-47（周数下拉 + 上一个完整周期）与 P-44（提交关键词后隐藏榜单控件）已由 T-40 的新时间控件与常显工具栏取代（DR-096 / DR-106），复验并入 P-52

> T-03 结论：`pnpm dist` 产出 NSIS per-user（免管理员）与 portable 两种产物；`release/win-unpacked` 产物已烟测启动窗口与单实例；图标/签名与纯净 Win11 安装验收待人工。**会话 57 起产物改名为 `release/Bluu Setup 0.1.0.exe` / `release/Bluu 0.1.0.exe`（DR-030 的 productName），11-03 旧名产物已按 DR-053 删除。**

> T-04 结论：单实例锁在 ready 前申请，二次启动直接退出并聚焦已有窗口；窗口默认 1080×720（按主屏 workArea 的 90% 收敛，DR-080）、最小 800×560、`nativeTheme.themeSource='dark'`，尺寸常量与 `resolveWindowBounds` 在 `shared/constants.ts` 并有单测锁定。

> T-10 结论：`tests/mock/server.ts` 提供 `127.0.0.1` 随机端口与 `/__stats`（次数/时间戳），`x-scenario` 覆盖 ok / 429-3 / challenge-once / challenge-always / timeout；`createHttpClient` 支持注入 `baseUrl`，集成用例实测限速 1.97 req/s、429 按 `Retry-After: 1` 退避、CF 不重试、超时不挂起。
> T-07 结论：`createHttpClient` 返回 `Result` 信封，限速 2 req/s 且重试也过桶；429 优先 `Retry-After`；404 与 CF 失败不重试。`http-site.ts#getHttpClient` 为站点单例：yande 走 `ses.fetch`，konachan 走 `cloudflare.ts` 窗口通道（DR-010）。
> T-06 结论：分区名 `persist:yande` / `persist:konachan` 由 `sessionPartition` 唯一生成，`getSession` 单例复用；两站 cookie 隔离、跨进程重启保留均已烟测通过，未覆盖默认 UA。
> T-05 结论：hostmap 默认随启动注入，规则覆盖两站主站与 files/assets；映射失效时可改 `config.json` 后重启回退直连。P-01 已关闭：CF 自动通行成立，konachan 不能走 `ses.fetch`。
> T-11 结论：`main/sites/query.ts#parseQuery` 输出 `tags/excludedTags/ratings/excludedRatings/scores/widths/ids/order` 与 `raw`；非法输入抛 `QueryError`（`PARSE`、不可重试、中文文案）；`-rating:e` 已保留为 `excludedRatings`，T-16 可直接复用。
> T-12 结论：`main/sites/moebooru.ts#createMoebooruAdapter` 注入 `HttpClient`，`search` 支持 `{page}` 与 `{lastId}` 两种游标；归一化为 rating 全称映射、`createdAt` epoch 毫秒、过滤非 active；空数组返回空页，数据异常统一 `PARSE`。tag 类型暂为 general，待 T-15 接入 `/tag.json`。
> T-13 结论：`main/storage/db.ts#openDatabase` 在 `userData/booru.db` 上建库并执行迁移；`schema_migrations` 记录已应用 id，重复启动只跳过；迁移与写入均走 `withTransaction`（显式 `BEGIN IMMEDIATE` / `COMMIT` / `ROLLBACK`）。迁移 001 建 `posts`、`tag_cache`（`created_at` 为 INTEGER，DR-014）。P-05 已验证：Electron 33（ABI 130）可直接加载 better-sqlite3；`scripts/spike-sqlite.cjs` 可复验 ABI 与启动后的库结构。
> T-14 结论：`shared/ipc-contract.ts#IPC_CHANNELS.postsSearch` 经 preload 暴露为 `window.booru.searchPosts`，主进程 `main/ipc/handlers/posts-search.ts` 完成 zod 校验 → `parseQuery` → `getYandeAdapter().search`，失败统一 `Result` 信封；入参 `page`/`lastId` 二选一，空查询不发请求。渲染层 `SearchPage` 用 `PostGrid`（@tanstack/react-virtual 行虚拟化）滚动触底加载下页，按 `site+id` 去重（`shared/posts.ts#mergePosts`）；PARSE/网络错误展示中文原因 + 错误码与重试。DR-015/DR-016 记录了原生 CSS、等高网格与 CSP 图片白名单的取舍。
> T-15 结论：`tags:suggest` 经 `main/ipc/handlers/tags-suggest.ts` 编排：zod 校验（prefix ≥2、≤100）→ `storage/tags.ts#createTagCache` 本地前缀命中即返回 → 未命中调 `MoebooruAdapter.suggestTags`（`/tag.json?name=<prefix>*&limit=10`）并回写 `tag_cache`，空结果不写库，失败返回 `Result`。`shared/models.ts#tagTypeFromCode` 按 06 §4 映射 0/1/3/4，未知按 general。渲染层 `SearchBar` 在 `onChange` 里做 300ms 防抖 + 请求序号丢弃过期响应，`↑↓` 移动高亮、`Tab`/点击把标签补成 chip、`Esc`/失焦关闭，联想失败静默清空且不影响提交。
> T-16 结论：`shared/content.ts#applyR18Filter` 在 `posts:search` 解析前应用：R18 关闭（`config.json#content.allowExplicit=false`，默认）且用户未显式写 `rating:` / `-rating:` 时追加 `-rating:e`；显式 rating token 一律不覆盖。自动过滤由 `PostPage.r18Filtered` 回传，搜索页显示"已过滤 R18（设置中可开启）"。开关读取集中在 `main/ipc/registry.ts`，每次请求读配置（DR-023）。
> T-17 结论：`renderer/components/ImageViewer.tsx` 以模态浮层打开当前结果集，提供 `←/→` 切图（边界禁用）、`Space` 复位、`+/-` 缩放、`Esc` 关闭与信息栏收起；`ZoomLayer` 实现滚轮锚点缩放、放大后拖动与双击复位。缩放/切图/原图阈值逻辑集中在 `shared/viewer.ts` 纯函数并有 8 条单测；≤8MB 自动加载原图，>8MB 显示"加载原图"按钮；邻居 sample 预加载最多 2 张。D/F/O 与信息栏动作按钮按 DR-024 延后。
> T-18 结论：迁移 002 建 `post_views(site, post_id, viewed_at, last_at, view_count)` 与 `idx_views_last`（`viewed_at` 首次、`last_at` 最近，epoch 毫秒）；`main/storage/views.ts#createViewsStore` 提供 `mark`（UPSERT 累加 `view_count`）与 `listViewed`（03 §6.2 批量 IN 查询）。IPC 为 `views:mark`（`Result<null>`）与 `views:list`（已看 id 数组），入参 zod 限制 1–100 个 id、失败回滚并提示。渲染层 `SearchPage` 维护已看 `Set`，点击与查看器切图乐观变暗（`PostCard` opacity 0.55 / saturate 0.8，hover/focus 恢复），新页与重启后经 `views:list` 恢复，乱序响应按请求序号丢弃（DR-029）。
> T-19 结论：`shared/badges.ts#resolveBadges` 输出固定顺序 ✓→↓→★ 的角标描述（含 `aria-label` 文案与字形），无状态时返回空数组；`renderer/components/BadgeStack.tsx` 只在有数据源时渲染，当前仅 `SearchPage → PostGrid → PostCard` 传 `viewed`，↓/★ 留待 T-23/T-21 接线。角标 18×18、圆角 4、半透明底，颜色取 `--muted/--success/--warning`；挂在卡片根层，已看的透明度与饱和度只作用于缩略图。`PostCard` 的 rating 色点按 02 §2.2 移入信息条右下角与评分同组，右上角让位状态角标。
> T-20 结论：`shared/posts.ts#filterUnviewed` 生成可见列表，`posts` 始终保留全部已加载数据；`advanceFillProgress` / `isAutoFillExhausted` 负责"连续 5 页无未看项"的计数，空页不改变进度（DR-031）。`PostGrid` 在 `scrollHeight - clientHeight < 300` 时经 `onUnderfilled` 主动上报（过滤后无滚动事件）；`SearchPage` 的 `handleUnderfilled` 只在开关开启且未达上限时调 `loadMore(true)`，仅自动补页参与计数。顶部显示"已过滤 X 张已看"，达到上限后显示"已跳过 N 张已看过的图片"；关闭开关不清空 `posts`，列表即时恢复完整。新页追加前先 `views:list` 恢复已看，避免隐藏模式下闪现。新增通用 `Switch`（02 §14.1 已登记）。
> T-21 结论：迁移 003 建 `favorites(site, post_id, added_at)` 与 `idx_favorites_added`；`main/storage/favorites.ts#createFavoritesStore` 的 `toggle` 在同一事务内 upsert `posts` 快照并写收藏，`list` 联查快照并跳过损坏 `tags_json`；`favorites:toggle` 入参 `{site, post}`、`favorites:list` 支持标签筛选与 `added`/`score` 排序，全部本地完成（DR-032）。渲染层 `PostCard` 左上角 ☆/★ 切换、`ImageViewer` 信息栏按钮与 `F` 键、`SearchPage` 收藏集合乐观更新失败回滚、`FavoritesPage` 站点 tab + 筛选 + 排序 + 查看器；`App` 增加搜索/收藏最小导航（T-38~ 外壳落地前临时）。
> T-22 结论：`main/storage/history.ts#createHistoryStore` 在单个 `BEGIN IMMEDIATE` 事务内先计数再删除 `post_views` 与 `favorites`（`site` 缺省为全部），返回 `{views, favorites}`，保留 `posts` 快照、`tag_cache` 与迁移记录；`views:clear` 经 zod 校验（`site` 可选）并返回 `Result<{site, clearedViews, clearedFavorites}>`，成功后主进程向所有窗口广播 `views:updated`（DR-033）。渲染层新增 `SettingsPage` 最小入口（当前站点 yande.re / 全部站点 + 二次确认卡片 + 清除条数提示），`App` 改为搜索/收藏/设置三页常驻挂载（`hidden` 切换）；搜索页订阅事件后清空已看与收藏集合并重置补页计数，收藏页订阅后重读本地列表，实现清除后即时刷新（P-12 待本地桌面确认）。
> T-23 结论：迁移 004 建 `download_tasks`；`shared/downloads.ts` 固化 6 个状态、迁移表与 4 个 control 动作，`main/download/queue.ts` 按站点独立并发（`config.json#downloads.concurrency`，1–6，默认 3），以任务表 FIFO 调度，流式写 `<dest_path>.part` 并经 `verifying → done` 落盘（DR-034）。`downloads:enqueue/control/list` 经 zod 校验并返回 `Result`，`downloads:progress` 按任务 200ms 节流、状态变化强制上报；暂停保留 `.part`、取消删除任务行与文件，进程重启把 `downloading/verifying` 重置为 `queued` 自动续跑。查看器 `D` 键与信息栏"下载"按钮就地展示状态与失败原因；T-24 前恢复/重试从 0 重下且未做 md5（P-13 待本地桌面确认）。
> T-24 结论：`DownloadTransport` 改为透传 `headers`（`downloadTransport` 与图片读取分离），恢复/重试读 `.part` 大小发 `Range`，206 追加、200 回退重下、416 视为完成；`bytes_done` 在调度与恢复时先回填；修复"暂停后立刻恢复"被旧协程回写 `paused` 的竞态（DR-035）。真实图床 206 支持待按 P-14 复验。
> T-26 结论：新增"下载"页签，`DownloadsPage` 首次 `downloads:list` + 订阅 `downloads:progress` 增量合并（不轮询），`TaskList`/`TaskRow`/`ProgressBar` 展示进度与失败原因，并按状态提供暂停/恢复/重试/取消（`downloads:control`）；查看器信息栏状态文案下同步显示进度条（DR-036）。该页提前于 T-25 落地，文件名仍为占位 `{postId}.{ext}`，md5 完成态待 T-25；窗口内观感待 P-15。
