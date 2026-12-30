export interface Faculty {
  id: string;
  code: string;
  name: string;
}

export interface Major {
  id: string;
  faculty_id: string;
  code: string;
  name: string;
  program_type: 'standard' | 'special' | 'language';
}

export interface OutputStandard {
  id: string;
  major_id: string;
  min_cohort: number;
  cefr_level: 'B1' | 'B2' | 'C1';
  min_listening: number | null;
  min_reading: number | null;
  min_lr_total: number | null;
  min_speaking: number | null;
  min_writing: number | null;
  min_sw_total: number | null;
  equivalents_json: Record<string, string>;
  decision_ref: string;
}

export interface PhenikaaCatalog {
  faculties: Faculty[];
  majors: Major[];
  standards: OutputStandard[];
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'student' | 'admin';
  is_phenikaa: boolean;
  student_id: string | null;
  cohort: number | null;
  faculty_id: string | null;
  major_id: string | null;
  requires_four_skills: boolean;
  target_lr_score: number | null;
  target_sw_score: number | null;
  target_exam_date: string | null;
  onboarding_completed: boolean;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  theme: 'light' | 'dark' | 'system';
  sfx_enabled: boolean;
  created_at: string;
  updated_at?: string;
  faculty?: Faculty | null;
  major?: Major | null;
  applied_standard?: OutputStandard | null;
}

export interface OnboardingPayload {
  is_phenikaa: boolean;
  full_name?: string;
  student_id?: string;
  cohort?: number;
  faculty_id?: string;
  major_id?: string;
  target_lr_score?: number;
  target_sw_score?: number;
  target_exam_date?: string;
}

export interface UpdateProfilePayload {
  full_name?: string;
  avatar_url?: string | null;
  is_phenikaa?: boolean;
  student_id?: string | null;
  cohort?: number | null;
  faculty_id?: string | null;
  major_id?: string | null;
  target_lr_score?: number | null;
  target_sw_score?: number | null;
  target_exam_date?: string | null;
  theme?: 'light' | 'dark' | 'system';
  sfx_enabled?: boolean;
}
