'use client';

import * as React from 'react';
import { Calendar, ExternalLink, FileCheck2, FileText, Loader2, Scale } from 'lucide-react';
import {
  fetchPhenikaaDocuments,
  type PhenikaaDocument,
} from '@/features/phenikaa-zone/services/zone-api';
import { cn } from '@/lib/utils/cn';

const TYPE_META: Record<
  PhenikaaDocument['doc_type'],
  { label: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  regulation: {
    label: 'Quy định',
    badge: 'bg-blue-100 text-[#0B3C5D] dark:bg-blue-950/70 dark:text-blue-300',
    icon: Scale,
  },
  form: {
    label: 'Biểu mẫu',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
    icon: FileCheck2,
  },
  schedule: {
    label: 'Lịch thi',
    badge: 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
    icon: Calendar,
  },
};

export function DocumentsList() {
  const [filter, setFilter] = React.useState<'all' | 'regulation' | 'form' | 'schedule'>('all');
  const [docs, setDocs] = React.useState<PhenikaaDocument[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPhenikaaDocuments(filter)
      .then((list) => {
        if (active) setDocs(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: 'Tất cả tài liệu' },
          { key: 'regulation', label: 'Quy định & Phụ lục' },
          { key: 'form', label: 'Biểu mẫu & Hướng dẫn' },
          { key: 'schedule', label: 'Lịch thi tham khảo' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as typeof filter)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-bold transition',
              filter === tab.key
                ? 'border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-16 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-500" />
          <span>Đang tải văn bản &amp; biểu mẫu...</span>
        </div>
      ) : docs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          Chưa có tài liệu nào trong nhóm này.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {docs.map((doc) => {
            const meta = TYPE_META[doc.doc_type];
            const Icon = meta.icon;
            return (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-orange-800"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                        meta.badge,
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(doc.published_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                    {doc.title}
                  </h3>
                  {doc.summary && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {doc.summary}
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3C5D] hover:underline dark:text-orange-400"
                  >
                    <span>Xem / Tải tài liệu</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
