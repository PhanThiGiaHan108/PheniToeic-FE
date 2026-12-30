'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  parsePhenikaaStudentId,
  PHENIKAA_STUDENT_EMAIL_DOMAIN,
} from '@/lib/constants/phenikaa';
import {
  fetchMyProfile,
  fetchPhenikaaCatalog,
  findApplicableStandard,
  submitOnboarding,
} from '@/features/auth/services/auth-api';
import type { PhenikaaCatalog } from '@/types/auth';
import { cn } from '@/lib/utils/cn';

const COHORT_OPTIONS = [14, 15, 16, 17, 18, 19, 20, 21, 22];
const GUEST_PRESET_SCORES = [450, 550, 650, 800];

export function OnboardingWizard() {
  const router = useRouter();

  const [loadingInit, setLoadingInit] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [catalog, setCatalog] = React.useState<PhenikaaCatalog>({
    faculties: [],
    majors: [],
    standards: [],
  });

  const [email, setEmail] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [isPhenikaa, setIsPhenikaa] = React.useState(true);
  const [studentId, setStudentId] = React.useState('');
  const [useManualCohort, setUseManualCohort] = React.useState(false);
  const [manualCohort, setManualCohort] = React.useState<number>(17);
  const [facultyId, setFacultyId] = React.useState('');
  const [majorId, setMajorId] = React.useState('');
  const [targetLrScore, setTargetLrScore] = React.useState<number>(450);
  const [targetSwScore, setTargetSwScore] = React.useState<number>(190);
  const [targetExamDate, setTargetExamDate] = React.useState('');

  const isPhenikaaEmail = email
    .trim()
    .toLowerCase()
    .endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const supabase = createSupabaseBrowserClient();
        const [{ data: userData }, cat, prof] = await Promise.all([
          supabase.auth.getUser(),
          fetchPhenikaaCatalog(),
          fetchMyProfile().catch(() => null),
        ]);

        if (!active) return;

        if (!userData.user) {
          router.replace('/login?next=/onboarding');
          return;
        }

        const userMail = userData.user.email ?? '';
        const mailIsPhenikaa = userMail
          .toLowerCase()
          .endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN);

        setCatalog(cat);
        setEmail(userMail);
        setFullName(
          prof?.full_name ||
            (userData.user.user_metadata?.full_name as string | undefined) ||
            (userData.user.user_metadata?.name as string | undefined) ||
            '',
        );

        const defaultPhenikaa = prof ? prof.is_phenikaa || mailIsPhenikaa : mailIsPhenikaa;
        setIsPhenikaa(defaultPhenikaa);

        if (prof?.student_id) {
          setStudentId(prof.student_id);
        } else if (mailIsPhenikaa) {
          const parsedMail = parsePhenikaaStudentId(userMail);
          if (parsedMail.isValid) {
            setStudentId(parsedMail.studentId);
          }
        }

        if (prof?.cohort) {
          setManualCohort(prof.cohort);
        }
        if (prof?.faculty_id) {
          setFacultyId(prof.faculty_id);
        } else if (cat.faculties[0]) {
          setFacultyId(cat.faculties[0].id);
        }
        if (prof?.major_id) {
          setMajorId(prof.major_id);
        }
        if (prof?.target_lr_score) {
          setTargetLrScore(prof.target_lr_score);
        }
        if (prof?.target_sw_score) {
          setTargetSwScore(prof.target_sw_score);
        }
        if (prof?.target_exam_date) {
          setTargetExamDate(prof.target_exam_date);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể tải dữ liệu thiết lập ban đầu.',
          );
        }
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [router]);

  const parsedMssv = React.useMemo(
    () => parsePhenikaaStudentId(studentId || email),
    [studentId, email],
  );

  const effectiveCohort = React.useMemo(() => {
    if (!isPhenikaa) return null;
    if (!useManualCohort && parsedMssv.isValid && parsedMssv.cohort !== null) {
      return parsedMssv.cohort;
    }
    if (useManualCohort) {
      return manualCohort;
    }
    return parsedMssv.cohort;
  }, [isPhenikaa, useManualCohort, parsedMssv, manualCohort]);

  const requiresFourSkills = Boolean(
    isPhenikaa && effectiveCohort !== null && effectiveCohort >= 17,
  );

  const filteredMajors = React.useMemo(
    () => catalog.majors.filter((m) => !facultyId || m.faculty_id === facultyId),
    [catalog.majors, facultyId],
  );

  // Auto-pick first major when faculty changes
  React.useEffect(() => {
    if (!isPhenikaa) return;
    if (
      filteredMajors.length > 0 &&
      !filteredMajors.some((m) => m.id === majorId)
    ) {
      setMajorId(filteredMajors[0].id);
    }
  }, [filteredMajors, majorId, isPhenikaa]);

  const appliedStandard = React.useMemo(
    () =>
      isPhenikaa
        ? findApplicableStandard(catalog.standards, majorId, effectiveCohort)
        : null,
    [isPhenikaa, catalog.standards, majorId, effectiveCohort],
  );

  // Sync recommended target scores when standard changes
  React.useEffect(() => {
    if (isPhenikaa && appliedStandard) {
      if (appliedStandard.min_lr_total) {
        setTargetLrScore(appliedStandard.min_lr_total);
      }
      if (appliedStandard.min_sw_total) {
        setTargetSwScore(appliedStandard.min_sw_total);
      }
    }
  }, [isPhenikaa, appliedStandard]);

  const handleSubmit = async (destination: 'profile' | 'minitest') => {
    setError(null);

    if (isPhenikaa) {
      if (!majorId) {
        setError('Vui lòng chọn Khoa/Trường và Ngành đào tạo của bạn.');
        return;
      }
      if (!parsedMssv.isValid && !useManualCohort) {
        setError(
          parsedMssv.error ||
            'MSSV chưa đúng định dạng chuẩn (K18 trở về trước: 8 số, K19+: 12 số). Bạn có thể bật "Chọn Khóa học thủ công" nếu có MSSV đặc biệt.',
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      await submitOnboarding({
        is_phenikaa: isPhenikaa,
        full_name: fullName.trim() || undefined,
        student_id: isPhenikaa ? studentId.trim() || undefined : undefined,
        cohort:
          isPhenikaa && (useManualCohort || !parsedMssv.isValid)
            ? manualCohort
            : undefined,
        faculty_id: isPhenikaa ? facultyId || undefined : undefined,
        major_id: isPhenikaa ? majorId || undefined : undefined,
        target_lr_score: targetLrScore,
        target_sw_score:
          isPhenikaa && requiresFourSkills ? targetSwScore : undefined,
        target_exam_date: targetExamDate || undefined,
      });

      if (destination === 'minitest') {
        router.push('/profile?onboarding=done&entry=minitest');
      } else {
        router.push('/profile?onboarding=done');
      }
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Lưu thiết lập hồ sơ thất bại.',
      );
      setSubmitting(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Đang tải thông tin Khoa/Ngành &amp; Chuẩn QĐ 1010...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-950/80 dark:text-orange-300">
          <Sparkles className="h-3.5 w-3.5" />
          Thiết lập hồ sơ lần đầu (Onboarding)
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          Cá nhân hóa lộ trình TOEIC của bạn
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Hệ thống sẽ tự động áp dụng chuẩn ngoại ngữ đầu ra theo Quyết định số{' '}
          <strong className="text-slate-800 dark:text-slate-200">
            1010/QĐ-ĐHP-ĐT
          </strong>{' '}
          nếu bạn là sinh viên Trường Đại học Phenikaa.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* 1. Họ tên */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Họ và tên hiển thị
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nhập họ và tên của bạn"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:ring-2 focus:ring-[#0B3C5D]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
          />
        </div>

        {/* 2. Phân loại đối tượng: Bạn là sinh viên Phenikaa? */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Bạn là sinh viên Trường Đại học Phenikaa?
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setIsPhenikaa(true)}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 text-left transition',
                isPhenikaa
                  ? 'border-[#0B3C5D] bg-[#0B3C5D]/5 ring-2 ring-[#0B3C5D]/15 dark:border-orange-500 dark:bg-orange-950/30'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700',
              )}
            >
              <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3C5D] dark:text-orange-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Có, sinh viên Phenikaa
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tự động nhận diện Khóa &amp; áp chuẩn 4 kỹ năng QĐ 1010
                </div>
              </div>
            </button>

            <button
              type="button"
              disabled={isPhenikaaEmail}
              onClick={() => setIsPhenikaa(false)}
              title={
                isPhenikaaEmail
                  ? 'Tài khoản đăng ký bằng email @st.phenikaa-uni.edu.vn được nhận diện mặc định là sinh viên Phenikaa'
                  : undefined
              }
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50',
                !isPhenikaa
                  ? 'border-[#0B3C5D] bg-[#0B3C5D]/5 ring-2 ring-[#0B3C5D]/15 dark:border-orange-500 dark:bg-orange-950/30'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700',
              )}
            >
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-slate-600 dark:text-slate-300" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Không, tự học TOEIC
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tự đặt mục tiêu điểm 450, 550, 650, 800+ linh hoạt
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* 3. Nhánh Sinh viên Phenikaa */}
        {isPhenikaa ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Mã số sinh viên (MSSV)
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="VD: 23010840 hoặc 250100001234"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-orange-500"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  K18 trở về trước: 8 chữ số · K19 trở đi: 12 chữ số (Khóa = 2 số đầu - 6)
                </p>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Khóa học nhận diện
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseManualCohort((prev) => !prev)}
                    className="text-xs font-semibold text-[#0B3C5D] hover:underline dark:text-orange-400"
                  >
                    {useManualCohort ? 'Dùng tự động từ MSSV' : 'Chọn Khóa thủ công'}
                  </button>
                </div>

                {useManualCohort ? (
                  <select
                    value={manualCohort}
                    onChange={(e) => setManualCohort(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {COHORT_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        Khóa K{c} {c >= 17 ? '(Chuẩn 4 kỹ năng)' : '(Chuẩn 2 kỹ năng)'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div
                    className={cn(
                      'flex h-[42px] items-center justify-between rounded-xl border px-3.5 text-sm font-semibold',
                      parsedMssv.isValid
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
                    )}
                  >
                    <span>
                      {parsedMssv.isValid && parsedMssv.cohortLabel
                        ? `Khóa ${parsedMssv.cohortLabel}`
                        : 'Chưa nhận diện được MSSV'}
                    </span>
                    {parsedMssv.isValid && <CheckCircle2 className="h-4 w-4" />}
                  </div>
                )}
              </div>
            </div>

            {effectiveCohort !== null && (
              <div
                className={cn(
                  'flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium',
                  requiresFourSkills
                    ? 'bg-blue-50 text-[#0B3C5D] dark:bg-blue-950/40 dark:text-blue-300'
                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
                )}
              >
                <Award className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
                {requiresFourSkills ? (
                  <span>
                    <strong>Khóa K{effectiveCohort} (K17+)</strong>: Đã tự động bật
                    chế độ theo dõi đủ{' '}
                    <strong>4 kỹ năng (Nghe · Đọc · Nói · Viết)</strong>.
                  </span>
                ) : (
                  <span>
                    <strong>Khóa K{effectiveCohort} (K16 trở về trước)</strong>: Chỉ
                    yêu cầu chuẩn <strong>2 kỹ năng (Nghe &amp; Đọc — L&amp;R)</strong>,
                    không bắt buộc Speaking &amp; Writing.
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <span>Khoa / Trường thành viên</span>
                </label>
                <select
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {catalog.faculties.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Ngành đào tạo
                </label>
                <select
                  value={majorId}
                  onChange={(e) => setMajorId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {filteredMajors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Hiển thị chuẩn đầu ra QĐ 1010 tương ứng */}
            {appliedStandard && (
              <div className="rounded-xl border border-orange-200 bg-white p-4 dark:border-orange-900/50 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-orange-700 uppercase dark:text-orange-400">
                    Chuẩn đầu ra áp dụng ({appliedStandard.decision_ref})
                  </span>
                  <span className="rounded-full bg-[#0B3C5D] px-2.5 py-0.5 text-xs font-bold text-white dark:bg-orange-600">
                    {appliedStandard.equivalents_json?.knlnn_vn || 'KNLNN'} · CEFR{' '}
                    {appliedStandard.cefr_level}
                  </span>
                </div>
                {requiresFourSkills ? (
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950">
                      <div className="text-[11px] text-slate-500">TOEIC Nghe &amp; Đọc</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        ≥ {appliedStandard.min_lr_total ?? 450}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950">
                      <div className="text-[11px] text-slate-500">TOEIC Speaking</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        ≥ {appliedStandard.min_speaking ?? 100}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950">
                      <div className="text-[11px] text-slate-500">TOEIC Writing</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">
                        ≥ {appliedStandard.min_writing ?? 90}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-slate-950">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      TOEIC 2 Kỹ năng (Nghe &amp; Đọc)
                    </span>
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      ≥ {appliedStandard.min_lr_total ?? 450} / 990
                    </span>
                  </div>
                )}
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                  Quy đổi tương đương:{' '}
                  <strong>{appliedStandard.equivalents_json?.vstep}</strong> ·{' '}
                  {appliedStandard.equivalents_json?.ielts} ·{' '}
                  {appliedStandard.equivalents_json?.aptis_esol}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Nhánh Khách / Tự học TOEIC */
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50">
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Chọn nhanh mốc mục tiêu TOEIC Nghe &amp; Đọc
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {GUEST_PRESET_SCORES.map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setTargetLrScore(score)}
                  className={cn(
                    'rounded-xl border py-2.5 text-sm font-bold transition',
                    targetLrScore === score
                      ? 'border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
                  )}
                >
                  {score}+
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. Mục tiêu điểm chi tiết & Ngày dự kiến thi */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Target className="h-4 w-4 text-orange-500" />
              <span>Mục tiêu L&amp;R (/990)</span>
            </label>
            <input
              type="number"
              min={10}
              max={990}
              step={5}
              value={targetLrScore}
              onChange={(e) => setTargetLrScore(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {(!isPhenikaa || requiresFourSkills) && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Mục tiêu S&amp;W (/400)
              </label>
              <input
                type="number"
                min={0}
                max={400}
                step={10}
                value={targetSwScore}
                onChange={(e) => setTargetSwScore(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Ngày dự kiến thi</span>
            </label>
            <input
              type="date"
              value={targetExamDate}
              onChange={(e) => setTargetExamDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* 5. Nút hành động (Đánh giá đầu vào hoặc Vào hồ sơ) */}
        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('minitest')}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Lưu &amp; Đánh giá đầu vào (Mini Test 15&apos;)
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('profile')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>Hoàn tất thiết lập hồ sơ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
