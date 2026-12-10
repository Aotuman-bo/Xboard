# WarmRetro 主题交付报告

Warm Retro + Neo-Brutalism 风格的 Xboard 用户端主题。全新独立实现，通过 Xboard 既有主题隔离机制加载，**零后端改动**。

- 主题产物：`theme/WarmRetro/`（config.json + dashboard.blade.php + assets/umi.js）
- 开发源码：`theme-dev/warmretro/`（Vue 3 + TypeScript + Vite）
- 参考风格：u1s1.dev 的暖纸底色 + 硬阴影新粗野主义；文档页左栏目录布局

---

## 1. 架构分析

### 1.1 Xboard 主题机制（现状）

- 主题目录两处：系统主题 `theme/<Name>/`、用户上传主题 `storage/theme/<Name>/`（`app/Services/ThemeService.php`）。
- 每个主题必须包含 `config.json`（名称/版本/配置项 schema）与 `dashboard.blade.php`（入口视图）。
- 后台 `frontend_theme` 设置决定当前主题；`ThemeService::switch()` 将主题目录复制到 `public/theme/<Name>/` 供浏览器加载静态资源。
- `routes/web.php` 渲染 `theme::<Name>.dashboard`，注入 `window.settings`：`title / assets_path / logo / description / i18n / theme_config`。
- 仓库内**没有用户端前端源码**（原主题只有编译产物 `theme/Xboard/assets/umi.js`），因此本主题按同一加载契约从零实现 SPA。

### 1.2 本主题的架构

- 单文件 SPA：Vite 构建产出唯一 `assets/umi.js`（CSS 经 `vite-plugin-css-injected-by-js` 内联），与原版加载方式一致，blade 只需一个 `<script>`。
- **Hash 路由**（`createWebHashHistory`）：后端邮件/支付回跳/快捷登录链接形如 `/#/login?verify=…`、`/#/order/{trade_no}`，hash 路由保证这些深链开箱即用。
- 状态：Pinia（session / site / prefs / toast）。认证 token 存 `localStorage(wr_auth_data)`，登录接口返回的 `auth_data` 已带 `Bearer ` 前缀，原样作为 `Authorization` 头发送。
- 请求层 `src/api/http.ts`：baseURL `/api/v1`；自动附加 `content-language`（多语言）；解包 `{status,message,data}` 信封，对裸响应（order/checkout、notice/fetch、invite/details、server/fetch 等）原样透传；`/user` 路由收到 403 即清除本地凭证并跳登录（与后端 Sanctum 行为一致）。
- 金额一律按「分」换算显示，流量一律按字节换算；套餐周期沿用 legacy 键（month_price / quarter_price / … / reset_price）；getStat、邀请统计按位置数组解析。**所有口径与后端现状逐一对齐，未改任何接口。**

## 2. 主题目录结构

```
theme/WarmRetro/
├── config.json            # name=WarmRetro, version=1.0.0, 配置项 schema
├── dashboard.blade.php    # 入口：注入 window.settings + 加载 assets/umi.js
└── assets/
    └── umi.js             # 单文件构建产物（含全部 CSS）

theme-dev/warmretro/
├── package.json / vite.config.ts / tsconfig.json / index.html
├── .gitignore
└── src/
    ├── main.ts / App.vue / env.d.ts
    ├── api/        http.ts, index.ts（guest/passport/user 全量 typed API）
    ├── stores/     session.ts, site.ts, prefs.ts, toast.ts
    ├── router/     index.ts（hash 路由 + auth/guest 守卫）
    ├── i18n/       zh-CN.ts, en-US.ts, index.ts（各 ~250 key）
    ├── styles/     tokens.css, base.css, table.css
    ├── utils/      format.ts, loader.ts, order.ts
    ├── components/
    │   ├── ui/       17 个基础组件（按钮/输入/卡片/徽章/弹窗/标签页/选择器/
    │   │             空态/加载/提示/进度/开关/分页/Toast/验证码/二维码）
    │   ├── layout/   AppHeader, AppFooter, PixelLogo
    │   └── business/ PlanCard, TrafficOverview, StatCard, KnowledgeLayout
    └── pages/      17 个页面组件
```

## 3. 设计 Tokens（`src/styles/tokens.css`）

| Token | Light | Dark |
|---|---|---|
| background | `#f5efe5` | `#211e19` |
| surface | `#fbf6ee` | `#2a2620` |
| surface-secondary / sunken | `#f0e8dc` / `#ece3d4` | `#332e27` / `#1b1915` |
| primary | `#b5d69a` | `#a8cc8c` |
| accent | `#c66a43` | `#d98a63` |
| text | `#29251f` | `#ece5d8` |
| border-strong | `#29251f` | `#ece5d8` |
| shadow-color | `#29251f` | `#12100c` |

