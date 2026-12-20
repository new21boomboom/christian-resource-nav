# 基督资源导航

一个运行在 Windows 本地或家庭局域网中的基督教资源导航。它只整理外部网站、APP和软件，不托管课程、文章、音视频或安装包。

## 已实现功能

- 可爱的响应式公开首页，支持桌面和手机。
- 七个默认分类（含赞美诗歌）、分组标签、访问状态、搜索和排序。
- 筛选条件保存在 URL 中，可以刷新和分享。
- 每个资源有独立详情页，再跳转到官方网站。
- 约 20 条真实初始资源；访问状态默认“尚未测试”，避免猜测。
- 单管理员后台，首次启动创建账号，不开放注册。
- 网站、分类、标签组和标签的增删改查。资源可设置主分类和多个其他分类，并可填写 Google Play、App Store 链接。
- 分类、标签和网站拖拽排序，网站可跨分类移动。
- 回收站、推荐/发布状态、Logo上传。
- 已发布网站每 24 小时自动探测。Cloudflare 版也使用 Globalping 复查大陆官网直连，后台人工确认优先。
- JSON 导入导出，以及本地文件备份脚本。
- `/api/v1` 公开版本化 API 和 OpenAPI 说明，为未来 APP 复用。

## 环境要求

- Windows 11
- Node.js 24.15 或更高版本
- npm

项目使用 Node.js 内置 SQLite，不需要安装 MySQL、PostgreSQL、Docker或额外数据库服务。

## 最简单的启动方法

在 PowerShell 中进入项目目录：

```powershell
cd C:\Users\Administrator\Documents\Codex\christian-resource-nav
```

仅本机访问：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1
```

允许同一家庭网络中的手机访问：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-lan.ps1
```

脚本会显示本机和局域网访问地址。默认端口是 `3000`，可自定义：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-lan.ps1 -Port 3100
```

第一次打开 `/admin` 时会自动跳转到 `/admin/setup`，创建本地管理员。密码至少 10 个字符。

> 管理后台虽然有密码保护，但第一版仍建议只在可信家庭网络使用。脚本不会自动修改 Windows 防火墙；如果手机打不开，请允许 Node.js 访问“专用网络”。

## 后台运行与开机后自动启动

如果不希望一直保留 PowerShell 窗口，可以安装当前 Windows 用户的登录自启动：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-autostart.ps1
```

该命令会在隐藏窗口中运行网站和探测进程，并在以后登录 Windows 时自动启动。关闭 PowerShell 或浏览器后，两项进程继续运行。默认监听局域网，端口为 `3000`。

查看后台状态：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\status-background.ps1
```

停止后台网站：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\stop-background.ps1
```

重新启动时先停止，再运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-background.ps1 -Lan
```

卸载登录自启动但保留当前进程：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-autostart.ps1
```

卸载自启动并同时停止网站：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-autostart.ps1 -StopServer
```

后台日志保存在 `data/logs/`。如果只允许本机访问，安装时添加 `-LocalOnly`。

## 开发与生产模式

开发模式支持热更新：

```powershell
npm run dev
```

生产构建：

```powershell
npm run build
npm start
```

本地生产模式也可以直接运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1 -Production
```

## 数据位置

默认本地数据位于：

- `data/navigation.db`：SQLite 数据库
- `data/uploads/`：后台上传的 Logo
- `data/session-secret`：本地登录会话签名密钥

这些运行数据不会提交到 Git。迁移和不含账号信息的种子数据保存在代码仓库中。

初始化或补充缺失的种子数据：

```powershell
npm run db:init
```

该命令不会覆盖已有网站、分类或管理员。

## 备份

