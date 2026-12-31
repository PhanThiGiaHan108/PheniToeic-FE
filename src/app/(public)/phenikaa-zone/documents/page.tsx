import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { ZoneNav } from '@/features/phenikaa-zone/components/zone-nav';
import { DocumentsList } from '@/features/phenikaa-zone/components/documents-list';

export default function PhenikaaDocumentsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#080e1a]">
      <SiteHeader />
      <main className="animate-fade-up mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <ZoneNav />
        <DocumentsList />
      </main>
      <SiteFooter />
    </div>
  );
}
