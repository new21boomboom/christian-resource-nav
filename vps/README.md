# 香港 VPS 运行手册

生产切换前，香港站只使用演练副本；不得把测试环境的随机密钥当作原站的密码校验密钥。服务器上只有 Nginx 接受公网流量，Node 仅监听回环 3091，信任 Nginx 重写的客户端地址。测试域禁止后台、挑战及写操作。静态内容及 API 的公开地址不变。

## 构建、发布和检查
- 在项目根目录运行 npm ci、npm run workers:static:build、node scripts/test-hourly-catalog.mjs 和 node vps/build.mjs。静态构建从本地目录生成页面并尝试读取正式站排序，必须看到线上资源匹配数量正确。生产不需要在 VPS 上安装 npm 依赖。
- 在独立目录准备 .edge-static 的内容作为 web/ 和 data/hk/server.cjs。Node 24 LTS，运行目录 /srv/gracemap，数据 /var/lib/gracemap/live.sqlite 及 uploads/，静态快照 pages/（gracemap:www-data，2750），其余数据库和图片仅应用账号可读。部署更新保留旧版本指纹资源直至浏览器缓存过期。
- units.sh 是首次安装用，配置测试站，不可直接覆盖正式站。安装时须已有 /etc/gracemap-test.env、SQLite 副本、证书等。服务 gracemap-serve、gracemap-publish.timer、gracemap-backup.timer。探测 gracemap-probe.timer 在切换前禁用。每日备份目录 /var/backups/gracemap，另需单独保管凭据及异机副本。
- 只对一致备份进行演练：在应用目录用非 root 账号运行 node check.mjs /path/to/backup.sqlite（无 WAL 的独立副本）。脚本会在临时库设置随机测试密码和一条去重探测，绝不写入原数据库。核对 nginx -t、systemctl --failed、journalctl -u gracemap-publish、备份恢复 SHA256 及三语页面。

## 切换检查表
1. 若无旧 pepper 与 Globalping 凭据，由管理员在可信 SSH 交互终端运行 python3 /root/gracemap-prepare.py。只暂存新哈希及配置在 /root/gracemap-pending，不变更任何运行中服务。切换前核实 API 令牌、演练重新登录，单独保管生产配置。新签名密钥使旧会话和验证码失效；若切换时仍有限流窗口，保留原签名密钥或等窗口期结束。
2. 在原 Worker 开维护模式并停止调度与排队写入；确认现有任务排空。重新导出 D1、R2 并与当前构建核对；新库检查外键、完整性、表内容、图片 SHA256。R2 的 catalog-html 是衍生快照，不作上传文件。核实管理员唯一后仅在新库安装新密码哈希，保留原库原哈希。停止香港 API、快照与备份任务后整体替换数据目录，避免残留旧 WAL 文件。
3. /etc/gracemap.env 指向 root 独占的正式配置，先设 AIFAMILY_READ_ONLY=1。禁用测试域 API，加载 production.conf 并通过 nginx -t；启动服务，重新生成并核对 24 页，使用指定解析检查正式域名 HTTPS、登录、详情及缓存头。通过后解除旧 Worker 主域绑定，立刻创建根域 DNS-only A 记录，保留 Google TXT 和 aifamily.sbs 重定向。清除维护变量并重启，仅香港开启探测。把 gracemap.link 证书验证切到 webroot /var/www/acme，运行 certbot reconfigure --cert-name gracemap.link --authenticator webroot --webroot-path /var/www/acme --preferred-challenges http-01 并验收续期，避免长期依赖手动 DNS。原站不删除，至少保留 14 天；不要再用原生产 wrangler 配置直接部署抢回域名。
4. 回滚：暂停香港写入和定时任务，先备份。若已开放写入，将新增修改的留言、投稿、审核、排序、状态及上传文件同步回 D1/R2 并核对，排除 hk_jobs；核对管理员密码方案是否兼容。再撤下 A 记录、恢复原 Worker 自定义域及写入和调度。没有新写入时可跳过反向同步。

