import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF 批量转 JPG 工具",
  description: "在浏览器中批量将 PDF 页面转换为 JPG，压缩后打包为 ZIP 下载。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
