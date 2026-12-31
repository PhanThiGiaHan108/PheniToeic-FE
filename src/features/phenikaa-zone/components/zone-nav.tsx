'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, FileText } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const ZONE_TABS = [
  {
    href: '/phenikaa-zone/standards',
    label: 'Chuẩn đầu ra & Tính điểm',
    icon: Award,
  },
  {
    href: '/phenikaa-zone/documents',
    label: 'Văn bản & Biểu mẫu',
    icon: FileText,
  },
];

export function ZoneNav() {
  const pathname = usePathname();

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <span className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
          Phenikaa Zone · Guest Mode
        </span>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Chuẩn Ngoại ngữ Đầu ra (QĐ 1010)
        </h1>
      </div>

      <nav
        aria-label="Phenikaa Zone"
        className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
      >
        {ZONE_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm',
                active
                  ? 'bg-[#0B3C5D] text-white shadow-xs dark:bg-orange-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