## 香港生产性能版发布
- 使用 Debian 的 libnginx-mod-http-brotli-static 和带 gzip_static 的 Nginx。先备份生效配置、web、server.cjs 和 pages。执行 npm run vps:build，核对 Applied live ranking 的数量、三个语言版本和 24 页测试；出现 Using local catalog order 或数量不符时停止发布。
- 在同文件系统暂存完整 web，保留旧指纹资源。一次性发布整个 .edge-static（包括 site-logos/card-v1、_detail、.br 和 .gz），不可仅覆盖单个 HTML。替换原文时必须同步替换或移除旧压缩文件。卡片压缩规则改变时同时更新客户端、生成器和 Nginx 中的 card-v1 版本号。
- 同步 data/hk/server.cjs 和 vps/production.conf（生效文件 /etc/nginx/sites-enabled/gracemap-main），nginx -t 后平滑重载。通过 systemctl start gracemap-publish.service 串行重建三语快照，不要同时从命令行运行 publish。核对三种编码解压结果、指纹资源 immutable、管理与 API 缓存头和定时器状态。若常驻 API 代码也有变化，另安排重启 gracemap-serve。
## 详情页与静态发布
- VPS 的三语详情页按请求读取公开资源，与详情 API 复用同一查询。只缓存各语言 `_detail/fallback.html` 中的前端资源引用。更新详情前端时同步发布三份模板、对应的指纹资源和服务端程序，重启 `gracemap-serve` 以加载新引用。不要用本地资源快照覆盖线上目录。
- 管理后台触发的 `publish-catalog` 更新首页、分类页、专题和访问报告。每小时的 `publish` 还会更新关于本站、信仰声明和投稿。两者都不写资源详情页，不需要给常驻服务增加模板目录的写权限。
- 在仓库根目录执行 `npm run vps:build` 后运行 `node scripts/test-live-detail.mjs`，使用临时 SQLite 数据库验证三语首屏、初始化数据、API、图片顺序和下架行为。

## 备份范围
- 管理后台 ZIP 备份包含 `backup.json`、`uploads/`，以及数据库当前引用的中英文 `site-images/` 配图和 `site-logos/` 图标。导入时一并恢复这些图片，兼容旧版 JSON 和仅含 `uploads/` 的 ZIP。压缩包及解压后内容的上限均为 128 MiB。
- 每日系统备份包含 SQLite、`uploads/`、`site-images/` 和 `site-logos/`。管理员账号、会话密钥和 Globalping 密钥不在 ZIP 中，必须另行安全保管。

## 在线探测复核

大陆探测每 5 分钟调度一次。三网对照缺失或失败时才读取节点池，按运营商从大陆用户网络中随机选择未试过的 ASN 和城市组合，最多再试两轮。保留通过的运营商选点，重新验证整组，目标站只复用最后一次三网通过的对照。查看 `journalctl -u gracemap-probe -g 'mainland_control_recovered|mainland_dispatch_failed'` 区分切换成功和整轮放弃。对照不通过不消耗站点次数。

按北京时间自然日记录，每站每天至多一条有效结果，距上次有效记录至少 18 小时。不确定的结果不写历史，30 分钟、2 小时、6 小时后依次重试（首次未测试站点为 15 分钟、1 小时、6 小时），第四次仍无结论则等次日。未获取有效结果不等于不可直连，不跨日补造记录。人工直连状态不被覆盖。

新网站首次和第二次自动连接失败后，分别在 15 分钟、1 小时后进入复测队列。香港连续失败至少 3 次时，用 Globalping 美国、日本、新加坡节点核实。首次复核通过后按网站记住备用模式，之后每天香港失败即先查新加坡，未确认在线再查日本和美国。香港恢复或主网址更换时清除记忆。部署前执行 db/migrations/0143_remember_overseas_probe.sql。任一境外节点收到 HTTP 响应即视为网络可达，供后续大陆探测作对照。三地均明确连接失败时，还需同组节点成功访问本站 robots.txt 才判为不可用。结果不确定时保留原状态，限额冷却与大陆探测共享。可查看 `journalctl -u gracemap-probe.service -g overseas_verification`，status 为 HTTP 状态码、0（确认失败）或 null（无法判定）。