建议先停止网站，再执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\backup-local.ps1
```

备份默认写入 `backups/时间戳/`。管理后台还可以导出不含管理员密码的 JSON 结构化备份。完整恢复时应同时保存 SQLite 数据文件、`data/uploads` 和 `data/session-secret`。

## 公开 API

- `GET /api/v1/settings`
- `GET /api/v1/categories`
- `GET /api/v1/tag-groups`
- `GET /api/v1/sites`
- `GET /api/v1/sites/:slug`
- `GET /api/v1/sites/:slug/comments`
- `GET /api/v1/sites/:slug/comments/challenge`
- `POST /api/v1/sites/:slug/comments`
- `GET /api/v1/openapi`

网站列表支持参数：

- `q`：关键词
- `category`：主分类 ID
- `tag`：标签 ID，多个可用逗号或重复参数
- `mainlandAccess`：`ACCESSIBLE`、`PARTIAL`、`INACCESSIBLE`、`UNTESTED` 或 `OTHER`。旧 `availability` 参数仍可使用。
- `sort`：`curated`、`newest`、`checked`、`name`
- `page`、`pageSize`：分页

同一标签组内按“任一匹配”，不同标签组之间按“同时匹配”。未来 APP 应使用这些 API，而不是直接读取 SQLite。

## 留言审核

资源详情页末尾提供留言表单。访客填写名字、正文和一次性图片验证码。留言经后台「留言审核」通过后公开，每个 IP 在全站滚动一小时内可提交 3 次。通过以后可撤下，拒绝和撤下的内容仅供后台查看。后台 JSON 导出包含留言和审核状态。

通过 `npm run dev`、`npm run start` 或 PowerShell 启动脚本运行网站，留言会按实际连接地址限流。Cloudflare Tunnel 部署使用 `node scripts/web-server.mjs -H <私有 IP> -p 3000 --cloudflare-hostname <公开域名>`，Tunnel 的来源服务需指向 `http://127.0.0.1:3000`。只有该专用回环监听器采信 Cloudflare 的访客 IP 标头。

## 访问检测说明

Windows 后台探测进程在启动约 30 秒后开始首轮检查，此后每 24 小时检查已发布且前台可见的网站。日志位于 `data/logs/availability-worker.log` 和 `data/logs/availability-worker-error.log`。

- 收到 HTTP 响应就算探测成功，圆点变绿。连续三次自动探测都未收到 HTTP 响应，圆点变红。
- 网站管理中的“手动探测”按钮可单独检查一个网站。手动成功会恢复绿色并清零计数，手动失败只显示当次结果。每个网站只保存最新在线状态、探测时间、最近成功时间和连续失败次数。
- 探测使用当前运行电脑的网络，支持受限 HEAD/GET，检查公网地址并限制超时与重定向。
- 首页卡片右下角显示管理员填写的“可否直连”。

## 管理员密码存储

Windows 和 Debian 默认使用现有的 `scrypt` 格式。Workers 迁移预留了成本更低的 `pbkdf2-sha256-peppered-v1` 格式，每条记录使用随机盐，并额外使用独立的 `ADMIN_PASSWORD_PEPPER` 密钥。该密钥应作为 32 字节 Base64URL 形式的 Worker Secret 保存，数据库中只有盐和哈希。设置密钥只影响之后生成的密码哈希。迁移现有管理员时，需要先用原哈希验证现有密码，再为迁移副本生成新哈希。

在交互式终端设置 `ADMIN_PASSWORD_PEPPER` 后，用下面的命令生成一个新数据库副本。命令会提示输入原密码，输入过程不回显，源数据库保持原样。请把数据库副本留在本地数据目录或其他受保护的备份位置。

```powershell
npm run db:prepare-worker-admin -- data/navigation.db data/navigation-worker.db
```

## 测试

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

首次运行浏览器测试前需要安装测试浏览器：

```powershell
npx playwright install chromium
```

浏览器测试使用独立的 `data/e2e` 数据，不会修改正常使用的 `data/navigation.db`。

## 将来部署或开发 APP

当前网页、后台和 API 在同一个 Next.js 项目中，但页面只通过版本化 API 使用业务数据。未来迁移时可以：

1. 将 SQLite 仓储实现替换为 PostgreSQL。
2. 保持 `/api/v1` 响应结构不变。
3. 让 iOS、Android 或跨平台 APP 直接复用同一 API。
4. 公网部署时增加 HTTPS、反向代理、持续备份和更严格的后台访问策略。

第一版本身不包含原生 APP、公开用户账号、论坛、评论或收藏。

## Cloudflare Workers 迁移演练

Windows 和 Debian 使用 Next.js、SQLite 和 `data/uploads`。Workers 用 Vite 生成静态前台，API 通过同一套业务逻辑读写 D1，并通过 R2 保留原上传地址。下列 OpenNext 命令用于启动本地对照版本。静态测试环境的同步和发布命令见本节末尾。

```powershell
npm ci
npm run workers:db:local
npm run workers:build
npm run workers:dev -- --port 8789
```

