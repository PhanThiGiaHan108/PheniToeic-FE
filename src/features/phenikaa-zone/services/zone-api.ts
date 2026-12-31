import { apiFetch } from '@/lib/api/client';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Faculty, Major, OutputStandard } from '@/types/auth';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface EquivalenceRow {
  level: string;
  cefr: string;
  vstep: string;
  aptis_esol: string;
  ielts: string;
  toefl_ibt: string;
  cambridge: string;
  linguaskill: string;
  toeic_4_skills: string;
  note: string;
}

export interface PhenikaaDocument {
  id: string;
  title: string;
  doc_type: 'regulation' | 'form' | 'schedule';
  file_url: string;
  summary: string | null;
  published_at: string;
}

export interface ScoreCalculatorResponse {
  major: Major & { faculty?: Faculty | null };
  cohort: number;
  cohort_label: string;
  requires_four_skills: boolean;
  cefr_level: string;
  knlnn_level: string;
  decision_ref: string;
  is_passed: boolean;
  current: {
    lr_total: number;
    speaking: number | null;
    writing: number | null;
    sw_total: number | null;
  };
  required: {
    lr_total: number;
    speaking: number | null;
    writing: number | null;
    sw_total: number | null;
  };
  missing: {
    lr_total: number;
    speaking: number | null;
    writing: number | null;
    sw_total: number | null;
  };
  checks: {
    lr_passed: boolean;
    speaking_passed: boolean | null;
    writing_passed: boolean | null;
  };
  equivalents: Record<string, string>;
  suggestions: string[];
}

export const FALLBACK_EQUIVALENCE_ROWS: EquivalenceRow[] = [
  {
    level: 'Bậc 1/6',
    cefr: 'A1',
    vstep: 'VSTEP.1',
    aptis_esol: 'APTIS ESOL General: A1',
    ielts: '—',
    toefl_ibt: '—',
    cambridge: 'A1 Key/Key for Schools (KET): 100–119',
    linguaskill: '100–119',
    toeic_4_skills: 'L&R 120–220, S 50–60, W 30–40',
    note: '',
  },
  {
    level: 'Bậc 2/6',
    cefr: 'A2',
    vstep: 'VSTEP.2',
    aptis_esol: 'APTIS ESOL General: A2',
    ielts: '4.0',
    toefl_ibt: '30',
    cambridge: 'A2 Key/Key for Schools (KET): 210–139*',
    linguaskill: '120–139',
    toeic_4_skills: 'L&R 225–445, S 70–90, W 50–80',
    note: '*Lưu ý: bản in gốc Phụ lục 2 dòng Bậc 2 (KET) ghi 210–139 (khả năng lỗi đánh máy của 120–139).',
  },
  {
    level: 'Bậc 3/6',
    cefr: 'B1',
    vstep: 'VSTEP.3-5: 4.0–5.5',
    aptis_esol: 'General: B1 / Advanced: B1',
    ielts: '4.5–5.0',
    toefl_ibt: '31–45',
    cambridge: 'B1 Preliminary (PET) / Business Preliminary',
    linguaskill: '140–159',
    toeic_4_skills: 'L&R 450–595, S 100–130, W 90–120',
    note: 'Áp dụng cho CTĐT chuẩn (K17+ đủ 4 kỹ năng; K16 trở về trước chỉ cần L&R ≥ 450).',
  },
  {
    level: 'Bậc 4/6',
    cefr: 'B2',
    vstep: 'VSTEP.3-5: 6.0–8.0',
    aptis_esol: 'General: B2 / Advanced: B2',
    ielts: '5.5–6.5',
    toefl_ibt: '46–93',
    cambridge: 'B2 First (FCE) / Business Vantage',
    linguaskill: '160–179',
    toeic_4_skills: 'L&R 600–845, S 140–160, W 130–150',
    note: 'Áp dụng cho CTĐT đặc thù, tài năng (theo Phụ lục 1 QĐ 1010).',
  },
  {
    level: 'Bậc 5/6',
    cefr: 'C1',
    vstep: 'VSTEP.3-5: 8.5–10',
    aptis_esol: 'APTIS ESOL Advanced: C1',
    ielts: '7.0–8.0',
    toefl_ibt: '94–109',
    cambridge: 'C1 Advanced (CAE) / C1 Business Higher',
    linguaskill: '—',
    toeic_4_skills: 'L&R 850–940, S 170–180, W 160–180',
    note: 'Áp dụng cho chuyên ngành Ngôn ngữ Anh (FLE1).',
  },
  {
    level: 'Bậc 6/6',
    cefr: 'C2',
    vstep: '—',
    aptis_esol: 'APTIS ESOL Advanced: C2',
    ielts: '8.5–9.0',
    toefl_ibt: '110–120',
    cambridge: 'C2 Proficiency (CPE)',
    linguaskill: '—',
    toeic_4_skills: 'L&R 945–990, S 190–200, W 190–200',
    note: '',
  },
];

export async function calculateScoreGapApi(payload: {
  major_id: string;
  cohort: number;
  lr_score?: number;
  listening_score?: number;
  reading_score?: number;
  speaking_score?: number;
  writing_score?: number;
}): Promise<ScoreCalculatorResponse> {
  const res = await apiFetch<ApiEnvelope<ScoreCalculatorResponse>>(
    '/phenikaa-zone/score-calculator',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function fetchPhenikaaDocuments(
  docType?: string,
): Promise<PhenikaaDocument[]> {
  try {
    const query = docType && docType !== 'all' ? `?doc_type=${docType}` : '';
    const res = await apiFetch<ApiEnvelope<PhenikaaDocument[]>>(
      `/phenikaa-zone/documents${query}`,
    );
    return res.data;
  } catch {
    const supabase = createSupabaseBrowserClient();
    let q = supabase
      .from('phenikaa_documents')
      .select('id, title, doc_type, file_url, summary, published_at')
      .order('published_at', { ascending: false });
    if (docType && docType !== 'all') {
      q = q.eq('doc_type', docType);
    }
    const { data } = await q;
    return (data ?? []) as PhenikaaDocument[];
  }
}

export async function fetchEquivalenceMatrix(): Promise<EquivalenceRow[]> {
  try {
    const res = await apiFetch<ApiEnvelope<EquivalenceRow[]>>(
      '/phenikaa-zone/equivalents',
    );
    return res.data;
  } catch {
    return FALLBACK_EQUIVALENCE_ROWS;
  }
}

export type { Faculty, Major, OutputStandard };