- 硬阴影：`--shadow-hard: 2px 3px 0 var(--shadow-color)`（小件 `1px 2px 0`）。
- 圆角：6 / 10 / 14px 三档。
- 按钮按压反馈：`:active` 位移 `translate(2px,3px)` + 阴影收拢，模拟物理按下。
- 数字/金额/订单号/邀请码/流量值统一 `--font-mono`；标题眉题（eyebrow）用 mono 大写 + 字距。
- 暗色模式：`[data-theme='dark']` 独立 token 覆盖；`localStorage(wr_theme_mode)` 持久化；`auto` 跟随 `prefers-color-scheme`；后台主题配置 `default_theme_mode` 可设默认值。
- 像素元素仅点缀：四格 PixelLogo、加载动画三像素块、404 像素字；整体为现代传统 Web 布局。

## 4. 文件清单

源码 60 个文件（见 §2 目录树）：pages 17、components/ui 17、components/layout 3、components/business 4、stores 4、api 2、i18n 3、styles 3、utils 3、router 1、入口 3。
产物 3 个文件：`theme/WarmRetro/{config.json, dashboard.blade.php, assets/umi.js}`。
配套：`theme/.gitignore` 增加 `!WarmRetro` 白名单一行（与 Xboard/v2board 同待遇，使产物可入库）。

## 5. 页面说明

| 路由 | 说明 |
|---|---|
| `/#/login` | 登录/注册分段标签 + 忘记密码 + 邮箱验证码登录四模式；验证码按后台配置渲染 recaptcha v2/v3/turnstile；注册支持 `?tab=register&code=` 邀请码；`?verify=` 走 token2Login；60s 发信冷却、域名白名单提示、TOS |
| `/#/dashboard` | 真实 API：套餐卡/流量总览/待支付订单/进行中工单/已邀请数/余额佣金/公告侧栏；封禁/到期/流量尽横幅按真实状态显示 |
| `/#/plan` | 套餐卡片 + 周期选择弹窗（legacy 周期键）、优惠券校验与折扣预览；下单仅调 `order/save` 后跳订单详情 |
| `/#/order` | 文档式表格 + 状态分段标签（全部/待支付/开通中/已完成/已取消）；支付/详情/取消 |
| `/#/order/:tradeNo` | 金额明细、支付方式网格、手续费按 `round(total*percent/100)+fixed` 展示；checkout type 1 跳转 / 0 二维码 / -1 已支付；3s 轮询 order/check（上限 600s） |
| `/#/subscribe` | 订阅 URL 复制、二维码弹窗、Clash/Shadowrocket/sing-box/Hiddify/NekoBox/V2Box 一键导入 scheme、重置订阅（二次确认） |
| `/#/traffic` | 进度条 + 每日 CSS 柱状图 + 明细表；实际消耗按 `(u+d)*rate` 展示，与后端口径一致 |
| `/#/ticket`、`/#/ticket/:id` | 列表 + 新建弹窗（主题/等级/内容）；详情为聊天气泡（is_me），回复/关闭走原接口 |
| `/#/invite` | 5 张统计卡（位置数组）、生成邀请码、复制链接、划转余额（分）、提现（通道来自 userConfig）、明细 pagination |
| `/#/profile` | 账户 KV、到期/流量提醒开关（user/update）、改密（含确认校验）、登录设备列表与下线、Telegram 绑定 |
| `/#/knowledge`、`/#/knowledge/:id` | 文档布局：顶栏 + 左侧 sticky 目录 + 内容区；搜索 350ms 防抖；language 参数跟随当前语言；移动端目录抽屉 |
| `/#/notice` | 公告列表 5/页 + 详情弹窗（v-html 后端富文本） |
| `/#/gift` | 礼品卡查询/兑换/记录 |
| `/#/nodes` | 节点在线徽章、类型/倍率/状态表；无订阅时提示需有效订阅 |
| 404 | 像素风 404 + 返回首页 |

响应式：≥1025px 顶部导航 pills；≤1024px 汉堡 + 右侧抽屉；表格窄屏隐藏次要列；641px 与 1440px 均无横向溢出。

## 6. 业务逻辑保留报告（对照任务书第八节 16 条禁令）

1. 未删除任何原有业务功能——原主题全部用户端能力均有对应页面/入口。
2. 未删除或修改后端 API——`app/`、`routes/` 零改动（git 可验证）。
3. 未修改 API 请求参数——参数名/类型与 V1 控制器逐一对齐（含 invite/save 为 GET、order/getPaymentMethod 单数等细节）。
4. 未修改接口返回数据结构——仅消费，信封与裸响应分别处理。
5. 未修改数据库结构——无任何 migration/DDL；测试亦未写库。
6. 未修改认证授权——沿用 Sanctum token；403 即登出；路由守卫仅前端跳转，不替代后端校验。
7. 未修改支付逻辑——checkout/轮询/手续费展示均按后端返回渲染。
8. 未修改订阅生成逻辑——仅展示 getSubscribe 与重置接口。
9. 未修改订单状态处理——状态码 0/1/2/3/4 原样映射文案。
10. 未修改套餐购买规则——周期/优惠券/折扣仅调用 coupon/check 与 order/save。
11. 未修改流量统计规则——倍率、重置时间均取自接口。
12. 未修改工单提交回复逻辑——ticket/save、reply、close 原接口。
13. 未删除多语言——zh-CN/en-US 全量文案 + `content-language` 头 + 知识库 language 参数。
14. 未删除验证码——recaptcha v2/v3、turnstile 三套按后台配置渲染。
15. 无静态假数据——所有页面数据来自真实接口（空态即接口空结果）。
16. 未绕过权限校验——无订阅时节点页等按后端拒绝结果提示，不伪造数据。

