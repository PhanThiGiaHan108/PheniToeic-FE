import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Columns2,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenLine,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import {
  AnimatedCounter,
  HeroInteractivePreview,
  ScrollReveal,
  SpotlightCard,
} from '@/components/ui/motion';

const EXAM_MODES = [
  {
    badge: 'Guest Mode · Làm thử ngay',
    badgeClass:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
    title: 'Mini Test Đánh giá nhanh',
    duration: '15 phút',
    questions: '20 câu hỏi',
    description:
      '8 câu Listening (Part 1–4) + 12 câu Reading (Part 5–7). Cho phép làm thử không cần đăng nhập để ước lượng nhanh trình độ hiện tại.',
    highlights: [
      'Không bắt buộc tạo tài khoản trước',
      'Ước lượng điểm & phân tích Part yếu',
      'Đồng bộ kết quả ngay khi đăng ký',
    ],
    ctaLabel: 'Thiết lập & Làm thử',
    ctaHref: '/register',
    featured: false,
  },
  {
    badge: 'Chuẩn Phenikaa · Phổ biến nhất',
    badgeClass: 'bg-orange-500 text-white dark:bg-orange-500 dark:text-white',
    title: 'Đề Tiếng Anh Đầu vào Phenikaa',
    duration: '60 phút',
    questions: '100 câu hỏi',
    description:
      'Mô phỏng đúng cấu trúc 50 câu Nghe + 50 câu Đọc đầu khóa của Trường Đại học Phenikaa với chế độ phòng thi nghiêm túc.',
    highlights: [
      'Khóa tua audio ở chế độ Thi thật',
      'Cảnh báo trực quan mốc 15 phút & 5 phút cuối',
      'Đối chiếu trực tiếp chuẩn ngành QĐ 1010',
    ],
    ctaLabel: 'Bắt đầu ôn đề đầu vào',
    ctaHref: '/register',
    featured: true,
  },
  {
    badge: 'Chuẩn Quốc tế IIG / ETS',
    badgeClass:
      'bg-blue-100 text-[#0B3C5D] dark:bg-blue-950/70 dark:text-blue-300',
    title: 'TOEIC Full Test Chuyên nghiệp',
    duration: '120 phút',
    questions: '200 câu hỏi',
    description:
      'Trải nghiệm trọn vẹn 45 phút Listening + 75 phút Reading trên giao diện Split-pane 2 cột chuẩn thi máy tính, quy đổi thang 10–990.',
    highlights: [
      'Lưu nháp tự động chống mất bài khi F5 / rớt mạng',
      'Phím tắt A/B/C/D, mũi tên chuyển câu, F cắm cờ',
      'Review giải thích song ngữ & tô sáng dẫn chứng',
    ],
    ctaLabel: 'Chinh phục Full Test 990',
    ctaHref: '/register',
    featured: false,
  },
];

