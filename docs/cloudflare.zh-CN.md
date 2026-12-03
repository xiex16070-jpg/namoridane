# Cloudflare Pages 根路径部署

本站的独立仓库为 `xiex16070-jpg/namoridane`。Cloudflare 构建从仓库的公开发布数据生成根路径站点，输出到 `dist-cloudflare/`。原 GitHub Pages 使用 `npm run build:public` 生成 `dist/`，继续在 `/namoridane/` 下提供服务。

## 本地预览

使用 Node.js 24（本次实测 24.14.1），在仓库根目录依次运行以下命令。

```sh
npm ci
npm run build:cloudflare
npm run preview:cloudflare
```

打开 `http://127.0.0.1:8788/`。Wrangler 在本地模拟 Pages，能检查真实的 301、404、响应头和目录页。图片和公开索引在临时目录单独生成，完成后清理。现有 `public/data/` 内的本地审核索引可以继续使用。[Wrangler 本地预览](https://developers.cloudflare.com/pages/functions/local-development/)

## 首次连接独立仓库

1. 在 Cloudflare 的 **Workers & Pages → Create application → Pages** 选择连接现有 Git 仓库。让 Cloudflare GitHub App 访问 `xiex16070-jpg/namoridane`。
2. 生产分支选择 `main`，框架预设选择 **None**，根目录使用仓库根目录，构建命令填写 `npm run build:cloudflare`，输出目录填写 `dist-cloudflare`。
3. 为 **Production** 和 **Preview** 同时设置以下构建变量。默认的本地预览地址仅用于开发，Pages 构建会检查是否已配置生产域名。
4. 准备发布时在面板中创建部署。构建成功后，用生产 URL 打开一张绘日记详情和一条故事线，核对它们的 canonical 和分享图。继续使用现有 GitHub Pages 或独立设置自定义域名，均由维护者决定。[Git 集成设置](https://developers.cloudflare.com/pages/get-started/git-integration/) · [构建配置](https://developers.cloudflare.com/pages/configuration/build-configuration/)

| 构建变量 | 值 |
| --- | --- |
| `NODE_VERSION` | `24.14.1` |
| `NAMORI_SITE_ORIGIN` | 生产站的完整 HTTPS 源站地址，如所选项目的 `https://<项目名>.pages.dev`，或已经绑定的自定义域名。只填协议与域名。 |

本配置将 canonical、Open Graph、JSON-LD、sitemap 和 robots.txt 中的地址写成同一生产域名。预览分支也要指定该生产域名。Cloudflare 默认给预览部署发送 `X-Robots-Tag: noindex`。[Node 版本选择](https://developers.cloudflare.com/pages/configuration/build-image/) · [预览部署](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

## 后台保存与发布

在 **Settings → Build → Branch control** 保持生产分支自动部署开启。本站管理员在 `/admin/` 保存内容后，编辑器向独立仓库的 `main` 写入提交。Cloudflare 接收该分支的推送，重新生成公开数据、作品页、图片与索引。到 **Deployments** 核对提交 SHA 和构建状态。构建成功后，生产站才会展示新内容。GitHub Pages 的 Actions 有独立的部署状态。这两条流程均从本站仓库读取内容，本站已停止同步原项目。日常编辑无需设置 Cloudflare API 令牌。[自动部署和分支控制](https://developers.cloudflare.com/pages/configuration/git-integration/)

## 路由、缓存和容量

- 首页、日期检索、其他栏目、已公开的作品及故事线均有可直接访问的静态 HTML。新域名上带 `/namoridane/` 前缀的旧路径会以 301 转到根路径，既有的 `/#/item/…` 链接由客户端转换。旧 GitHub 域名仍由 GitHub 管理。无效地址返回三语 404 和首页链接。[路径规则](https://developers.cloudflare.com/pages/configuration/redirects/) · [目录页与 404](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- 带内容哈希的脚本和样式缓存一年。HTML 与稳定文件名的数据、画作可通过 ETag 重新验证，后台更正描述或替换同名图片后，浏览器刷新即可得到新版本。自定义域名如有额外的全站缓存规则，需留意这些规则是否会延长旧页面的缓存时间。[Pages 缓存](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [自定义响应头](https://developers.cloudflare.com/pages/configuration/headers/)
- 每次构建统计文件数量、最大单文件和总体积，并检查各日记大图、缩略图、原图和 HTML。按免费方案检查最多 20,000 个文件，每个文件最多 25 MiB。Pages 的构建时限为 20 分钟。最终的云端用时以部署记录为准。[Pages 限制](https://developers.cloudflare.com/pages/platform/limits/)

2026 年 12 月 3 日，本机用 Node 24.14.1 完成根路径构建。加入静态首屏后的最终产物包含 4,716 个文件，共 284.59 MiB，最大文件 1.73 MiB。Wrangler 4.170.0 和 Chrome 验证了 1,037 篇绘日记、41 条故事线和 219 项其他画作的公开索引，抽查的作品与故事线可以直接打开、刷新。旧路径的 301 保留查询参数，数据重新验证返回 304，无效地址返回 404。该次测试在本机完成。
