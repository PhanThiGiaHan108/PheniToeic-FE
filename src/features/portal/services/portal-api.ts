import { apiFetch } from '@/lib/api/client';

export interface ArticleSummary {
  id: string;
  slug: string;
  category: 'guide' | 'faq';
  title: string;
  excerpt: string | null;
  published_at: string | null;
  updated_at?: string | null;
}

export interface ArticleDetail extends ArticleSummary {
  content_md: string;
}

export interface ExamCatalogItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  exam_type: 'mini_20' | 'phenikaa_entry_50' | 'full_200';
  duration_minutes: number;
  total_questions: number;
  is_guest_allowed: boolean;
  attempt_count: number;
}

export interface GuestQuestion {
  id: string;
  group_id: string | null;
  part: number;
  question_number: number;
  stem: string | null;
  options_json: Record<string, string>;
  difficulty: number;
}

export interface GuestQuestionGroup {
  id: string;
  part: number;
  group_order: number;
  audio_url: string | null;
  audio_start_sec: number | null;
  audio_end_sec: number | null;
  image_urls: string[];
  passage_en: string | null;
}

export interface GuestExamSession {
  exam: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    exam_type: string;
    duration_minutes: number;
    total_questions: number;
    full_audio_url: string | null;
    is_guest_allowed: boolean;
  };
  groups: GuestQuestionGroup[];
  questions: GuestQuestion[];
}

export interface GuestSubmitResult {
  exam: {
    slug: string;
    title: string;
    exam_type: string;
  };
  summary: {
    total_questions: number;
    correct_count: number;
    listening_correct: number;
    listening_total: number;
    reading_correct: number;
    reading_total: number;
    estimated_listening_score: number;
    estimated_reading_score: number;
    estimated_total_score: number;
    time_spent_sec: number;
    is_reference_only: boolean;
    guest_mode: boolean;
  };
  part_breakdown: Array<{
    part: number;
    total: number;
    correct: number;
  }>;
  reviews: Array<{
    id: string;
    part: number;
    question_number: number;
    stem: string | null;
    options_json: Record<string, string>;
    selected_option: string | null;
    correct_option: string;
    is_correct: boolean;
    explanation_vi: string | null;
    evidence_quote: string | null;
  }>;
}

export async function fetchGuestExamSession(slug: string): Promise<GuestExamSession> {
  const res = await apiFetch<{ success: boolean; data: GuestExamSession }>(
    `/portal/exams/${encodeURIComponent(slug)}/guest-session`,
    { cache: 'no-store' },
  );
  return res.data;
}

export async function submitGuestExam(
  slug: string,
  payload: { answers: Record<string, string>; time_spent_sec: number },
): Promise<GuestSubmitResult> {
  const res = await apiFetch<{ success: boolean; data: GuestSubmitResult }>(
    `/portal/exams/${encodeURIComponent(slug)}/guest-submit`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}
