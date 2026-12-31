import { Info } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { ZoneNav } from '@/features/phenikaa-zone/components/zone-nav';
import { QuickStandardLookup } from '@/features/landing/components/quick-standard-lookup';
import { FALLBACK_EQUIVALENCE_ROWS } from '@/features/phenikaa-zone/services/zone-api';

export default function PhenikaaStandardsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#080e1a]">
      <SiteHeader />

      <main className="animate-fade-up mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <ZoneNav />

        {/* FN-31: Interactive Lookup */}
        <QuickStandardLookup />

        {/* FN-34: Appendix 2 QĐ 1010 Full Equivalence Table */}
        <section
          id="equivalence-table"
          className="mt-10 scroll-mt-20 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="border-b border-slate-200/80 px-6 py-5 dark:border-slate-800">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Bảng quy đổi Chứng chỉ Ngoại ngữ tương đương (Phụ lục 2 · QĐ 1010/QĐ-ĐHP-ĐT)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Áp dụng các chứng chỉ: VSTEP, APTIS ESOL (General/Advanced), IELTS,
              TOEFL iBT, Cambridge Tests, Linguaskill và TOEIC 4 kỹ năng (không
              áp dụng PTE Academic).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#0B3C5D] text-white">
                  <th className="px-4 py-3 font-bold">KNLNN VN</th>
                  <th className="px-4 py-3 font-bold">CEFR</th>
                  <th className="px-4 py-3 font-bold">VSTEP</th>
                  <th className="px-4 py-3 font-bold">APTIS ESOL</th>
                  <th className="px-4 py-3 font-bold">IELTS</th>
                  <th className="px-4 py-3 font-bold">TOEFL iBT</th>
                  <th className="px-4 py-3 font-bold">Cambridge</th>
                  <th className="px-4 py-3 font-bold">Linguaskill</th>
                  <th className="px-4 py-3 font-bold">TOEIC 4 kỹ năng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {FALLBACK_EQUIVALENCE_ROWS.map((row) => (
                  <tr
                    key={row.level}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-bold whitespace-nowrap text-[#0B3C5D] dark:text-orange-400">
                      {row.level}
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {row.cefr}
                    </td>
                    <td className="px-4 py-3.5">{row.vstep}</td>
                    <td className="px-4 py-3.5">{row.aptis_esol}</td>
                    <td className="px-4 py-3.5 font-semibold">{row.ielts}</td>
                    <td className="px-4 py-3.5">{row.toefl_ibt}</td>
                    <td className="px-4 py-3.5">{row.cambridge}</td>
                    <td className="px-4 py-3.5">{row.linguaskill}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {row.toeic_4_skills}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2.5 border-t border-slate-200/80 bg-amber-50/70 px-6 py-3.5 text-xs text-amber-900 dark:border-slate-800 dark:bg-amber-950/30 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Lưu ý đối chiếu Phụ lục 2:</strong> Dòng Bậc 2/6 mục
              Cambridge A2 Key (KET) trong bản in gốc QĐ 1010/QĐ-ĐHP-ĐT ghi
              “210–139” (khả năng là lỗi đánh máy của “120–139”). Với khóa K16
              trở về trước, TOEIC chỉ yêu cầu đạt ngưỡng 2 kỹ năng (Nghe &amp; Đọc).
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
