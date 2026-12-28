export const PHENIKAA_STUDENT_EMAIL_DOMAIN = '@st.phenikaa-uni.edu.vn';

export interface PhenikaaStudentInfo {
  isValid: boolean;
  studentId: string;
  cohort: number | null; // e.g., 17 for K17, 18 for K18, 19 for K19
  cohortLabel: string | null; // e.g., "K17"
  requiresFourSkills: boolean; // True for K17+ per QĐ 1010/QĐ-ĐHP-ĐT
  error?: string;
}

/**
 * Kiểm tra & nhận diện thông tin Sinh viên Phenikaa từ MSSV hoặc email trường:
 * - Công thức Khóa: Khóa = 2 chữ số đầu - 6 (VD: 23xxxx -> K17, 24xxxx -> K18, 25xxxx -> K19)
 * - Định dạng MSSV: K17, K18 gồm đúng 8 chữ số; K19 trở lên gồm đúng 12 chữ số.
 * - Mọi khóa từ K17 trở lên tự động bật chế độ theo dõi đủ 4 kỹ năng (QĐ 1010/QĐ-ĐHP-ĐT).
 */
export function parsePhenikaaStudentId(input: string): PhenikaaStudentInfo {
  const trimmed = input.trim().toLowerCase();
  const rawId = trimmed.endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN)
    ? trimmed.slice(0, -PHENIKAA_STUDENT_EMAIL_DOMAIN.length)
    : trimmed;

  // Extract digits if email prefix contains digits, or check pure digits for MSSV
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

  if (cohort === 17 || cohort === 18) {
    if (studentId.length !== 8) {
      return {
        isValid: false,
        studentId,
        cohort,
        cohortLabel: `K${cohort}`,
        requiresFourSkills: true,
        error: `MSSV khóa K${cohort} phải gồm đúng 8 chữ số.`,
      };
    }
  } else if (cohort >= 19) {
    if (studentId.length !== 12) {
      return {
        isValid: false,
        studentId,
        cohort,
        cohortLabel: `K${cohort}`,
        requiresFourSkills: true,
        error: `MSSV từ khóa K19 trở lên phải gồm đúng 12 chữ số.`,
      };
    }
  }

  return {
    isValid: cohort > 0,
    studentId,
    cohort: cohort > 0 ? cohort : null,
    cohortLabel: cohort > 0 ? `K${cohort}` : null,
    requiresFourSkills: cohort >= 17,
  };
}