## 域名、访问日志与搜索引擎

- 启用 production.conf 前，用 Certbot 及 /var/www/acme 为主域和 www.gracemap.link 分别申请同名证书。HTTP 和 www 统一 301 至 HTTPS 主域。续期成功后通过 deploy hook 检查并重载 Nginx。
- 正式站的访问日志和爬虫日志分别为 /var/log/nginx/gracemap-access.log 和 /var/log/nginx/gracemap-crawlers.log。由 Debian 的 /etc/logrotate.d/nginx 每日轮转，保留 14 份。记录时间、主机、方法、路径、协议、状态码、响应大小、耗时、爬虫名称和来源 IP（末列 `$remote_addr`），不记录查询参数或 Cookie。爬虫名称来自 User-Agent，不能用于身份认证。
- IndexNow 只在正式站启用。在 /var/lib/gracemap/indexnow.txt 放置独立生成的 32 位十六进制公开验证值（gracemap:www-data，0640），确认主域根目录下 /indexnow.txt 只返回此值。不要复用任何后台凭据。将 vps/indexnow.service 和 vps/indexnow.timer 以 gracemap-indexnow 为文件名前缀放在 /etc/systemd/system 下，执行 systemctl daemon-reload 和 systemctl enable --now gracemap-indexnow.timer。
- 上线后用 systemctl start gracemap-indexnow.service 首次建立内容基线，只通知三语首页。此后每 15 分钟核对公开内容。/var/lib/gracemap/indexnow.json 记录内容摘要、站点地图日期和待重试的路径，不放入公开目录。接口失败时下次重试，用 journalctl -u gracemap-indexnow.service 查看状态。部署前运行 node scripts/test-indexnow.mjs 进行本地模拟验证。

## 访问统计

- `npm run vps:build` 生成携带访问统计的页面和后台。发布新增的 `analytics-v1.js` 及其压缩版本、Vite 资源、页面模板、`server.cjs` 和生产 Nginx 配置，再重启 API、重建页面。用 `node scripts/test-analytics.mjs` 验证独立测试库、真实 HTTP 请求和后台图表。
- 安装 Debian 的 `python3-maxminddb`，把 `analytics-geo.py`、`analytics-geo-update.sh` 和 `analytics-backup.sh` 放入 `/srv/gracemap`。创建 `gracemap:gracemap` 可写的 `/var/lib/gracemap/geoip`，安装并启用两个同名 systemd timer 与 service。首次启动 `gracemap` 统计前可手动运行 `analytics-geo.service` 安装 DB-IP City Lite。数据库更新失败时会继续用上次下载成功的文件。
- `analytics.sqlite` 与业务数据库分开，启动后自行创建。每日摘要备份位于 `/var/backups/gracemap/analytics`，保留 7 天，仅含汇总、采集起点和资源名称。恢复摘要时停止 `gracemap-serve`，归档现有统计库及 WAL/SHM，把核对完整性的摘要文件安装为 `/var/lib/gracemap/analytics.sqlite`（属主 `gracemap`、权限 0600），再启动服务。用户访问摘要和管理员 IP 摘要会从空表重新积累。

- 访问质量从统计库 `qualityStarted` 起区分，旧数据不回算。原始访问是通过管理员、隐私、已知爬虫等过滤的浏览，等于计入统计、待确认、疑似自动化三项之和。UV 每日去重，质量卡片跨日累加，顶部跨日取日均。待确认与疑似访问不进入趋势、来源、排行或点击率分母。
- 用户操作、来自站内其他页面、有效搜索或外链点击可以确认浏览。无操作时，连续可见至少 10 秒后离开页面也可确认（详情页需已显示 Logo 或配图）。同一访客在同一自然日内可于 30 分钟内确认原浏览，回计原时间。无来源、无交互且页面加载完成后 Logo 加载失败的详情页，若最近 2 小时已有至少两名其他访客在至少两个其他资源上出现同样模式，才列为疑似自动化。该判断不用于封禁。

