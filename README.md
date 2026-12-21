# 爱之家 · 基督教资源导航

**在线演示**：[恩典导航 · gracemap.link](https://gracemap.link/)

本仓库提供「爱之家」的 Next.js + SQLite 本地版和「恩典导航」的 Vite 静态前台、Node.js + SQLite VPS 服务，以及可选的 Cloudflare Workers 支持。在线演示运行在香港 VPS 上。

![爱之家本机首页截图](docs/aifamily-homepage.webp)

*截图来自 Windows 本机运行的爱之家。*

本站整理外部网站、APP 和软件的链接，供访客前往原站查看资源。

## 管理后台

![爱之家后台网站管理页面](docs/aifamily-admin.webp)

*截图使用本机演示数据库中的初始资源。*

## 已实现功能

- 可爱的响应式公开首页，支持桌面和手机。
- 七个默认分类（含赞美诗歌）、分组标签、访问状态、搜索和排序。
- 筛选条件保存在 URL 中，可以刷新和分享。
- 每个资源有独立详情页，再跳转到官方网站。
- 本地版提供初始资源；VPS/Workers 静态版使用仓库中的目录种子。演示站的线上内容和探测结果会单独更新。
- 单管理员后台，首次启动创建账号，不开放注册。
- 网站、分类、标签组和标签的增删改查。资源可设置主分类和多个其他分类，并可填写 Google Play、App Store 链接。
- 分类、标签和网站拖拽排序，网站可跨分类移动。
- 回收站、表格搜索与筛选、推荐/发布状态，以及网站 Logo 和资源配图上传。
- 启用本地后台探测进程后，每小时检查已发布且可见的网站。管理后台也可以手动探测单个网站，大陆直连状态由管理员填写。
- JSON 导入导出，以及本地文件备份脚本。
- `/api/v1` 公开版本化 API 和 OpenAPI 说明，为未来 APP 复用。

## 环境要求

- Windows 11（使用下文的 PowerShell 脚本）
- Node.js 24.15 或更高版本
- npm

项目使用 Node.js 内置 SQLite，不需要安装 MySQL、PostgreSQL、Docker或额外数据库服务。

## 最简单的启动方法

首次使用时，在 PowerShell 中克隆并进入项目目录。

```powershell
git clone https://github.com/new21boomboom/christian-resource-nav.git
cd christian-resource-nav
```

启动脚本会在首次运行时安装依赖并初始化本地数据库。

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
npm ci
npm run db:init
npm run dev -- -H 127.0.0.1
```

生产构建：

```powershell
npm run build
npm start -- -H 127.0.0.1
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

建议先停止网站及后台探测进程，再执行：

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
- `GET /api/v1/openapi`

网站列表支持参数：

- `q`：关键词
- `category`：分类 ID，匹配主分类和附加分类
- `tag`：标签 ID，多个可用逗号或重复参数
- `mainlandAccess`：`ACCESSIBLE`、`INACCESSIBLE`、`UNTESTED` 或 `OTHER`。旧 `availability` 参数仍可使用。
- `sort`：`curated`、`newest`、`checked`、`name`
- `page`、`pageSize`：分页

同一标签组内按“任一匹配”，不同标签组之间按“同时匹配”。未来 APP 应使用这些 API，而不是直接读取 SQLite。

## 访问检测说明

Windows 后台探测进程在启动约 30 秒后开始首轮检查，此后每小时检查已发布且前台可见的网站。日志位于 `data/logs/availability-worker.log` 和 `data/logs/availability-worker-error.log`。

- 收到 HTTP 响应就算探测成功，圆点变绿。连续三次自动探测都未收到 HTTP 响应，圆点变红。
- 网站管理中的“手动探测”按钮可单独检查一个网站。手动成功会恢复绿色并清零计数，手动失败只记录和提示结果。
- 探测使用当前运行电脑的网络，支持受限 HEAD/GET，检查公网地址并限制超时与重定向。
- 首页卡片右下角显示管理员填写的“大陆能否访问”。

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

## 部署

- **Windows 本地或局域网**：使用上面的启动脚本。
- **Linux VPS**：参阅 [VPS 部署示例](vps/README.md)。Vite 构建静态前台，Nginx 提供公开页面，Node.js 提供 API，SQLite 持久化。
- **Cloudflare Workers**：从 `wrangler.*.jsonc.example` 复制所需配置为 `wrangler.<用途>.local.jsonc`，填写自己的 D1、R2、队列及域名绑定，部署时显式传 `--config`。示例不绑定演示站。

前端和第三方应用应使用 `/api/v1`，不要直接访问 SQLite。

## 开源许可证

项目源码采用 MIT 许可证，详见 [LICENSE](LICENSE)。第三方网站标志、图片等素材的权利归各自权利人所有。
