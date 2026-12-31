import type { Metadata } from 'next';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { GuestMiniTest } from '@/features/portal/components/guest-mini-test';

export const metadata: Metadata = {
  title: 'Làm thử Mini Test TOEIC (Chế độ Khách) | PheniToeic',
  description:
    'Làm thử Mini Test 20 câu không cần đăng nhập. Đáp án được khóa hoàn toàn phía server khi đang thi.',
};

export default async function GuestTestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#080e1a] dark:text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <GuestMiniTest slug={slug} />
      </main>
      <SiteFooter />
    </div>
  );
}
