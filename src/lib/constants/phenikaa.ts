export const PHENIKAA_STUDENT_EMAIL_DOMAIN = '@st.phenikaa-uni.edu.vn';

export interface PhenikaaStudentInfo {
  isValid: boolean;
  studentId: string;
  cohort: number | null; // VD: 16 cho K16, 17 cho K17, 18 cho K18, 19 cho K19
  cohortLabel: string | null; // VD: "K16", "K17"
  requiresFourSkills: boolean; // false cho K16 trở về trước (2 kỹ năng), true cho K17+ (4 kỹ năng)
  error?: string;
}

/**
 * Kiểm tra & nhận diện thông tin Sinh viên Phenikaa từ MSSV hoặc email trường:
 * - Công thức Khóa: Khóa = 2 chữ số đầu - 6 (VD: 22xxxx -> K16, 23xxxx -> K17, 24xxxx -> K18, 25xxxx -> K19)
 * - Định dạng MSSV:
 *   + K18 trở về trước (cohort <= 18): gồm đúng 8 chữ số
 *   + K19 trở lên (cohort >= 19): gồm đúng 12 chữ số
 * - Chuẩn kỹ năng:
 *   + K16 trở về trước (cohort <= 16): chỉ cần 2 kỹ năng (Nghe & Đọc) -> requiresFourSkills = false
 *   + K17 trở lên (cohort >= 17): cần đủ 4 kỹ năng (Nghe, Đọc, Nói, Viết) -> requiresFourSkills = true
 */
export function parsePhenikaaStudentId(input: string): PhenikaaStudentInfo {
  const trimmed = input.trim().toLowerCase();
  const rawId = trimmed.endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN)
    ? trimmed.slice(0, -PHENIKAA_STUDENT_EMAIL_DOMAIN.length)
    : trimmed;

  const digitsMatch = rawId.match(/(\d{8}|\d{12})$/);
  const studentId = /^\d+$/.test(rawId) ? rawId : digitsMatch?.[1] ?? '';

  if (!/^\d+$/.test(studentId) || studentId.length < 2) {
    return {
      isValid: false,
      studentId: rawId,
      cohort: null,
      cohortLabel: null,
      requiresFourSkills: false,
      error: 'MSSV chỉ được chứa chữ số hợp lệ.',
    };
  }

  const yearPrefix = parseInt(studentId.slice(0, 2), 10);
  const cohort = yearPrefix - 6;

  if (cohort <= 0) {
    return {
      isValid: false,
      studentId,
      cohort: null,
      cohortLabel: null,
      requiresFourSkills: false,
      error: '2 chữ số đầu của MSSV không hợp lệ.',
    };
  }

  const requiresFourSkills = cohort >= 17;

  if (cohort <= 18 && studentId.length !== 8) {
    return {
      isValid: false,
      studentId,
      cohort,
      cohortLabel: `K${cohort}`,
      requiresFourSkills,
      error: `MSSV từ khóa K18 trở về trước (K${cohort}) phải gồm đúng 8 chữ số.`,
    };
  }

  if (cohort >= 19 && studentId.length !== 12) {
    return {
      isValid: false,
      studentId,
      cohort,
      cohortLabel: `K${cohort}`,
      requiresFourSkills,
      error: `MSSV từ khóa K19 trở lên (K${cohort}) phải gồm đúng 12 chữ số.`,
    };
  }

  return {
    isValid: true,
    studentId,
    cohort,
    cohortLabel: `K${cohort}`,
    requiresFourSkills,
  };
}