const CORE_FEATURES = [
  {
    icon: Columns2,
    title: 'Phòng thi Split-Pane 2 cột chuẩn máy tính',
    desc: 'Cột trái hiển thị hình ảnh/đoạn văn đọc hiểu kéo chỉnh tỷ lệ & cỡ chữ; cột phải hiển thị câu hỏi cùng bảng lưới 100/200 câu trực quan.',
    tag: 'Mock Test Room',
  },
  {
    icon: Headphones,
    title: 'Luyện sâu Part 1–7 & Tap-to-translate',
    desc: 'Tùy chỉnh tốc độ audio 0.75x–1.5x, lặp câu (Loop), bật/tắt Transcript song ngữ Anh–Việt và chạm bất kỳ từ nào để tra nghĩa tức thì.',
    tag: 'Listening & Reading',
  },
  {
    icon: Mic,
    title: 'Luyện đủ 4 Kỹ năng: Speaking & Writing',
    desc: 'Đáp ứng chuẩn bắt buộc cho sinh viên K17+: thu âm trực tiếp trên trình duyệt, khung viết đếm từ (Word Counter) và tích hợp Gemini AI chấm chữa.',
    tag: 'TOEIC 4 Kỹ năng',
  },
  {
    icon: Brain,
    title: 'Kho 600 từ TOEIC & Flashcard SRS (SM-2)',
    desc: 'Ôn từ vựng cốt lõi theo thuật toán lặp lại ngắt quãng 4 mức (Again/Hard/Good/Easy), hỗ trợ lưu từ cá nhân và xuất file PDF/CSV.',
    tag: 'Vocabulary SRS',
  },
  {
    icon: TrendingUp,
    title: 'Sổ tay lỗi sai & Biểu đồ Radar năng lực',
    desc: 'Tự động gom mọi câu làm sai theo từng Part cho đến khi làm đúng 2 lần liên tiếp; theo dõi tiến độ qua Line Chart & Radar Chart.',
    tag: 'Analytics',
  },
  {
    icon: Users,
    title: 'Ghép cặp Study Buddy & BXH Khoa/Trường',
    desc: 'Tìm bạn đồng hành cùng mục tiêu điểm & cùng Trường/Khoa, giữ chuỗi ngày học (Streak), nhắc học nhẹ và thi đua trên bảng xếp hạng.',
    tag: 'Community',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 selection:bg-orange-500 selection:text-white dark:bg-[#080e1a] dark:text-slate-100">
      <SiteHeader />

      <main className="flex-1">
        {/* ================= 1. HERO SECTION ================= */}
        <section className="bg-dot-grid relative overflow-hidden border-b border-slate-200/70 pt-10 pb-16 sm:pt-16 sm:pb-24 dark:border-slate-800/70">
          {/* Animated breathing ambient gradient orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-28 -z-10 flex justify-center overflow-hidden"
          >
            <div className="animate-blob-breath h-[420px] w-[540px] rounded-full bg-gradient-to-tr from-[#0B3C5D]/20 via-sky-400/15 to-transparent blur-3xl dark:from-[#0B3C5D]/40 dark:via-sky-500/15" />
            <div className="animate-blob-delayed -ml-24 h-[380px] w-[480px] rounded-full bg-gradient-to-bl from-orange-400/20 via-amber-300/10 to-transparent blur-3xl dark:from-orange-500/20 dark:via-amber-500/10" />
          </div>

          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Hero Copy (Staggered Entrance) */}
              <div className="lg:col-span-7">
                <ScrollReveal delay={0}>
                  <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-3.5 py-1.5 text-xs font-bold text-orange-800 shadow-2xs dark:border-orange-900/60 dark:bg-orange-950/60 dark:text-orange-300">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-orange-600 dark:text-orange-400" />
                    <span>
                      Đại học Phenikaa · Chuẩn Ngoại ngữ QĐ 1010/QĐ-ĐHP-ĐT
                    </span>
                  </div>
                </ScrollReveal>

                <ScrollReveal delay={90}>
                  <h1 className="mt-5 text-3xl leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                    Chinh phục{' '}
                    <span className="animate-gradient-text bg-gradient-to-r from-[#0B3C5D] via-[#1c77b8] to-orange-600 bg-clip-text text-transparent dark:from-sky-300 dark:via-blue-400 dark:to-orange-400">
                      TOEIC 4 Kỹ năng
                    </span>{' '}
                    &amp; Chuẩn ngoại ngữ{' '}
                    <span className="text-orange-600 dark:text-orange-400">
                      Phenikaa
                    </span>
                  </h1>
                </ScrollReveal>

                <ScrollReveal delay={170}>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                    Hệ thống tự động nhận diện Khóa &amp; Ngành học từ email sinh
                    viên (K16 trở về trước 2 kỹ năng, K17+ đủ 4 kỹ năng), tính
                    chính xác điểm còn thiếu và mô phỏng phòng thi máy tính 2 cột.
                  </p>
                </ScrollReveal>

                <ScrollReveal delay={250}>
                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <Link
                      href="/register"
                      className="btn-shimmer group inline-flex items-center gap-2 rounded-xl bg-[#0B3C5D] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0B3C5D]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#092f49] active:scale-[0.98] dark:bg-orange-600 dark:shadow-orange-600/20 dark:hover:bg-orange-500"
                    >
                      <span>Bắt đầu lộ trình miễn phí</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>

                    <Link
                      href="/phenikaa-zone/standards"
                      className="group inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-orange-700 dark:hover:bg-slate-800"
                    >
                      <Award className="h-4 w-4 text-orange-600 transition-transform duration-200 group-hover:rotate-12 dark:text-orange-400" />
                      <span>Tra cứu chuẩn ngành ngay</span>
                    </Link>
                  </div>
                </ScrollReveal>

                {/* Animated KPI Counters */}
                <ScrollReveal delay={330}>
                  <div className="mt-9 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 sm:max-w-lg dark:border-slate-800/80">
                    <div>
                      <div className="text-2xl font-extrabold text-[#0B3C5D] dark:text-white">
                        <AnimatedCounter target={9} suffix=" đơn vị" />
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        7 Trường &amp; 2 Khoa
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-extrabold text-[#0B3C5D] dark:text-white">
                        <AnimatedCounter target={85} suffix=" CTĐT" />
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Chuẩn tuyển sinh 2026
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-extrabold text-orange-600 dark:text-orange-400">
                        <AnimatedCounter target={4} suffix=" Kỹ năng" />
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Nghe · Đọc · Nói · Viết
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right 3D Interactive Tilt & Live Exam Preview */}
              <div className="lg:col-span-5">
                <ScrollReveal direction="left" delay={180}>
                  <HeroInteractivePreview />
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. THREE EXAM MODES ================= */}
        <section
          id="exam-modes"
          className="scroll-mt-20 border-b border-slate-200/70 bg-white py-16 sm:py-20 dark:border-slate-800/70 dark:bg-slate-950/60"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ScrollReveal className="mx-auto mb-12 max-w-2xl text-center">
              <span className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
                Hệ thống Đề thi chuẩn hóa
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                3 Dạng bài thi đáp ứng mọi giai đoạn ôn luyện
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Từ kiểm tra nhanh trình độ đầu vào trong 15 phút đến thi thử
                Full Test 200 câu sát thực tế 100%.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {EXAM_MODES.map((mode, idx) => (
                <ScrollReveal key={mode.title} delay={idx * 120} className="h-full">
                  <SpotlightCard
                    className={
                      mode.featured
                        ? 'group h-full rounded-3xl border-2 border-[#0B3C5D] bg-slate-50/80 p-6 shadow-xl shadow-[#0B3C5D]/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl sm:p-7 dark:border-orange-500 dark:bg-slate-900'
                        : 'group h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-xl sm:p-7 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-orange-800'
                    }
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${mode.badgeClass}`}
                        >
                          {mode.badge}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                        {mode.title}
                      </h3>

                      <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                          <Clock className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                          {mode.duration}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                          <Layers className="h-3.5 w-3.5 text-[#0B3C5D] dark:text-sky-400" />
                          {mode.questions}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {mode.description}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-slate-200/70 pt-4 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                        {mode.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={mode.ctaHref}
                      className={
                        mode.featured
                          ? 'btn-shimmer mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-[#092f49] active:scale-[0.98] dark:bg-orange-600 dark:hover:bg-orange-500'
                          : 'mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition-all duration-200 hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                      }
                    >
                      <span>{mode.ctaLabel}</span>
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 3. FEATURE BENTO GRID ================= */}
        <section id="features" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ScrollReveal className="mx-auto mb-12 max-w-2xl text-center">
              <span className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
                Công cụ học tập thông minh
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Mọi thứ bạn cần để cán đích chuẩn ngoại ngữ đúng hạn
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CORE_FEATURES.map(({ icon: Icon, title, desc, tag }, idx) => (
                <ScrollReveal key={title} delay={idx * 75} className="h-full">
                  <SpotlightCard className="group h-full rounded-2xl border border-slate-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-orange-700/70">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B3C5D]/10 text-[#0B3C5D] transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-[#0B3C5D] group-hover:text-white dark:bg-orange-500/15 dark:text-orange-400 dark:group-hover:bg-orange-600 dark:group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {tag}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900 transition-colors group-hover:text-[#0B3C5D] dark:text-white dark:group-hover:text-orange-400">
                        {title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                        {desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 4. 3-STEP ONBOARDING & CTA ================= */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ScrollReveal direction="scale">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B3C5D] via-[#0e486f] to-[#082b42] p-8 text-white shadow-xl sm:p-12">
                {/* Floating ambient orb inside CTA banner */}
                <div
                  aria-hidden="true"
                  className="animate-blob-breath pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl"
                />

                <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-orange-200">
                      <Zap className="h-3.5 w-3.5 animate-pulse" />
                      Bắt đầu chỉ trong 60 giây
                    </span>
                    <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                      Sẵn sàng xây dựng lộ trình đạt chuẩn TOEIC của riêng bạn?
                    </h2>
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:bg-white/15">
                        <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                          <GraduationCap className="h-4 w-4" />
                          BƯỚC 1
                        </div>
                        <div className="mt-1 text-sm font-bold">
                          Đăng ký tài khoản
                        </div>
                        <p className="mt-1 text-xs text-blue-100/85">
                          Dùng mail @st.phenikaa-uni.edu.vn hoặc Gmail cá nhân.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:bg-white/15">
                        <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                          <Target className="h-4 w-4" />
                          BƯỚC 2
                        </div>
                        <div className="mt-1 text-sm font-bold">
                          Áp chuẩn QĐ 1010
                        </div>
                        <p className="mt-1 text-xs text-blue-100/85">
                          Tự nhận diện K16 (2 kỹ năng) &amp; K17+ (đủ 4 kỹ năng).
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:bg-white/15">
                        <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                          <Trophy className="h-4 w-4" />
                          BƯỚC 3
                        </div>
                        <div className="mt-1 text-sm font-bold">
                          Luyện đề &amp; Bứt phá
                        </div>
                        <p className="mt-1 text-xs text-blue-100/85">
                          Làm thử Mini Test, khóa sạch lỗi sai &amp; đạt chuẩn đầu ra.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:col-span-5 lg:items-end">
                    <Link
                      href="/register"
                      className="btn-shimmer group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-400 active:scale-[0.98] sm:w-auto"
                    >
                      <span>Tạo tài khoản miễn phí ngay</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                    <Link
                      href="/profile"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 sm:w-auto"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Vào Hồ sơ học tập của tôi</span>
                    </Link>
                    <span className="inline-flex items-center gap-1.5 text-xs text-blue-100/80">
                      <PenLine className="h-3.5 w-3.5" />
                      Hoàn toàn miễn phí cho sinh viên ôn luyện.
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
