import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type AppShellProps = {
  children: ReactNode;
  footerRule?: string;
  clearDisabled?: boolean;
  onClear?: () => void;
};

export function AppShell({ children, footerRule, clearDisabled, onClear }: AppShellProps) {
  return (
    <>
      <header className="topnav" data-od-id="topnav">
        <div className="container topnav-inner">
          <div className="brand">
            <span className="brand-mark">PDF</span>
            <strong>批量转 JPG</strong>
          </div>
          <nav className="nav-links" aria-label="产品导航">
            <a href="#upload">上传</a>
            <a href="#queue">队列</a>
            <a href="#output">输出</a>
          </nav>
          <Button type="button" variant="secondary" disabled={clearDisabled} onClick={onClear}>
            清空队列
          </Button>
        </div>
      </header>
      {children}
      <footer className="pagefoot" data-od-id="footer">
        <div className="container footer-inner">
          <span>PDF 批量转 JPG 工具</span>
          <span className="mono">
            {footerRule ?? "规则：PDF 名称 + 后缀 / JPG 单图不超过 2MB / ZIP 使用当天日期"}
          </span>
        </div>
      </footer>
    </>
  );
}