### 搜索引擎与 AI

- 国内搜索按百度、360、搜狗网页/移动及神马的请求标识分组；搜狗的多词标识由 Nginx 转为单个日志字段。Bytespider 只计入其他爬虫。覆盖率仅统计国内搜索、国际搜索和 AI 搜索对站点地图中页面的 GET 200；不表示收录。新增标识不靠 IP 倒推历史。搜索来源与 AI 推荐均取自已有来源域名统计，和抓取次数分开。

- 部署 vps/crawlers.py 到 /srv/gracemap，创建属主 gracemap、权限 0700 的 /var/lib/gracemap/crawlers。将 crawlers.service 和 crawlers.timer 以 gracemap-crawlers 为前缀安装到 /etc/systemd/system。运行 systemctl daemon-reload、systemctl start gracemap-crawlers.service、systemctl enable --now gracemap-crawlers.timer。
- 仅定时任务通过 SupplementaryGroups=adm 读取 Nginx 访问日志。每小时第 07 和 37 分钟重算北京时间近七日主域名汇总；不导出 IP 和路径。官方地址段每日刷新，连续不可用超过七日则不再核验。后台的 AI 推荐落地次数来自已有访问统计库，不按爬虫请求计算。
- 更新 production.conf 和 server.cjs 后重新发布目录，确认 /llms.txt 可读、匿名请求 /api/admin/analytics/crawlers 返回 401。运行 python scripts/test-crawlers.py 检查分组、去重、时间范围和 IP 脱敏。

## 原创专题与大陆访问报告

- 部署前备份数据库、页面及 Nginx 配置，再按顺序应用 0190、0191 迁移。上线 server.cjs、backup-archive.py、crawlers.py、同版前端资源及模板，配置 production.conf 并检查 nginx -t。运行 gracemap-publish.service，在三种语言下核对 /topics、/reports/mainland-access 及 sitemap.xml。
- 复用已通过对照校验的每日探测，按电信、联通、移动保存 HTTP 状态（0 为网络失败）与毫秒数；更换入口后清除原网址历史。每小时发布时清理超过 30 天的样本，自动汇总到静态页面。后台 ZIP 备份包含历史，旧备份没有历史时从空记录重新积累。
- 直连标签描述网络能否连通；报告的成功率要求三网同轮均为 2xx。速度列表另要求最近有效轮次不超过 48 小时、三网计时完整且目录标为可直连。每类最多列 5 个，按近 7 天三网平均耗时的中位数排序，不改分类展示顺序。

### VPS 运行边界

生产入口为 Node + SQLite，使用系统 DNS、本地上传目录和任务队列。Nginx 覆盖 X-Real-IP，
仅向回环监听的服务转发。不要单独切换旧版代理或应用。旧的 Wrangler 配置仅供历史参考，
不要执行 deploy、恢复 Workers 路由或队列。线上发布从 live.sqlite 读取，不用本地快照覆盖。
发布进程通过独立 publish-lock.sqlite 串行，最多等待 120 秒；文件常驻不代表有锁，不要手动删除。

### 首页语言分流

先安装 Debian 的 libnginx-mod-http-js，复制 vps/grace-locale.js 到 /etc/nginx/grace-locale.js，
再启用 production.conf，执行 nginx -t 后重载。仅根路径使用浏览器语言或手选 gm_locale；
显式语言路径不写偏好。先发布带语言选择监听器的页面，再启用分流。

### 零结果推荐

网站设置中的 AI 搜索默认关闭。启用后仅在关键词搜索无结果时自动发送单条查询到管理员指定的兼容服务；
模型只扩展关键词，本站按原筛选条件从公开卡片中选取最多 4 条。未启用或超限时使用本地主题匹配。
每天按香港时间重置访客请求上限，失败请求也计数。配置和计数保存到 DATA_DIR/search-model.json
（0600，含明文服务密钥，请单独妥善保管），不包含在站点导出包中。更改地址需重新填写密钥。