仓库改动面：新增 `theme/WarmRetro/`、`theme-dev/warmretro/`，`theme/.gitignore` 加一行白名单。后端、数据库、原主题文件均未触碰。

## 7. 测试结果

环境：本地 Docker 实例 `127.0.0.1:7001`（真实后端），Vite dev proxy 联调；browser-use 实测 + 无头 Chrome 1440×900 桌面截图。测试账号经 UI 正常注册。

已验证（真实接口、浏览器操作）：
- 注册 → 自动登录 → 仪表盘；登录/登出；登录页四模式 UI。
- 工单：创建 #1 → 回复 → 关闭，全链路。
- 邀请：统计真实数据（10% 佣金率）、生成邀请码、复制链接。
- 个人中心：账户信息、通知开关、登录设备列表渲染。
- 空态/边缘：订阅（无套餐）、流量（0 用量）、套餐（无公开套餐）、知识库/公告（空）、礼品卡（无记录）、节点（需订阅提示）、404。
- 暗/亮切换 + 持久化 + auto 跟随；中/英切换 + 持久化 + 请求头。
- 移动端抽屉导航（641px）；641px 与 1440px 均无横向溢出。
- 桌面 1440px：登录/仪表盘/订单/流量/知识库（左栏目录）/邀请/个人中心 + 暗色仪表盘截图核对。
- 控制台：全程无 error/warning。
- 修复过的问题：无套餐用户误报「流量已用尽」（isActive 需 plan_id 非空）；订单取消入口补齐；若干模板/结构小 bug。

未实测（经用户确认跳过）：
- 购买→支付→轮询 E2E：实例无公开套餐/支付方式，用户不同意创建临时测试数据。代码已按接口契约逐行核对。
- 运行实例实机切换主题：用户选择跳过后台切换；主题文件已安装到实例 `storage/theme/WarmRetro`，启用步骤见 §9。
- 验证码/邮箱验证真实触发：实例关闭了这些开关，渲染与提交路径已按配置实现。

## 8. 构建结果

- `vite v6.4.6`，1841 modules，构建 1.91s。
- 产物：`theme/WarmRetro/assets/umi.js` **447.71 kB（gzip 146.12 kB）**，单文件、CSS 内联、无外部 chunk。
- 命令：`cd theme-dev/warmretro && npm install && npm run build`。
- 开发：`npm run dev`（端口 5173，`/api` 代理目标在 `vite.config.ts` 中改为你自己的后端地址）。

## 9. 安装与启用

三种方式任选：

1. **随仓库内置**（本仓库已就位）：`theme/WarmRetro/` 已存在 → 管理后台「主题管理」切换为 WarmRetro（即 `frontend_theme=WarmRetro`）。
2. **后台上传 zip**：将 `WarmRetro/` 目录打包 zip（config.json 在包内根或一层目录下均可）→ 后台主题管理上传 → 安装到 `storage/theme/WarmRetro` → 切换启用。
3. **手动复制**：把 `theme/WarmRetro/` 复制到服务器 `storage/theme/WarmRetro/`（或 `theme/WarmRetro/`）→ 后台切换。

启用后首次访问时 `ThemeService` 自动复制到 `public/theme/WarmRetro/`。主题配置项：`default_theme_mode`（auto/light/dark）、`custom_html`（页脚自定义 HTML，原样输出）。
回滚：后台切回 Xboard 即可，原主题文件未被改动。

## 10. 升级兼容性

- 主题完全隔离于 `theme/WarmRetro`（或 `storage/theme`），Xboard 核心升级不覆盖、不冲突；唯一核心仓库改动是 `theme/.gitignore` 白名单一行。
- 加载契约与原版一致（`window.settings` + 单 umi.js），后端 blade 注入字段未增减。
- zip 覆盖更新走 `ThemeService::upload` 的版本比较（config.json `version` 递增才允许覆盖），且保留用户已填主题配置。
- Hash 深链（`/#/login?verify=`、`/#/order/{trade_no}`、邀请注册链接）与后端现有生成逻辑保持兼容。
- 若后端未来新增接口字段：本主题只读已知字段，新增字段不会破坏渲染；如需展示新能力，在 `src/api/index.ts` 增补类型即可，重新 build 覆盖 umi.js。