`wrangler.jsonc` 仅供本地模拟。需要测试登录和留言时，在被 Git 忽略的 `.dev.vars` 中提供 `SESSION_SECRET` 与 32 字节 base64url 格式的 `ADMIN_PASSWORD_PEPPER`，并用 `wrangler d1 execute DB --local` 导入测试管理员。`wrangler.static-staging.jsonc` 绑定隔离的 D1、R2 和探测队列。正式站每 5 分钟派发到期任务，每个网站的在线和大陆官网直连各每 24 小时检查一次。目录新增的已发布网站从下一次派发起进入首测队列。每批最多 16 个在线检查和 3 个大陆直连检查，后者共用一个大陆三节点对照任务，并复用每个网站 24 小时内的 Cloudflare 自动在线探测结果。静态测试站默认暂停探测，专项验收可临时启用相同的 `*/5 * * * *` 调度。旧 `wrangler.staging.jsonc` 部署用于 OpenNext 对照，不调度探测。

正式站主域名是 `gracemap.link`。`aifamily.sbs` 的自定义域名绑定保留在 `wrangler.production.jsonc`，旧链接由单独的 `wrangler.legacy-redirect.jsonc` 路由拦截，保留原路径和查询参数后永久跳转。同一跳转 Worker 还处理 `http://gracemap.link/*`，保留路径与查询并永久跳转到 HTTPS。主域名 HTTPS 请求不经过该跳转 Worker。旧站 `robots.txt` 允许爬虫读取这些跳转，并指向新站点地图。修改跳转 Worker 后用 `npx wrangler deploy -c wrangler.legacy-redirect.jsonc` 发布。

### 数据迁移

1. 用 SQLite Backup API 从 Debian 创建一致副本，另存上传目录。先检查源库 `PRAGMA quick_check` 和 `PRAGMA foreign_key_check`，并记录上传文件的 SHA-256。
2. 在隔离测试环境应用 `npx wrangler d1 migrations apply DB -c wrangler.static-staging.jsonc --remote`。运行 `python scripts/export-worker-snapshot.py <SQLite副本> <新SQL文件> --staging`，然后通过 `wrangler d1 execute DB --remote --file <SQL文件>` 导入。演练数据排除正式管理员、留言和限流信息。测试管理员和密钥单独生成。桶保持私有，逐个按原名上传，再通过 `/api/uploads/…` 核对 SHA-256。将 D1 导出装入应用过迁移的 SQLite，比较生成的表校验清单。
3. 正式切换前创建独立的生产 D1、R2、Queues 和 Worker 配置。分别设置新的 `SESSION_SECRET`、`ADMIN_PASSWORD_PEPPER`，并把 Debian 的当前留言签名密钥通过 `COMMENT_SIGNING_SECRET` 绑定，以继续识别现有 IP 摘要。正式迁移前在交互式终端用 `npm run db:prepare-worker-admin -- <SQLite副本> <新迁移副本>` 转换密码哈希。接着导出 SQL，正式导出包含留言、审核信息及仍有效的限流记录；在线探测仅保留资源上的最新状态和连续失败次数。迁移副本、SQL 和密钥存放在本地忽略目录。
4. 测试环境连续运行 48 小时并确认所有探测批次完成。测量关键操作 P95 低于 8 ms，在账号总量下验证免费额度余量。首页与关于页由静态资源提供。详情 HTML、后台、验证码和留言绕过边缘缓存。可缓存的目录列表 JSON 保存 45 秒，分类、标签组与设置保存 120 秒。带 `fresh` 的请求可以绕过这些缓存。
5. 通过验收后，先冻结 Debian 的后台变更、留言和探测，完成最终一致备份和校验。首次发布正式 Worker 设置 `AIFAMILY_READ_ONLY=1`，随后切换自定义域并验证 HTTPS、页面、图片和登录。核对完成后，取消维护模式以开启写入和探测。保留 Debian 与原 Tunnel 至少七天。若在 Workers 已开放写入后回滚，先冻结两端写入和探测，从 D1 与 R2 导出新增和修改的数据，用 Debian 原管理员哈希恢复 SQLite，再恢复域名流量。

### Workers 静态版的内容更新与留言审核

