import { apiFetch } from '@/lib/api/client';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  parsePhenikaaStudentId,
  PHENIKAA_STUDENT_EMAIL_DOMAIN,
} from '@/lib/constants/phenikaa';
import type {
  Faculty,
  Major,
  OnboardingPayload,
  OutputStandard,
  PhenikaaCatalog,
  UpdateProfilePayload,
  UserProfile,
} from '@/types/auth';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function isNetworkError(err: unknown): boolean {
  return (
    err instanceof TypeError ||
    (err instanceof Error &&
      /failed to fetch|networkerror|econnrefused|load failed/i.test(err.message))
  );
}

/**
 * QT-02: Chọn chuẩn áp dụng có min_cohort lớn nhất nhưng <= khóa của sinh viên.
 */
export function findApplicableStandard(
  standards: OutputStandard[],
  majorId: string | null | undefined,
  cohort: number | null | undefined,
): OutputStandard | null {
  if (!majorId) return null;
  const matching = standards
    .filter(
      (s) =>
        s.major_id === majorId &&
        (cohort === null || cohort === undefined || s.min_cohort <= cohort),
    )
    .sort((a, b) => b.min_cohort - a.min_cohort);

  return matching[0] ?? null;
}

async function getAccessToken(): Promise<string | undefined> {
  const supabase = createSupabaseBrowserClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token;
}

export async function fetchPhenikaaCatalog(): Promise<PhenikaaCatalog> {
  try {
    const res = await apiFetch<ApiEnvelope<PhenikaaCatalog>>('/auth/catalog');
    return res.data;
  } catch (err) {
    if (!isNetworkError(err)) throw err;

    // Fallback directly via Supabase RLS public policies if BE server is offline
    const supabase = createSupabaseBrowserClient();
    const [facultiesRes, majorsRes, standardsRes] = await Promise.all([
      supabase.from('faculties').select('id, code, name').order('name'),
      supabase
        .from('majors')
        .select('id, faculty_id, code, name, program_type')
        .order('name'),
      supabase
        .from('output_standards')
        .select(
          'id, major_id, min_cohort, cefr_level, min_listening, min_reading, min_lr_total, min_speaking, min_writing, min_sw_total, equivalents_json, decision_ref',
        )
        .order('min_cohort', { ascending: false }),
    ]);

    return {
      faculties: (facultiesRes.data ?? []) as Faculty[],
      majors: (majorsRes.data ?? []) as Major[],
      standards: (standardsRes.data ?? []) as OutputStandard[],
    };
  }
}

export async function fetchMyProfile(): Promise<UserProfile | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const res = await apiFetch<ApiEnvelope<UserProfile>>('/auth/me', { token });
    return res.data;
  } catch (err) {
    if (!isNetworkError(err)) throw err;

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select(
        `
        *,
        faculty:faculties(id, code, name),
        major:majors(id, faculty_id, code, name, program_type)
      `,
      )
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) return null;

    let applied_standard: OutputStandard | null = null;
    if (profile.major_id) {
      let q = supabase
        .from('output_standards')
        .select('*')
        .eq('major_id', profile.major_id)
        .order('min_cohort', { ascending: false })
        .limit(1);
      if (profile.cohort) {
        q = q.lte('min_cohort', profile.cohort);
      }
      const { data: stds } = await q;
      applied_standard = (stds?.[0] as OutputStandard | undefined) ?? null;
    }

    return { ...(profile as UserProfile), applied_standard };
  }
}

export async function submitOnboarding(
  payload: OnboardingPayload,
): Promise<UserProfile> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }

  try {
    const res = await apiFetch<ApiEnvelope<UserProfile>>('/auth/onboarding', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch (err) {
    if (!isNetworkError(err)) throw err;

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Chưa đăng nhập.');

    const emailLower = (user.email ?? '').toLowerCase();
    const isPhenikaa =
      payload.is_phenikaa || emailLower.endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN);

    let cohort: number | null = null;
    let studentId: string | null = null;
    let requiresFourSkills = false;

    if (isPhenikaa) {
      const parsed = parsePhenikaaStudentId(payload.student_id || emailLower);
      if (parsed.isValid && parsed.cohort !== null) {
        studentId = parsed.studentId;
        cohort = parsed.cohort;
      } else if (payload.cohort) {
        studentId = payload.student_id?.trim() || null;
        cohort = payload.cohort;
      } else {
        throw new Error(parsed.error || 'MSSV không hợp lệ.');
      }
      requiresFourSkills = cohort >= 17;
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: payload.full_name?.trim() || null,
        is_phenikaa: isPhenikaa,
        student_id: isPhenikaa ? studentId : null,
        cohort: isPhenikaa ? cohort : null,
        faculty_id: isPhenikaa ? payload.faculty_id ?? null : null,
        major_id: isPhenikaa ? payload.major_id ?? null : null,
        requires_four_skills: requiresFourSkills,
        target_lr_score: payload.target_lr_score ?? (isPhenikaa ? 450 : 550),
        target_sw_score:
          payload.target_sw_score ?? (requiresFourSkills ? 190 : null),
        target_exam_date: payload.target_exam_date || null,
        onboarding_completed: true,
      })
      .eq('id', user.id);

    if (error) throw new Error(error.message);
    const updated = await fetchMyProfile();
    if (!updated) throw new Error('Không thể tải lại hồ sơ.');
    return updated;
  }
}

export async function updateMyProfile(
  payload: UpdateProfilePayload,
): Promise<UserProfile> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }

  try {
    const res = await apiFetch<ApiEnvelope<UserProfile>>('/auth/profile', {
      method: 'PATCH',
      token,
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch (err) {
    if (!isNetworkError(err)) throw err;

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Chưa đăng nhập.');

    const { error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id);

    if (error) throw new Error(error.message);
    const updated = await fetchMyProfile();
    if (!updated) throw new Error('Không thể tải lại hồ sơ.');
    return updated;
  }
}

/**
 * API-59: Upload avatar (image/* <= 2MB) via Presigned URL (R2 or Supabase Storage)
 */
export async function uploadAvatarFile(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh định dạng JPEG, PNG, WebP hoặc GIF.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Dung lượng ảnh đại diện không được vượt quá 2MB.');
  }

  const token = await getAccessToken();
  if (!token) {
    throw new Error('Phiên đăng nhập đã hết hạn.');
  }

  try {
    const res = await apiFetch<
      ApiEnvelope<{
        provider: string;
        key: string;
        upload_url: string;
        public_url: string;
      }>
    >('/auth/avatar/upload-url', {
      method: 'POST',
      token,
      body: JSON.stringify({
        mime_type: file.type,
        size: file.size,
        file_name: file.name,
      }),
    });

    const putRes = await fetch(res.data.upload_url, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file,
    });

    if (!putRes.ok) {
      throw new Error('Tải ảnh lên kho lưu trữ thất bại.');
    }

    return res.data.public_url;
  } catch (err) {
    if (!isNetworkError(err)) throw err;

    // Fallback direct upload to Supabase Storage 'avatars' bucket under own folder
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Chưa đăng nhập.');

    const ext = file.name.split('.').pop() || 'png';
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type });

    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    return data.publicUrl;
  }
}
