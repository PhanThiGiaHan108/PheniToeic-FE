'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  AlertCircle,
  Award,
  Camera,
  CheckCircle2,
  KeyRound,
  Loader2,
  Monitor,
  Moon,
  Save,
  Sun,
  Volume2,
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
  updateMyProfile,
  uploadAvatarFile,
} from '@/features/auth/services/auth-api';
import type { PhenikaaCatalog, UserProfile } from '@/types/auth';
import { PasswordInput } from '@/components/ui/password-input';
import { cn } from '@/lib/utils/cn';

const COHORT_OPTIONS = [14, 15, 16, 17, 18, 19, 20, 21, 22];

export function ProfileSettings() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme: currentTheme, setTheme } = useTheme();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [changingPassword, setChangingPassword] = React.useState(false);

  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [catalog, setCatalog] = React.useState<PhenikaaCatalog>({
    faculties: [],
    majors: [],
    standards: [],
  });

  const [fullName, setFullName] = React.useState('');
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [isPhenikaa, setIsPhenikaa] = React.useState(false);
  const [studentId, setStudentId] = React.useState('');
  const [manualCohort, setManualCohort] = React.useState<number>(17);
  const [useManualCohort, setUseManualCohort] = React.useState(false);
  const [facultyId, setFacultyId] = React.useState('');
  const [majorId, setMajorId] = React.useState('');
  const [targetLrScore, setTargetLrScore] = React.useState<number>(550);
  const [targetSwScore, setTargetSwScore] = React.useState<number>(190);
  const [targetExamDate, setTargetExamDate] = React.useState('');
  const [themePref, setThemePref] = React.useState<'light' | 'dark' | 'system'>('system');
  const [sfxEnabled, setSfxEnabled] = React.useState(true);

  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(
    searchParams.get('onboarding') === 'done'
      ? searchParams.get('entry') === 'minitest'
        ? 'Đã lưu thiết lập hồ sơ! Bạn có thể kiểm tra mục tiêu chuẩn đầu ra bên dưới trước khi làm Mini Test.'
        : 'Đã hoàn tất thiết lập hồ sơ học tập!'
      : null,
  );

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prof, cat] = await Promise.all([
          fetchMyProfile(),
          fetchPhenikaaCatalog(),
        ]);

        if (!active) return;

        if (!prof) {
          router.replace('/login?next=/profile');
          return;
        }

        setProfile(prof);
        setCatalog(cat);
        setFullName(prof.full_name ?? '');
        setAvatarUrl(prof.avatar_url);
        setIsPhenikaa(prof.is_phenikaa);
        setStudentId(prof.student_id ?? '');
        if (prof.cohort) {
          setManualCohort(prof.cohort);
          const check = parsePhenikaaStudentId(prof.student_id || prof.email);
          if (!check.isValid) {
            setUseManualCohort(true);
          }
        }
        setFacultyId(prof.faculty_id ?? cat.faculties[0]?.id ?? '');
        setMajorId(prof.major_id ?? '');
        setTargetLrScore(prof.target_lr_score ?? (prof.is_phenikaa ? 450 : 550));
        setTargetSwScore(prof.target_sw_score ?? 190);
        setTargetExamDate(prof.target_exam_date ?? '');
        setThemePref(prof.theme ?? 'system');
        setSfxEnabled(prof.sfx_enabled ?? true);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải thông tin hồ sơ.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  const isPhenikaaEmail = Boolean(
    profile?.email.toLowerCase().endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN),
  );

  const parsedMssv = React.useMemo(
    () => parsePhenikaaStudentId(studentId || profile?.email || ''),
    [studentId, profile?.email],
  );

  const effectiveCohort = React.useMemo(() => {
    if (!isPhenikaa) return null;
    if (!useManualCohort && parsedMssv.isValid && parsedMssv.cohort !== null) {
      return parsedMssv.cohort;
    }
    return manualCohort;
  }, [isPhenikaa, useManualCohort, parsedMssv, manualCohort]);

  const requiresFourSkills = Boolean(
    isPhenikaa && effectiveCohort !== null && effectiveCohort >= 17,
  );

  const filteredMajors = React.useMemo(
    () => catalog.majors.filter((m) => !facultyId || m.faculty_id === facultyId),
    [catalog.majors, facultyId],
  );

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

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);
    setUploadingAvatar(true);

    try {
      const publicUrl = await uploadAvatarFile(file);
      const updated = await updateMyProfile({ avatar_url: publicUrl });
      setAvatarUrl(updated.avatar_url);
      setProfile(updated);
      setSuccess('Đã cập nhật ảnh đại diện thành công.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Tải ảnh đại diện thất bại.',
      );
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (isPhenikaa && !parsedMssv.isValid && !useManualCohort) {
      setError(
        parsedMssv.error ||
          'MSSV chưa hợp lệ. Hãy kiểm tra lại hoặc chọn Khóa thủ công.',
      );
      return;
    }

    setSaving(true);
    try {
      const updated = await updateMyProfile({
        full_name: fullName.trim(),
        is_phenikaa: isPhenikaa,
        student_id: isPhenikaa ? studentId.trim() || null : null,
        cohort:
          isPhenikaa && (useManualCohort || !parsedMssv.isValid)
            ? manualCohort
            : effectiveCohort,
        faculty_id: isPhenikaa ? facultyId || null : null,
        major_id: isPhenikaa ? majorId || null : null,
        target_lr_score: targetLrScore,
        target_sw_score:
          !isPhenikaa || requiresFourSkills ? targetSwScore : null,
        target_exam_date: targetExamDate || null,
        theme: themePref,
        sfx_enabled: sfxEnabled,
      });

      setProfile(updated);
      setTheme(themePref);
      setSuccess('Đã lưu thông tin hồ sơ học tập & tùy chọn giao diện.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cập nhật hồ sơ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleThemeCardClick = (val: 'light' | 'dark' | 'system') => {
    setThemePref(val);
    setTheme(val);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword) {
      setError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu mới cần ít nhất 6 ký tự.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setChangingPassword(true);
    try {
      const supabase = createSupabaseBrowserClient();

      // Xác thực mật khẩu cũ trước khi cho phép đổi sang mật khẩu mới
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: profile?.email ?? '',
        password: currentPassword,
      });

      if (verifyErr) {
        setError('Mật khẩu hiện tại không chính xác. Vui lòng kiểm tra lại.');
        return;
      }

      const { error: pwErr } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (pwErr) {
        setError(pwErr.message);
      } else {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setSuccess('Đổi mật khẩu thành công.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đổi mật khẩu.');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Đang tải hồ sơ cá nhân...</span>
      </div>
    );
  }

  if (!profile) return null;

  const initials = (fullName || profile.email)
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt="Avatar"
                className="h-16 w-16 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B3C5D] text-lg font-bold text-white dark:bg-orange-600">
                {initials}
              </div>
            )}
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              title="Đổi ảnh đại diện (tối đa 2MB)"
              className="absolute -right-1.5 -bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {uploadingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {fullName || 'Học viên PheniToeic'}
              </h1>
              {profile.role === 'admin' && (
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  Admin
                </span>
              )}
              {isPhenikaa && (
                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                  SV Phenikaa {effectiveCohort ? `· K${effectiveCohort}` : ''}
                </span>
              )}
              {isPhenikaa && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {requiresFourSkills ? 'Chuẩn 4 kỹ năng' : 'Chuẩn 2 kỹ năng (L&R)'}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {profile.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 px-4 py-2 text-center dark:bg-slate-950">
            <div className="text-xs text-slate-500">Chuỗi học (Streak)</div>
            <div className="font-bold text-slate-900 dark:text-white">
              {profile.current_streak} ngày
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-2 text-center dark:bg-slate-950">
            <div className="text-xs text-slate-500">Mục tiêu L&amp;R</div>
            <div className="font-bold text-[#0B3C5D] dark:text-orange-400">
              {targetLrScore} / 990
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Thông tin học tập &amp; Mục tiêu điểm
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cập nhật thông tin cá nhân, Khoa/Ngành và mốc điểm TOEIC hướng tới.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Họ và tên
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Nhóm người học
            </label>
            <select
              value={isPhenikaa ? 'phenikaa' : 'guest'}
              disabled={isPhenikaaEmail}
              onChange={(e) => setIsPhenikaa(e.target.value === 'phenikaa')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="phenikaa">Sinh viên ĐH Phenikaa</option>
              <option value="guest">Người tự học TOEIC ngoài trường</option>
            </select>
          </div>
        </div>

        {isPhenikaa && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Mã số sinh viên (MSSV)
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="VD: 22010840, 23010840, 250100001234"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  K18 trở về trước: 8 chữ số · K19+: 12 chữ số
                </p>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Khóa đào tạo
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseManualCohort((v) => !v)}
                    className="text-xs font-semibold text-[#0B3C5D] hover:underline dark:text-orange-400"
                  >
                    {useManualCohort ? 'Tự động từ MSSV' : 'Chọn Khóa thủ công'}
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
                        Khóa K{c} ({c >= 17 ? '4 kỹ năng' : '2 kỹ năng'})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex h-[42px] items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    {effectiveCohort ? `Khóa K${effectiveCohort}` : 'Chưa xác định'}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Khoa / Trường thành viên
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

            {appliedStandard && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-white px-4 py-3 text-xs dark:border-orange-900/50 dark:bg-slate-900">
                <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <Award className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  <span>
                    Chuẩn đầu ra ngành ({appliedStandard.decision_ref}):{' '}
                    <strong>
                      {appliedStandard.equivalents_json?.knlnn_vn} (
                      {appliedStandard.cefr_level})
                    </strong>
                  </span>
                </div>
                <div className="font-semibold text-[#0B3C5D] dark:text-orange-300">
                  {requiresFourSkills
                    ? `L&R ≥ ${appliedStandard.min_lr_total} · Nói ≥ ${appliedStandard.min_speaking} · Viết ≥ ${appliedStandard.min_writing}`
                    : `TOEIC 2 kỹ năng (Nghe & Đọc) ≥ ${appliedStandard.min_lr_total}`}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mục tiêu điểm & Ngày thi */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mục tiêu TOEIC L&amp;R (/990)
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
                Mục tiêu TOEIC S&amp;W (/400)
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
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Ngày dự kiến thi
            </label>
            <input
              type="date"
              value={targetExamDate}
              onChange={(e) => setTargetExamDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Giao diện Sáng / Tối & Hiệu ứng âm thanh (FN-06) */}
        <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
          <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Giao diện &amp; Trải nghiệm (Dark Mode &amp; SFX)
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { val: 'light', label: 'Sáng', icon: Sun },
                  { val: 'dark', label: 'Tối', icon: Moon },
                  { val: 'system', label: 'Hệ thống', icon: Monitor },
                ] as const
              ).map(({ val, label, icon: Icon }) => {
                const active = (currentTheme ?? themePref) === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleThemeCardClick(val)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 text-xs font-semibold transition',
                      active
                        ? 'border-[#0B3C5D] bg-[#0B3C5D]/10 text-[#0B3C5D] dark:border-orange-500 dark:bg-orange-950/40 dark:text-orange-300'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Volume2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <div>
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Âm thanh phản hồi (SFX)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Hiệu ứng âm thanh khi luyện tập &amp; cảnh báo giờ
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={sfxEnabled}
                onChange={(e) => setSfxEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#0B3C5D] dark:accent-orange-500"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C5D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Lưu thay đổi hồ sơ</span>
          </button>
        </div>
      </form>

      {/* Đổi mật khẩu */}
      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Đổi mật khẩu đăng nhập
          </h2>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Mật khẩu hiện tại
          </label>
          <PasswordInput
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Nhập mật khẩu đang sử dụng"
            autoComplete="current-password"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mật khẩu mới
            </label>
            <PasswordInput
              minLength={6}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete="new-password"
              showStrength
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Xác nhận mật khẩu mới
            </label>
            <PasswordInput
              minLength={6}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              autoComplete="new-password"
              matchValue={newPassword}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={changingPassword}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {changingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Cập nhật mật khẩu</span>
          </button>
        </div>
      </form>
    </div>
  );
}
