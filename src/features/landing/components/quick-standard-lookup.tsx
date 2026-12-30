'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Search,
} from 'lucide-react';
import {
  fetchPhenikaaCatalog,
  findApplicableStandard,
} from '@/features/auth/services/auth-api';
import type { PhenikaaCatalog } from '@/types/auth';
import { cn } from '@/lib/utils/cn';

export function QuickStandardLookup() {
  const [catalog, setCatalog] = React.useState<PhenikaaCatalog>({
    faculties: [],
    majors: [],
    standards: [],
  });
  const [loading, setLoading] = React.useState(true);
  const [selectedFacultyId, setSelectedFacultyId] = React.useState('');
  const [selectedMajorId, setSelectedMajorId] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [selectedCohortGroup, setSelectedCohortGroup] = React.useState<'k17_plus' | 'k16_minus'>('k17_plus');
  const isFourSkillsCohort = selectedCohortGroup === 'k17_plus';

  // Quick inline score gap calculator (QT-03 preview)
  const [currentLr, setCurrentLr] = React.useState<string>('');
  const [currentS, setCurrentS] = React.useState<string>('');
  const [currentW, setCurrentW] = React.useState<string>('');

  React.useEffect(() => {
    let mounted = true;
    fetchPhenikaaCatalog()
      .then((cat) => {
        if (!mounted) return;
        setCatalog(cat);
        const defaultFaculty =
          cat.faculties.find((f) => f.code === 'PSC') ?? cat.faculties[0];
        if (defaultFaculty) {
          setSelectedFacultyId(defaultFaculty.id);
          const firstMajor = cat.majors.find(
            (m) => m.faculty_id === defaultFaculty.id,
          );
          if (firstMajor) setSelectedMajorId(firstMajor.id);
        }
      })
      .catch(() => {
        // Ignore silent network errors on initial preview
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredMajors = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return catalog.majors.filter(
        (m) =>
          m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q),
      );
    }
    return catalog.majors.filter(
      (m) => !selectedFacultyId || m.faculty_id === selectedFacultyId,
    );
  }, [catalog.majors, selectedFacultyId, searchQuery]);

  React.useEffect(() => {
    if (
      filteredMajors.length > 0 &&
      !filteredMajors.some((m) => m.id === selectedMajorId)
    ) {
      setSelectedMajorId(filteredMajors[0].id);
    }
  }, [filteredMajors, selectedMajorId]);

  const selectedMajor = React.useMemo(
    () => catalog.majors.find((m) => m.id === selectedMajorId) ?? null,
    [catalog.majors, selectedMajorId],
  );

  const selectedFaculty = React.useMemo(
    () =>
      catalog.faculties.find((f) => f.id === selectedMajor?.faculty_id) ?? null,
    [catalog.faculties, selectedMajor],
  );

  const standard = React.useMemo(
    () =>
      findApplicableStandard(
        catalog.standards,
        selectedMajorId,
        isFourSkillsCohort ? 17 : 16,
      ),
    [catalog.standards, selectedMajorId, isFourSkillsCohort],
  );

  const gapAnalysis = React.useMemo(() => {
    if (!standard) return null;
    const hasAnyInput = isFourSkillsCohort
      ? currentLr.trim() !== '' || currentS.trim() !== '' || currentW.trim() !== ''
      : currentLr.trim() !== '';
    if (!hasAnyInput) return null;

    const lr = Number(currentLr) || 0;
    const s = Number(currentS) || 0;
    const w = Number(currentW) || 0;

    const minLr = standard.min_lr_total ?? 450;
    const minS = isFourSkillsCohort ? (standard.min_speaking ?? 100) : 0;
    const minW = isFourSkillsCohort ? (standard.min_writing ?? 90) : 0;

    const missingLr = Math.max(0, minLr - lr);
    const missingS = isFourSkillsCohort ? Math.max(0, minS - s) : 0;
    const missingW = isFourSkillsCohort ? Math.max(0, minW - w) : 0;
    const passedAll = missingLr === 0 && missingS === 0 && missingW === 0;

    return { missingLr, missingS, missingW, passedAll };
  }, [standard, currentLr, currentS, currentW, isFourSkillsCohort]);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      {/* Top bar */}
      <div className="border-b border-slate-200/80 bg-gradient-to-r from-[#0B3C5D] to-[#13547a] px-6 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Award className="h-5 w-5 text-orange-300" />
            </div>
            <div>
              <h3 className="text-base font-bold sm:text-lg">
                Tra cứu nhanh Chuẩn đầu ra Ngoại ngữ (K17+)
              </h3>
              <p className="text-xs text-blue-100/90">
                Áp dụng cho 7 Trường trực thuộc &amp; 2 Khoa · Quyết định số
                1010/QĐ-ĐHP-ĐT
              </p>
            </div>
          </div>

          <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-200 ring-1 ring-orange-400/40">
            Guest Mode · Không cần đăng nhập
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-500" />
          <span>Đang tải danh mục 85 ngành/chương trình đào tạo...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          {/* Left selector column */}
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Khóa đào tạo của sinh viên
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCohortGroup('k17_plus')}
                  className={cn(
                    'rounded-xl border px-3 py-2 text-xs font-bold transition',
                    isFourSkillsCohort
                      ? 'border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300',
                  )}
                >
                  K17 trở lên (4 kỹ năng)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCohortGroup('k16_minus')}
                  className={cn(
                    'rounded-xl border px-3 py-2 text-xs font-bold transition',
                    !isFourSkillsCohort
                      ? 'border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300',
                  )}
                >
                  K16 trở về trước (2 kỹ năng)
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Tìm nhanh theo tên hoặc mã xét tuyển
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="VD: ICT1, Công nghệ thông tin, Y khoa, FLE1..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <Building2 className="h-3.5 w-3.5" />
                <span>Trường trực thuộc / Khoa ({catalog.faculties.length})</span>
              </label>
              <select
                value={selectedFacultyId}
                onChange={(e) => {
                  setSearchQuery('');
                  setSelectedFacultyId(e.target.value);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {catalog.faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  Ngành / Chương trình đào tạo ({filteredMajors.length})
                </span>
              </label>
              <select
                value={selectedMajorId}
                onChange={(e) => setSelectedMajorId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {filteredMajors.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.code}] {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Inline Quick Score Calculator */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Calculator className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                <span>Ước tính nhanh điểm TOEIC còn thiếu</span>
              </div>
              <div className={cn('grid gap-2', isFourSkillsCohort ? 'grid-cols-3' : 'grid-cols-1')}>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">
                    TOEIC Nghe &amp; Đọc (/990)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={990}
                    placeholder="VD: 410"
                    value={currentLr}
                    onChange={(e) => setCurrentLr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                {isFourSkillsCohort && (
                  <>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">
                        Speaking (/200)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        placeholder="VD: 90"
                        value={currentS}
                        onChange={(e) => setCurrentS(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">
                        Writing (/200)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        placeholder="VD: 80"
                        value={currentW}
                        onChange={(e) => setCurrentW(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </>
                )}
              </div>

              {gapAnalysis && (
                <div
                  className={cn(
                    'mt-3 rounded-xl px-3 py-2 text-xs font-medium',
                    gapAnalysis.passedAll
                      ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-orange-100/80 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200',
                  )}
                >
                  {gapAnalysis.passedAll ? (
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Chúc mừng! Điểm hiện tại đã đạt đủ cả 3 ngưỡng chuẩn đầu ra!
                    </span>
                  ) : isFourSkillsCohort ? (
                    <span>
                      Còn thiếu:{' '}
                      <strong>
                        L&amp;R {gapAnalysis.missingLr > 0 ? `+${gapAnalysis.missingLr}đ` : 'Đạt'}
                      </strong>{' '}
                      ·{' '}
                      <strong>
                        Nói {gapAnalysis.missingS > 0 ? `+${gapAnalysis.missingS}đ` : 'Đạt'}
                      </strong>{' '}
                      ·{' '}
                      <strong>
                        Viết {gapAnalysis.missingW > 0 ? `+${gapAnalysis.missingW}đ` : 'Đạt'}
                      </strong>
                    </span>
                  ) : (
                    <span>
                      Còn thiếu TOEIC 2 kỹ năng (Nghe &amp; Đọc):{' '}
                      <strong>+{gapAnalysis.missingLr} điểm</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right result column */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            {selectedMajor && standard ? (
              <div
                key={`${selectedMajor.id}-${selectedCohortGroup}`}
                className="animate-fade-up space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-[#0B3C5D] dark:bg-slate-800 dark:text-orange-300">
                        Mã ngành: {selectedMajor.code}
                      </span>
                      {selectedFaculty && (
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {selectedFaculty.name}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                      {selectedMajor.name}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-orange-100 px-3.5 py-1 text-xs font-extrabold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                      {standard.equivalents_json?.knlnn_vn || 'Chuẩn đầu ra'} · CEFR{' '}
                      {standard.cefr_level}
                    </span>
                  </div>
                </div>

                {/* TOEIC thresholds (4 skills for K17+, 2 skills for K16 and earlier) */}
                {isFourSkillsCohort ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        TOEIC Nghe &amp; Đọc
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                          ≥ {standard.min_lr_total}
                        </span>
                        <span className="text-xs text-slate-400">/ 990</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        TOEIC Speaking (Nói)
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                          ≥ {standard.min_speaking}
                        </span>
                        <span className="text-xs text-slate-400">/ 200</span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        TOEIC Writing (Viết)
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                          ≥ {standard.min_writing}
                        </span>
                        <span className="text-xs text-slate-400">/ 200</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Chuẩn K16 trở về trước · Chỉ yêu cầu 2 kỹ năng (Nghe &amp; Đọc)
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                          TOEIC L&amp;R ≥ {standard.min_lr_total}
                        </span>
                        <span className="text-xs text-slate-500">/ 990</span>
                      </div>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Không bắt buộc Speaking &amp; Writing
                      </span>
                    </div>
                  </div>
                )}

                {/* Certificate equivalencies from Appendix 2 QĐ 1010 */}
                <div>
                  <div className="mb-2.5 text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Chứng chỉ quốc tế &amp; trong nước tương đương (Phụ lục 2{' '}
                    {standard.decision_ref})
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { label: 'VSTEP', val: standard.equivalents_json?.vstep },
                      { label: 'IELTS', val: standard.equivalents_json?.ielts },
                      {
                        label: 'APTIS ESOL',
                        val: standard.equivalents_json?.aptis_esol,
                      },
                      {
                        label: 'TOEFL iBT',
                        val: standard.equivalents_json?.toefl_ibt,
                      },
                      {
                        label: 'Cambridge',
                        val: standard.equivalents_json?.cambridge,
                      },
                      {
                        label: 'Linguaskill',
                        val: standard.equivalents_json?.linguaskill,
                      },
                    ]
                      .filter((item) => Boolean(item.val))
                      .map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/40"
                        >
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            {item.label}
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {item.val}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Không tìm thấy ngành phù hợp với từ khóa.
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Đăng nhập bằng mail trường để lưu mục tiêu ngành tự động vào hồ sơ.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3C5D] hover:underline dark:text-orange-400"
              >
                <span>Lưu chuẩn ngành này vào lộ trình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
