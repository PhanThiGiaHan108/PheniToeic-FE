import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { QuickStandardLookup } from '@/features/landing/components/quick-standard-lookup';

export default function PhenikaaStandardsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#080e1a]">
      <SiteHeader />
      <main className="animate-fade-up mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <QuickStandardLookup />
      </main>
      <SiteFooter />
    </div>
  );
}
