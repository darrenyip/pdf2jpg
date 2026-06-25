"use client";

import { useMemo, useRef, useState } from "react";
import { Download, FileArchive, Folder, Upload } from "lucide-react";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { AppShell } from "@/components/ui/app-shell";
import { Button, ButtonLabel } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { StatusPill } from "@/components/ui/status-pill";
import { SummaryCard } from "@/components/ui/summary-card";
import { todayName } from "@/lib/date";
import {
  cleanPdfName,
  createLog,
  estimatePages,
  folderName,
  formatSize,
  needsCompression,
  type LogItem,
  type OutputFolder,
  type QueueItem,
  statusLabel,
} from "@/features/converter/converter-utils";
import { processPdfToJpgs } from "@/features/converter/pdf-processing";

const initialLog: LogItem = {
  id: "initial",
  time: "--:--",
  message: "等待选择 PDF 文件。",
};

function makeQueueItem(file: File): QueueItem {
  return {
    id: crypto.randomUUID(),
    file,
    name: file.name,
    size: file.size,
    pages: estimatePages(file),
    compressedPages: needsCompression(file.size) ? estimatePages(file) : 0,
    progress: 0,
    status: "ready",
  };
}

export function PdfConverterApp() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [logs, setLogs] = useState<LogItem[]>([initialLog]);
  const [suffix, setSuffix] = useState("_jpg");
  const [dragging, setDragging] = useState(false);
  const [running, setRunning] = useState(false);
  const [lastError, setLastError] = useState("");
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [folders, setFolders] = useState<OutputFolder[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const date = useMemo(() => todayName(), []);
  const zipFileName = `${date}.zip`;
  const allDone = items.length > 0 && items.every((item) => item.status === "done") && Boolean(zipBlob);
  const startButtonDisabled = items.length === 0;
  const startButtonBusy = running;
  const startButtonVariant = items.length ? "primary" : "secondary";
  const startButtonText = running ? "转换中" : allDone ? "重新转换" : items.length ? "开始转换" : "请先选择 PDF";
  const totalPages = items.reduce((sum, item) => sum + item.pages, 0);
  const compressedPages = items.reduce((sum, item) => sum + item.compressedPages, 0);

  function log(message: string) {
    setLogs((current) => [createLog(message), ...current.filter((item) => item.id !== "initial")]);
  }

  function updateItem(id: string, patch: Partial<QueueItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function resetOutput() {
    setZipBlob(null);
    setFolders([]);
  }

  function changeSuffix(value: string) {
    setSuffix(value);
    resetOutput();
    setItems((current) =>
      current.map((item) => ({
        ...item,
        progress: 0,
        status: item.status === "error" ? item.status : "ready",
      })),
    );
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList || running) return;

    const selected = Array.from(fileList);
    const incoming = selected.filter((file) => file.name.toLowerCase().endsWith(".pdf"));
    const rejected = selected.length - incoming.length;
    let added = 0;

    setItems((current) => {
      const next = [...current];

      for (const file of incoming) {
        const duplicate = next.some((existing) => existing.name === file.name && existing.size === file.size);
        if (duplicate) continue;

        next.push(makeQueueItem(file));
        added += 1;
      }

      return next;
    });

    resetOutput();
    setLastError("");

    if (added) {
      log(`已加入 ${added} 个 PDF，等待开始转换。`);
    }

    if (rejected) {
      const message = `${rejected} 个文件不是 PDF，已跳过。`;
      setLastError(message);
      log(message);
    }

    if (incoming.length && added === 0 && !rejected) {
      const message = "这些 PDF 已经在队列里，未重复加入。";
      setLastError(message);
      log(message);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function startConversion() {
    if (!items.length || running) return;

    setRunning(true);
    setLastError("");
    resetOutput();
    log("开始逐个 PDF 转 JPG。");

    const zip = new JSZip();
    const nextFolders: OutputFolder[] = [];
    let hasErrors = false;

    try {
      for (const item of items) {
        const targetFolderName = folderName(item.name, suffix);
        const zipFolder = zip.folder(targetFolderName);

        if (!zipFolder) continue;

        try {
        updateItem(item.id, { status: "running", progress: 0, compressedPages: 0 });

        const result = await processPdfToJpgs(item.file, {
          onProgress: (progress, _page, totalPages) => {
            updateItem(item.id, { progress, pages: totalPages });
          },
          onPageCompressed: (page) => {
            log(`${cleanPdfName(item.name)} 第 ${page} 页超过 2MB，已自动压缩。`);
          },
        });

        for (const page of result.pages) {
          zipFolder.file(page.name, page.blob);
        }

        updateItem(item.id, {
          pages: result.pageCount,
          compressedPages: result.compressedPages,
          progress: 100,
          status: "done",
        });
        nextFolders.push({ name: targetFolderName, count: result.pageCount });
        log(`${cleanPdfName(item.name)} 已完成，JPG 已归入独立文件夹。`);
        } catch (error) {
        hasErrors = true;
        const message = error instanceof Error ? error.message : "转换失败。";
        updateItem(item.id, { status: "error", message });
        setLastError(`${cleanPdfName(item.name)}：${message}`);
        log(`${cleanPdfName(item.name)} 转换失败：${message}`);
        }
      }

      if (nextFolders.length) {
        const generated = await zip.generateAsync({ type: "blob" });
        setZipBlob(generated);
        setFolders(nextFolders);
        log(hasErrors ? "部分文件已完成打包，请检查失败项。" : `所有文件夹已打包为 ${zipFileName}。`);
      } else {
        setZipBlob(null);
        setFolders([]);
        log("没有成功生成的 JPG，未创建 ZIP。");
      }
    } finally {
      setRunning(false);
    }
  }

  function clearQueue() {
    if (running) return;

    setItems([]);
    setLastError("");
    resetOutput();
    setLogs([initialLog]);
  }

  function downloadZip() {
    if (!zipBlob) return;

    saveAs(zipBlob, zipFileName);
    log(`已准备下载 ${zipFileName}。`);
  }

  return (
    <AppShell clearDisabled={running || items.length === 0} onClear={clearQueue}>
      <main>
        <section className="hero" id="upload" data-od-id="hero">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">PDF 批处理工作台</p>
              <h1>把一批 PDF 稳定拆成 JPG 文件夹。</h1>
              <p className="lead">
                上传多个 PDF 后，系统会按文件逐页转成 JPG；单张图片超过 2MB 时自动压缩，最后按当天日期生成一个 ZIP 包。
              </p>
              <div className="hero-actions">
                <ButtonLabel variant="primary" htmlFor="fileInput">
                  <Upload size={18} aria-hidden="true" />
                  选择 PDF
                </ButtonLabel>
                <Button
                  type="button"
                  variant={startButtonVariant}
                  disabled={startButtonDisabled}
                  aria-disabled={running || startButtonDisabled}
                  busy={startButtonBusy}
                  onClick={startConversion}
                >
                  <FileArchive size={18} aria-hidden="true" />
                  {startButtonText}
                </Button>
              </div>
            </div>

            <Panel className="upload-panel">
              <div
                className={`dropzone${dragging ? " dragging" : ""}`}
                id="dropzone"
                aria-describedby="dropHelp"
                onDragEnter={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  addFiles(event.dataTransfer.files);
                }}
              >
                <input
                  ref={fileInputRef}
                  id="fileInput"
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  aria-label="上传 PDF 文件"
                  onChange={(event) => addFiles(event.target.files)}
                />
                <div className="drop-icon" aria-hidden="true">
                  <Download />
                </div>
                <div>
                  <h2>拖入 PDF，或点击选择</h2>
                  <p id="dropHelp">支持一次选择多个 PDF。每个 PDF 转换后的 JPG 会进入独立文件夹。</p>
                </div>
              </div>

              <div className="settings-grid" aria-label="输出设置">
                <Field id="suffixInput" label="文件夹后缀" value={suffix} autoComplete="off" onChange={(event) => changeSuffix(event.target.value)} />
                <Field id="limitInput" label="单图上限" value="2MB" readOnly />
                <Field id="dateInput" label="ZIP 日期名" value={zipFileName} readOnly />
              </div>
            </Panel>
          </div>
        </section>

        <section className="workspace" id="queue" data-od-id="workspace">
          <div className="container workspace-grid">
            <Panel>
              <SectionHeader
                title="批处理队列"
                description="每一行代表一个 PDF；转换完成后会生成一个同名文件夹。"
                action={
                  <Button
                    type="button"
                    variant={startButtonVariant}
                    disabled={startButtonDisabled}
                    aria-disabled={running || startButtonDisabled}
                    busy={startButtonBusy}
                    onClick={startConversion}
                  >
                    <FileArchive size={18} aria-hidden="true" />
                    {startButtonText}
                  </Button>
                }
              />

              <div className="summary-row" aria-label="处理摘要">
                <SummaryCard label="PDF 数量" value={items.length} />
                <SummaryCard label="预计页数" value={totalPages} />
                <SummaryCard label="需压缩" value={compressedPages} />
                <SummaryCard label="ZIP 状态" value={allDone ? "可下载" : "待生成"} />
              </div>

              <p className="table-hint" id="tableHint">
                窄屏下每个 PDF 会显示为一组字段，内容顺序与桌面表格一致。
              </p>

              {items.length ? (
                <div className="table-wrap" id="tableWrap" aria-describedby="tableHint">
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
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td data-label="PDF">
                            <div className="file-name">
                              <span className="file-chip">PDF</span>
                              <span>
                                <strong>{cleanPdfName(item.name)}</strong>
                                <span>{formatSize(item.size)}</span>
                              </span>
                            </div>
                          </td>
                          <td className="mono" data-label="输出文件夹">
                            {folderName(item.name, suffix)}
                          </td>
                          <td className="mono" data-label="页数">
                            {item.pages}
                          </td>
                          <td data-label="压缩">{item.compressedPages ? "超过 2MB 的页自动压缩" : "直接输出 JPG"}</td>
                          <td data-label="进度">
                            <Progress value={item.progress} label={`${cleanPdfName(item.name)} 转换进度`} />
                          </td>
                          <td data-label="状态">
                            <StatusPill status={item.status}>{statusLabel(item.status)}</StatusPill>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState title={lastError ? "文件未加入队列" : "还没有 PDF"} tone={lastError ? "error" : "default"}>
                  {lastError || "选择文件后，这里会显示每个 PDF 的输出文件夹、预计页数、压缩判断和转换状态。"}
                </EmptyState>
              )}
            </Panel>

            <aside className="side-stack" id="output" data-od-id="output">
              <Panel className="zip-panel">
                <SectionHeader
                  title="ZIP 输出"
                  description="所有文件夹完成后打包为当天日期命名的 ZIP。"
                  action={
                    <Button type="button" variant="primary" disabled={!allDone} onClick={downloadZip}>
                      <FileArchive size={18} aria-hidden="true" />
                      {allDone ? "下载 ZIP" : "等待 ZIP 生成"}
                    </Button>
                  }
                />
                <div className="output-name" style={{ marginTop: "var(--space-5)" }}>
                  <span>输出文件</span>
                  <strong>{zipFileName}</strong>
                </div>
                <div className="folder-preview" id="folderPreview">
                  {items.length ? (
                    items.map((item) => {
                      const completedFolder = folders.find((folder) => folder.name === folderName(item.name, suffix));
                      const count = completedFolder?.count ?? 0;

                      return (
                        <div className="folder" key={item.id}>
                          <Folder size={20} aria-hidden="true" />
                          <span>{folderName(item.name, suffix)}</span>
                          <span className="meta">{count ? `${count} JPG` : "待生成"}</span>
                        </div>
                      );
                    })
                  ) : (
                    <EmptyState title="等待转换结果">生成后会列出每个 PDF 对应的 JPG 文件夹。</EmptyState>
                  )}
                </div>
              </Panel>

              <Panel>
                <SectionHeader title="处理日志" description="记录上传、压缩、文件夹归档和 ZIP 打包步骤。" />
                <div className="log-list" id="logList" role="log" aria-live="polite" aria-relevant="additions text">
                  {logs.map((item) => (
                    <div className="log-item" key={item.id}>
                      <time>{item.time}</time>
                      <span>{item.message}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </aside>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
