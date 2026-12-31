import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B3C5D] text-white dark:bg-orange-500">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Pheni<span className="text-orange-600 dark:text-orange-400">Toeic</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Nền tảng hỗ trợ ôn luyện TOEIC 4 kỹ năng (Nghe · Đọc · Nói · Viết) và
              tra cứu chuẩn ngoại ngữ đầu vào – đầu ra theo Quyết định số
              1010/QĐ-ĐHP-ĐT dành cho sinh viên Đại học Phenikaa và người tự học.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              Khám phá
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/phenikaa-zone/standards" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Tra cứu chuẩn QĐ 1010
                </Link>
              </li>
              <li>
                <Link href="/guest-test/de-danh-gia-nhanh-mini-20" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Làm thử Mini Test (Khách)
                </Link>
              </li>
              <li>
                <Link href="/#exam-modes" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Đề thi thử
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              Tài khoản
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/login" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Đăng nhập
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Đăng ký tài khoản
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-orange-600 dark:hover:text-orange-400">
                  Hồ sơ học tập
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/70 pt-6 text-xs text-slate-400 sm:flex-row dark:border-slate-800/70">
          <p>© {new Date().getFullYear()} PheniToeic Web. Xây dựng phục vụ cộng đồng sinh viên ĐH Phenikaa.</p>
          <p>Điểm thi thử trên hệ thống mang tính tham khảo đánh giá năng lực.</p>
        </div>
      </div>
    </footer>
  );
}
