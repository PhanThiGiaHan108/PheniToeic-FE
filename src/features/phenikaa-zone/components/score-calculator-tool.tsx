'use client';

import * as React from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Loader2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { fetchPhenikaaCatalog } from '@/features/auth/services/auth-api';
import {
  calculateScoreGapApi,
  type ScoreCalculatorResponse,
} from '@/features/phenikaa-zone/services/zone-api';
import type { PhenikaaCatalog } from '@/types/auth';
import { cn } from '@/lib/utils/cn';

const COHORT_OPTIONS = [14, 15, 16, 17, 18, 19, 20, 21];

export function ScoreCalculatorTool() {
  const [catalog, setCatalog] = React.useState<PhenikaaCatalog>({
    faculties: [],
    majors: [],
    standards: [],
  });
  const [loadingInit, setLoadingInit] = React.useState(true);
  const [calculating, setCalculating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [facultyId, setFacultyId] = React.useState('');
  const [majorId, setMajorId] = React.useState('');
  const [cohort, setCohort] = React.useState<number>(17);

  const [lrInputMode, setLrInputMode] = React.useState<'total' | 'split'>('total');
  const [lrScore, setLrScore] = React.useState<string>('420');
  const [listeningScore, setListeningScore] = React.useState<string>('210');
  const [readingScore, setReadingScore] = React.useState<string>('210');
  const [speakingScore, setSpeakingScore] = React.useState<string>('90');
  const [writingScore, setWritingScore] = React.useState<string>('80');

  const [result, setResult] = React.useState<ScoreCalculatorResponse | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetchPhenikaaCatalog()
      .then((cat) => {
        if (!mounted) return;
        setCatalog(cat);
        const defaultFac =
          cat.faculties.find((f) => f.code === 'PSC') ?? cat.faculties[0];
        if (defaultFac) {
          setFacultyId(defaultFac.id);
          const defaultMaj = cat.majors.find((m) => m.faculty_id === defaultFac.id);
          if (defaultMaj) setMajorId(defaultMaj.id);
        }
      })
      .catch(() => {
        if (mounted) setError('Không thể tải danh mục Khoa/Ngành.');
      })
      .finally(() => {
        if (mounted) setLoadingInit(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredMajors = React.useMemo(
    () => catalog.majors.filter((m) => !facultyId || m.faculty_id === facultyId),
    [catalog.majors, facultyId],
  );

  React.useEffect(() => {
    if (
      filteredMajors.length > 0 &&
      !filteredMajors.some((m) => m.id === majorId)
    ) {
      setMajorId(filteredMajors[0].id);
    }
  }, [filteredMajors, majorId]);

  const requiresFourSkills = cohort >= 17;

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!majorId) return;

    setError(null);
    setCalculating(true);
    try {
      const payload =
        lrInputMode === 'total'
          ? {
              major_id: majorId,
              cohort,
              lr_score: Number(lrScore) || 0,
              speaking_score: requiresFourSkills ? Number(speakingScore) || 0 : undefined,
              writing_score: requiresFourSkills ? Number(writingScore) || 0 : undefined,
            }
          : {
              major_id: majorId,
              cohort,
              listening_score: Number(listeningScore) || 0,
              reading_score: Number(readingScore) || 0,
              speaking_score: requiresFourSkills ? Number(speakingScore) || 0 : undefined,
              writing_score: requiresFourSkills ? Number(writingScore) || 0 : undefined,
            };

      const data = await calculateScoreGapApi(payload);
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tính toán điểm còn thiếu. Hãy đảm bảo Backend đang chạy.',
      );
    } finally {
      setCalculating(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-16 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-500" />
        <span>Đang tải danh mục ngành đào tạo...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Form */}
      <form
        onSubmit={handleCalculate}
        className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Nhập thông tin &amp; điểm hiện tại
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Hệ thống kiểm tra độc lập cả 3 ngưỡng TOEIC 4 kỹ năng cho K17+ (QT-03).
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Khóa đào tạo
            </label>
            <select
              value={cohort}
              onChange={(e) => setCohort(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {COHORT_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  Khóa K{c} ({c >= 17 ? 'Chuẩn 4 kỹ năng' : 'Chuẩn 2 kỹ năng'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Trường / Khoa trực thuộc
            </label>
            <select
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {catalog.faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Ngành / CTĐT
            </label>
            <select
              value={majorId}
              onChange={(e) => setMajorId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {filteredMajors.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.code}] {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* L&R Score Input Mode Toggle */}
        <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Điểm TOEIC Nghe &amp; Đọc
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-[11px] font-semibold dark:border-slate-700">
              <button
                type="button"
                onClick={() => setLrInputMode('total')}
                className={cn(
                  'rounded-md px-2 py-0.5 transition',
                  lrInputMode === 'total'
                    ? 'bg-[#0B3C5D] text-white dark:bg-orange-600'
                    : 'text-slate-500',
                )}
              >
                Tổng L&amp;R
              </button>
              <button
                type="button"
                onClick={() => setLrInputMode('split')}
                className={cn(
                  'rounded-md px-2 py-0.5 transition',
                  lrInputMode === 'split'
                    ? 'bg-[#0B3C5D] text-white dark:bg-orange-600'
                    : 'text-slate-500',
                )}
              >
                Tách L / R
              </button>
            </div>
          </div>

          {lrInputMode === 'total' ? (
            <input
              type="number"
              min={0}
              max={990}
              value={lrScore}
              onChange={(e) => setLrScore(e.target.value)}
              placeholder="0 – 990"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">
                  Listening (/495)
                </label>
                <input
                  type="number"
                  min={0}
                  max={495}
                  value={listeningScore}
                  onChange={(e) => setListeningScore(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">
                  Reading (/495)
                </label>
                <input
                  type="number"
                  min={0}
                  max={495}
                  value={readingScore}
                  onChange={(e) => setReadingScore(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          )}

          {requiresFourSkills && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Speaking (/200)
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={speakingScore}
                  onChange={(e) => setSpeakingScore(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Writing (/200)
                </label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={writingScore}
                  onChange={(e) => setWritingScore(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={calculating}
          className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
        >
          {calculating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Calculator className="h-4 w-4" />
          )}
          <span>Phân tích &amp; Tính điểm còn thiếu</span>
        </button>
      </form>

      {/* Right Result Panel */}
      <div className="lg:col-span-7">
        {result ? (
          <div className="animate-fade-up space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-[#0B3C5D] dark:bg-slate-800 dark:text-orange-300">
                    {result.major.code}
                  </span>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    {result.cohort_label} · {result.knlnn_level} ({result.cefr_level})
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
                  {result.major.name}
                </h3>
              </div>

              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold',
                  result.is_passed
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                    : 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
                )}
              >
                {result.is_passed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    ĐÃ ĐẠT CHUẨN ĐẦU RA
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    CHƯA ĐẠT ĐỦ NGƯỠNG
                  </>
                )}
              </span>
            </div>

            {/* Skill Breakdown Cards */}
            <div
              className={cn(
                'grid gap-3',
                result.requires_four_skills
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1',
              )}
            >
              {[
                {
                  title: 'TOEIC Nghe & Đọc',
                  current: result.current.lr_total,
                  required: result.required.lr_total,
                  missing: result.missing.lr_total,
                  passed: result.checks.lr_passed,
                },
                ...(result.requires_four_skills
                  ? [
                      {
                        title: 'TOEIC Speaking',
                        current: result.current.speaking ?? 0,
                        required: result.required.speaking ?? 0,
                        missing: result.missing.speaking ?? 0,
                        passed: Boolean(result.checks.speaking_passed),
                      },
                      {
                        title: 'TOEIC Writing',
                        current: result.current.writing ?? 0,
                        required: result.required.writing ?? 0,
                        missing: result.missing.writing ?? 0,
                        passed: Boolean(result.checks.writing_passed),
                      },
                    ]
                  : []),
              ].map((s) => (
                <div
                  key={s.title}
                  className={cn(
                    'rounded-2xl border p-4',
                    s.passed
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                      : 'border-orange-200 bg-orange-50/50 dark:border-orange-900/50 dark:bg-orange-950/20',
                  )}
                >
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {s.title}
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {s.current}
                    </span>
                    <span className="text-xs text-slate-500">/ ≥ {s.required}</span>
                  </div>
                  <div
                    className={cn(
                      'mt-2 text-xs font-bold',
                      s.passed
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-orange-700 dark:text-orange-400',
                    )}
                  >
                    {s.passed ? '✓ Đạt ngưỡng' : `Thiếu ${s.missing} điểm`}
                  </div>
                </div>
              ))}
            </div>

            {/* Recommendations */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Sparkles className="h-4 w-4 text-orange-500" />
                <span>Gợi ý lộ trình cải thiện</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {result.suggestions.map((msg) => (
                  <li key={msg}>• {msg}</li>
                ))}
              </ul>
            </div>

            {/* Equivalent certificates summary */}
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <strong>Chứng chỉ quy đổi tương đương ({result.decision_ref}):</strong>{' '}
              {[
                result.equivalents?.vstep,
                result.equivalents?.ielts,
                result.equivalents?.aptis_esol,
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
            <Calculator className="h-10 w-10 text-slate-300 dark:text-slate-600" />
            <h3 className="mt-3 text-base font-bold text-slate-700 dark:text-slate-200">
              Chưa có kết quả phân tích
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Chọn Khóa, Ngành và nhập điểm TOEIC hiện tại của bạn bên trái rồi
              nhấn <strong>Phân tích &amp; Tính điểm còn thiếu</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
