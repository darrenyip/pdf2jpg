<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# PDF 批量转 JPG 工具

## 项目整体介绍

这是一个基于 Next.js App Router 的纯前端 PDF 批处理工具。用户可一次上传多个 PDF，浏览器端使用 `pdfjs-dist` 将页面渲染为 JPG，使用 `browser-image-compression` 将单张图片控制在 2MB 以内，使用 `jszip` 按 PDF 文件名创建文件夹并生成日期命名的 ZIP，最后通过 `file-saver` 触发下载。

当前视觉系统迁移自 `temp/pdf-batch-converter.html`，目标是保持原始页面的视觉、布局、间距、颜色、字体层级和交互状态一致，同时将单文件 HTML 拆分为可维护、可复用、可扩展的组件体系。

## 前端目录结构

- `src/app/`：Next.js 路由入口、根布局、全局样式导入。
- `src/app/page.tsx`：产品主页面，组合 PDF 转换工作台。
- `src/app/design-system/page.tsx`：开发环境专用设计系统预览页，生产环境不可见。
- `src/styles/design-system.css`：设计变量、基础 reset、布局规则和原 HTML 迁移来的核心组件样式。
- `src/components/ui/`：通用 UI 组件，如 `Button`、`Panel`、`Field`、`SectionHeader`、`SummaryCard`、`StatusPill`、`Progress`、`EmptyState`、`AppShell`。
- `src/features/converter/`：PDF 转 JPG 业务功能、状态模型、PDF 渲染、压缩、ZIP 打包逻辑。
- `src/features/design-system/`：设计系统预览页面的前端组件。
- `src/lib/`：跨功能复用的小工具函数。
- `temp/`：原始 HTML 参考文件，只作为迁移和视觉校对来源，不作为运行时代码依赖。

## 设计系统架构

设计系统以 CSS 变量为基础，变量集中在 `src/styles/design-system.css` 的 `:root` 中：

- 颜色：`--bg`、`--surface`、`--surface-warm`、`--fg`、`--muted`、`--accent`、`--success`、`--warn`、`--danger` 等。
- 字体：`--font-display`、`--font-body`、`--font-mono`。
- 字号：`--text-xs` 到 `--text-4xl`。
- 间距：`--space-1` 到 `--space-12`，页面纵向节奏使用 `--section-y-*`。
- 圆角：`--radius-sm`、`--radius-md`、`--radius-lg`、`--radius-pill`。
- 阴影和动效：`--elev-raised`、`--focus-ring`、`--motion-*`、`--ease-standard`。
- 容器：`--container-max` 和桌面/平板/手机 gutter。

页面级布局沿用原 HTML 的 `topnav`、`hero-grid`、`workspace-grid`、`summary-row`、`side-stack` 等结构。响应式断点为 `980px` 和 `560px`，窄屏下导航隐藏、双栏布局改为单栏、表格转为字段组。

## 组件复用规范

- 开发页面时，必须优先复用 `src/components/ui/` 中已有组件。
- 只有在现有组件无法满足需求时，才新增组件。
- 如果已有组件可以通过 `props`、`variant`、`className`、`children` 或组合方式扩展，应优先扩展，而不是重新创建相似组件。
- Button 类交互必须使用 `Button` 或 `ButtonLabel`，不要直接手写重复的按钮 class。
- 卡片容器必须使用 `Panel`；空状态必须使用 `EmptyState`；表单输入优先使用 `Field`。
- 状态展示统一使用 `StatusPill`，进度展示统一使用 `Progress`。
- 页面壳、顶部导航和页脚优先复用 `AppShell`。
- 新增业务功能时，将业务状态、处理逻辑放在对应 `src/features/*/` 内，避免塞进 `src/app/page.tsx`。
- 可复用工具函数放在 `src/lib/` 或 feature 内部的 `*-utils.ts`，不要在页面组件中重复定义。

## 后续开发注意事项

- 保持 `temp/pdf-batch-converter.html` 的视觉还原优先级：颜色、间距、字体层级、圆角、阴影、hover、focus、disabled、busy 状态都应与现有设计系统一致。
- 修改设计变量时，必须检查 `/design-system` 预览页和首页，确认核心组件没有发生意外偏移。
- `/design-system` 仅用于开发环境查看，不应承载业务逻辑或生产入口。
- PDF 处理必须保留在浏览器端执行，不要把用户文件上传到服务端。
- PDF 渲染、图片压缩、ZIP 打包属于高内存操作；后续增加并发时要限制并发数量，避免大 PDF 导致浏览器卡死。
- 下载文件命名规则保持为当天日期：`YYYY-MM-DD.zip`。
- 文件夹命名规则保持为 `PDF 文件名 + 后缀`，默认后缀为 `_jpg`。
- 单张 JPG 目标上限保持为 2MB，如需调整必须同步更新 UI 文案、处理参数和设计系统预览。
- 新增图标优先使用 `lucide-react`，保持按钮内图标尺寸为 `18px` 左右。
- 运行校验至少执行 `npm run lint`；涉及构建或依赖变更时再执行 `npm run build`。
