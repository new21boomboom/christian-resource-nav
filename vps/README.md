# Linux VPS 部署示例

此目录包含线上版使用的 Node.js/SQLite 服务、Nginx 配置、systemd 安装脚本和备份工具。配置中的域名是示例，不包含线上数据库、上传文件或密钥。

## 构建

安装 Node.js 24 LTS（24.15 或更新的 24.x 版本），在仓库根目录执行：

```sh
npm ci
OFFLINE_CATALOG=1 npm run vps:build
```

这会生成 `.edge-static/` 和 `data/hk/server.cjs`。将静态文件安装到 `/srv/gracemap/web/`，将服务安装到 `/srv/gracemap/server.cjs`。升级时保留仍可能被缓存 HTML 引用的旧指纹资源。

## 安装前检查

- 安装 Nginx、SQLite CLI 和证书管理工具，建立独立的 `gracemap` 服务用户。启用静态 Brotli/Gzip，或按本机模块调整 Nginx 配置。
- 从本地自托管版初始化一个 SQLite 数据库并创建管理员，再将一致的副本放在 `/var/lib/gracemap/live.sqlite`。也可在隔离环境中迁移已有数据库。让服务账号可写数据库、上传目录及静态快照目录，不要把这些目录设置为公网静态根目录。
- 创建仅 root 可读的 `/etc/gracemap.env`，设置自己的 `PUBLIC_ORIGIN`、随机 `SESSION_SECRET`、`ADMIN_PASSWORD_PEPPER` 和 `COMMENT_SIGNING_SECRET`。迁移已有管理员时应保留匹配的密码 pepper，或明确重新设置密码。启用大陆探测还需要自己的 `GLOBALPING_TOKEN` 和 `ENABLE_PROBES=yes`。
- 用自己的主机名替换 `production.conf`（或测试用的 `hk.conf`）中的示例域名，配置 HTTPS 证书。Node 应仅监听回环地址，由 Nginx 转发请求并重写客户端 IP。
- `units.sh` 会写入系统配置、启动服务和定时器。先审查并调整路径、Node 可执行文件、权限及配置文件，不要在已有站点上直接运行。首次发布使用 `gracemap-publish.service`；不要并发执行多个发布任务。

先在隔离数据库中检查登录、上传、三语页面和探测，再对公网开放。数据库和上传目录应定期备份、保留独立副本并验证恢复；切换正式域名时，应先冻结旧站写入并完成最终数据同步。