- 正式站的三语首页和分类页每小时各生成一份静态 HTML。独立的 `*/2 * * * *` 调度跳过 10 的倍数分钟，每次更新一个页面。简体首页在每小时第 2 分钟更新，分类 1–7 分别在第 4、6、8、12、14、16、18 分钟更新。繁体与英文分别顺延 20、40 分钟。此调度使用已有探测结果，不派发探测。
- 构建时生成卡片模板和备用页面，定时任务读取 D1 中最新的公开列表，校验完整性后写到私有 R2 的 `catalog-html/`。请求按部署版本及更新时段读取边缘缓存和静态 HTML，不查询 D1。更新失败时沿用同版本上次成功的文件，部署后尚未生成文件时使用随包页面。浏览器缓存最长一小时。可用响应头 `X-Catalog-Generated` 查看定时生成时间。首页搜索、筛选、加载更多和资源详情仍使用 API。
- 构建时默认从公开 API 读取推荐及探测状态，仅读写临时内存数据库。离线构建可设置 `OFFLINE_CATALOG=1`。构建后运行 `node scripts/test-hourly-catalog.mjs`，用临时目录数据比对所有页面与 React 输出。

- `catalog/sites.json` 保存资源、Slug、分类关联、排序、大陆直连和推荐的初始值。上线后，直连和推荐状态以 D1 为准。`catalog/categories.json`、`catalog/tag-groups.json`、`catalog/settings.json` 保存对应的分类、标签和站点设置。
- 新资源使用从未分配的数字 ID 和新的 Slug。下架设置 `published: false`。改资源链接会清空对应的旧在线探测状态，下次自动探测重新确认。新增图片可随代码放入 `public/site-images/` 或 `public/site-logos/`，并在资源记录中填入相应路径。
- Worker 的 `/admin` 提供留言审核、连接状态修改、编辑推荐和管理员密码修改。编辑推荐仅列出公开资源，每页最多 20 条，保存只更新该资源的推荐状态。推荐资源使用现有的首页角标和推荐优先排序，不新增独立推荐栏目。连接状态管理按需加载，每次读取最多 20 条。在线和大陆直连各有独立的人工覆盖，切回「自动」后显示最近一次有效自动判定。大陆直连探测使用电信、联通和移动的 HTTP(S) 响应，境外对照复用 Cloudflare 自动在线探测。目标官网有 HTTP 响应（包括 403）即视为该节点连通。对照站异常、境外对照未连通或探测证据不足时保留原判定。首页首次显示最多 24 条，可继续加载；普通目录请求走 45 秒边缘缓存。资源编辑在同一个 D1 写入中使目录缓存版本失效，详情仍直接读取最新数据，不触发探测或静态发布。修改密码需要当前密码，保存后所有旧登录会话失效。访客留言、验证码、IP 限流及审核状态继续保存在 D1。原有上传地址继续从 R2 读取。
- 以下命令构建静态页面，并在已配置的测试数据库同步同一版本的目录。同步按 Slug 更新资源，保留留言和仍有效的限流记录，并保留链接没有变化的在线状态、后台确认的直连状态和推荐状态。若网址变更，请指定新网址的直连初始值（通常为 `UNTESTED`）。首次部署前先应用 D1 数据库迁移并配置管理员与留言密钥。

```powershell
npm run workers:static:build
npm run workers:static:catalog -- data/public-catalog.sql
npx wrangler d1 execute DB --remote --config wrangler.static-staging.jsonc --file data/public-catalog.sql --yes
npx wrangler deploy --config wrangler.static-staging.jsonc
```

### 三语前台与资源译文

- 简体中文沿用 `/`、`/about`、`/sites/:slug`；繁體中文、English 分别加 `/zh-hant`、`/en`。语言选择由网址决定，不自动跳转。后台和留言原文不翻译。
- 新增或修改目录资源时，同步维护 `catalog/site-translations.json` 中同一 Slug 的 `zh-Hant` 和 `en`（`name`、`shortDescription`、`description`）。译文保留详情段落中的原链接；只有外部站点本身支持相应语言才增加对应的资源标签。构建会检查发布资源的译文覆盖与链接。
- `/api/v1/sites`、`/api/v1/sites/:slug` 支持 `lang=zh-Hant` 和 `lang=en`。指定时额外返回 `displayName`，简介、正文使用译文；已存在的 `nameZh`/`nameOriginal` 不变。原文和当前译文均可搜索。未传、`zh-Hans` 或不支持的语言按原简体响应。
- 只上线译文时，先应用 D1 迁移，再运行 `npm run workers:static:catalog -- data/site-translations.sql --translations-only`，用 `wrangler d1 execute DB --remote --file data/site-translations.sql` 同步译文。该 SQL 只替换 `site_translations`，不会覆盖资源状态、推荐或留言。Windows / Debian 会从仓库自动同步译文，JSON 资源与留言备份不重复保存该仓库内容。
