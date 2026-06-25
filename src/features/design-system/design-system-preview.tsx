"use client";

import { FileArchive, Upload } from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { Button, ButtonLabel } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { StatusPill } from "@/components/ui/status-pill";
import { SummaryCard } from "@/components/ui/summary-card";

const colors = [
  ["背景", "--bg", "#f5f4ed"],
  ["表面", "--surface", "#faf9f5"],
  ["暖表面", "--surface-warm", "#e8e6dc"],
  ["正文", "--fg", "#141413"],
  ["次正文", "--fg-2", "#3d3d3a"],
  ["弱文本", "--muted", "#5e5d59"],
  ["元信息", "--meta", "#87867f"],
  ["品牌色", "--accent", "#c96442"],
];

export function DesignSystemPreview() {
  return (
    <AppShell clearDisabled footerRule="开发预览：组件、变量和布局必须复用现有设计系统">
      <main>
        <section className="hero" id="upload">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">Design System Preview</p>
              <h1>设计系统预览</h1>
              <p className="lead">用于在开发环境验证颜色、字体、按钮、表单、卡片、状态和响应式布局的还原质量。</p>
              <div className="hero-actions">
                <Button type="button" variant="primary">
                  <Upload size={18} aria-hidden="true" />
                  主按钮
                </Button>
                <Button type="button" variant="secondary">
                  次按钮
                </Button>
                <Button type="button" variant="ghost">
                  幽灵按钮
                </Button>
              </div>
            </div>

            <Panel className="upload-panel">
              <div className="dropzone">
                <div className="drop-icon" aria-hidden="true">
                  <Upload />
                </div>
                <div>
                  <h2>上传区域状态</h2>
                  <p>复用首页 Dropzone 的尺寸、背景、虚线边框、图标块和文本层级。</p>
                </div>
              </div>
              <div className="settings-grid">
                <Field id="previewSuffix" label="文本输入" defaultValue="_jpg" />
                <Field id="previewLimit" label="只读输入" value="2MB" readOnly />
                <Field id="previewDate" label="日期命名" value="2026-06-25.zip" readOnly />
              </div>
            </Panel>
          </div>
        </section>

        <section className="workspace" id="queue">
          <div className="container workspace-grid">
            <div className="preview-stack">
              <Panel>
                <SectionHeader title="颜色变量" description="来自 temp HTML 的设计 token，集中定义在 design-system.css。" />
                <div className="preview-grid" style={{ marginTop: "var(--space-5)" }}>
                  {colors.map(([label, token, value]) => (
                    <div className="swatch" key={token}>
                      <div className="swatch-color" style={{ background: value }} />
                      <div>
                        <strong>{label}</strong>
                        <p className="mono">{token}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <SectionHeader
                  title="按钮与表单"
                  description="按钮支持 primary、secondary、ghost、disabled、busy；输入统一使用 Field。"
                />
                <div className="hero-actions">
                  <Button type="button" variant="primary">
                    <FileArchive size={18} aria-hidden="true" />
                    下载 ZIP
                  </Button>
                  <Button type="button" variant="secondary" busy>
                    转换中
                  </Button>
                  <Button type="button" variant="secondary" disabled>
                    禁用
                  </Button>
                  <ButtonLabel variant="primary">Label 按钮</ButtonLabel>
                </div>
              </Panel>

              <Panel>
                <SectionHeader title="队列表格" description="桌面使用表格，窄屏降级为字段组。" />
                <div className="summary-row" aria-label="处理摘要">
                  <SummaryCard label="PDF 数量" value="3" />
                  <SummaryCard label="预计页数" value="24" />
                  <SummaryCard label="需压缩" value="7" />
                  <SummaryCard label="ZIP 状态" value="可下载" />
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>PDF</th>
                        <th>输出文件夹</th>
                        <th>页数</th>
                        <th>压缩</th>
                        <th>进度</th>
                        <th>状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td data-label="PDF">
                          <div className="file-name">
                            <span className="file-chip">PDF</span>
                            <span>
                              <strong>合同扫描件</strong>
                              <span>3.4MB</span>
                            </span>
                          </div>
                        </td>
                        <td className="mono" data-label="输出文件夹">
                          合同扫描件_jpg
                        </td>
                        <td className="mono" data-label="页数">
                          9
                        </td>
                        <td data-label="压缩">超过 2MB 的页自动压缩</td>
                        <td data-label="进度">
                          <Progress value={72} label="预览进度" />
                        </td>
                        <td data-label="状态">
                          <StatusPill status="running">转换中</StatusPill>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>

            <aside className="side-stack" id="output">
              <Panel>
                <SectionHeader title="卡片状态" description="用于空状态、错误提示和辅助说明。" />
                <div className="folder-preview">
                  <EmptyState title="等待转换结果">生成后会列出每个 PDF 对应的 JPG 文件夹。</EmptyState>
                  <EmptyState title="文件未加入队列" tone="error">
                    仅用于预览错误态的边框、背景和文本样式。
                  </EmptyState>
                </div>
              </Panel>

              <Panel>
                <SectionHeader title="状态胶囊" description="队列中的 ready、running、done、error 状态。" />
                <div className="folder-preview">
                  <StatusPill status="ready">待处理</StatusPill>
                  <StatusPill status="running">转换中</StatusPill>
                  <StatusPill status="done">已完成</StatusPill>
                  <StatusPill status="error">需检查</StatusPill>
                </div>
              </Panel>
            </aside>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
