import type { StatusKind } from "@/components/ui/status-pill";

export type QueueItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  pages: number;
  compressedPages: number;
  progress: number;
  status: StatusKind;
  message?: string;
};

export type LogItem = {
  id: string;
  time: string;
  message: string;
};

export type OutputFolder = {
  name: string;
  count: number;
};

export function cleanPdfName(name: string) {
  return name.replace(/\.pdf$/i, "");
}

export function folderName(name: string, suffix: string) {
  return `${cleanPdfName(name)}${suffix.trim() || "_jpg"}`;
}

export function estimatePages(file: Pick<File, "size">) {
  const mb = Math.max(1, file.size / 1024 / 1024);

  return Math.max(1, Math.ceil(mb * 2.4));
}

export function formatSize(size: number) {
  return `${(size / 1024 / 1024).toFixed(1)}MB`;
}

export function needsCompression(size: number) {
  return size / 1024 / 1024 > 2;
}

export function statusLabel(status: StatusKind) {
  return (
    {
      ready: "待处理",
      running: "转换中",
      done: "已完成",
      error: "需检查",
    } satisfies Record<StatusKind, string>
  )[status];
}

export function nowTime() {
  return new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function createLog(message: string): LogItem {
  return {
    id: crypto.randomUUID(),
    time: nowTime(),
    message,
  };
}
