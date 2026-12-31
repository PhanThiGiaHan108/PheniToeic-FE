# PheniToeic-FE (Frontend Web Application)

Giao diện Web chính thức của **PheniToeic** — Hệ thống hỗ trợ ôn thi TOEIC (4 kỹ năng) và chuẩn ngoại ngữ (Đầu vào – Đầu ra theo Quyết định số 1010/QĐ-ĐHP-ĐT) cho sinh viên Trường Đại học Phenikaa.

## Công nghệ sử dụng

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & Theme**: Tailwind CSS 4, `next-themes` (Sáng / Tối Dark Mode), `lucide-react`
- **State & Charts**: `zustand` (lưu nháp bài thi tự động), `recharts` (Line Chart & Radar/Bar Chart)
- **Auth & Backend Integration**: `@supabase/supabase-js`, `@supabase/ssr` + Kết nối REST API sang **PheniToeic-BE**
- **Media CDN**: Cloudflare R2 (Audio Listening & hình ảnh Part 1–4)

## Cài đặt & Chạy dự án

1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Cấu hình biến môi trường:
   Sao chép `.env.example` thành `.env.local` và điền thông tin Supabase, URL `PheniToeic-BE` (`http://localhost:4000/api/v1`) cùng Cloudflare R2 Public URL.
3. Chạy môi trường phát triển (`http://localhost:3000`):
   ```bash
   npm run dev
   ```

## Cấu trúc Thư mục (`src/`)

- **`app/` (App Router theo 9 Module đặc tả)**:
  - `(public)/`: Trang hướng dẫn SEO (`guides/`), `faq/`, và `phenikaa-zone/` (`standards/`, `score-calculator/`, `documents/`) mở cho cả **Guest Mode**.
  - `(auth)/`: `login/`, `register/`, `forgot-password/`, `callback/`, `onboarding/` (nhận diện email `@st.phenikaa-uni.edu.vn`, tính Khóa = `2 số đầu - 6`, kiểm tra MSSV K17–18 8 số / K19+ 12 số).
  - `(student)/`:
    - `dashboard/` & `leaderboard/` *(Module 7: Biểu đồ năng lực & BXH Tất cả / Khoa-Viện Phenikaa)*
    - `tests/[testId]/` *(Module 2 & 3: Mini Test 15', Đề đầu vào 50c/60' — Nghe 10 · Ngữ pháp 15 · Từ vựng 15 · Đọc hiểu 10, TOEIC Full Test 200c/120')*
    - `practice/parts/` & `practice/grammar/` *(Module 4: Luyện Part 1–7, chỉnh tốc độ audio, Transcript song ngữ, Tap-to-translate)*
    - `vocabulary/flashcards/` & `mistakes/` *(Module 4: 600 từ TOEIC, Flashcard SRS, Print/Export, Sổ tay lỗi sai & Bookmark)*
    - `speaking-writing/speaking/` & `speaking-writing/writing/` *(Module 5: Ghi âm, Word Counter, theo dõi mục tiêu 4 kỹ năng & AI chấm bài)*
    - `community/study-buddy/` & `community/groups/[groupId]/` *(Module 8: Ghép cặp 1-1, Streak, Nhắc học nhẹ, Hội nhóm & Group Challenge)*
    - `profile/` *(Module 1: Hồ sơ học tập & Dark Mode)*
  - `(exam-room)/mock-test/[attemptId]/` & `review/` *(Module 3: Phòng thi thử toàn màn hình Split-pane 2 cột, phím tắt & Chế độ xem lại tô sáng dẫn chứng)*.
  - `admin/` *(Module 9 — `/admin`)*: Quản lý đề thi & Import Excel/CSV/JSON (`exams/`), upload R2 (`media/`), chuẩn đầu ra (`standards/`), `vocabulary/`, `documents/`, `users/`.
- **`features/`**: Tách riêng `components/`, `hooks/`, `services/`, `stores/` cho từng module (`auth`, `landing`, `mock-test`, `practice`, `vocabulary`, `mistakes`, `speaking-writing`, `phenikaa-zone`, `analytics`, `community`, `admin`).
- **`components/`**: Shared UI (`ui/`, `layout/`, `charts/`, `providers/`).
- **`lib/`**: `supabase/` (Browser/Server client), `api/` (HTTP client gọi BE), `r2/` (helper URL media), `constants/phenikaa.ts` (bộ kiểm tra MSSV Phenikaa), `utils/cn.ts`.
