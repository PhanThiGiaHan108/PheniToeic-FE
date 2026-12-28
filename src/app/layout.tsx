import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/theme-provider';

export const metadata: Metadata = {
  title: 'PheniToeic — Hệ thống Ôn thi TOEIC & Chuẩn Ngoại ngữ ĐH Phenikaa',
  description:
    'Hệ thống Web hỗ trợ ôn thi TOEIC 4 kỹ năng và tra cứu chuẩn ngoại ngữ Đầu vào – Đầu ra (QĐ 1010/QĐ-ĐHP-ĐT) dành cho sinh viên Trường Đại học Phenikaa.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
