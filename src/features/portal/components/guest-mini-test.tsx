"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Headphones,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  fetchGuestExamSession,
  submitGuestExam,
  type GuestExamSession,
  type GuestSubmitResult,
} from "../services/portal-api";
import { cn } from "@/lib/utils/cn";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function GuestMiniTest({ slug }: { slug: string }) {
  const [session, setSession] = React.useState<GuestExamSession | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = React.useState<Record<string, boolean>>({});
  const [currentQuestionId, setCurrentQuestionId] = React.useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<GuestSubmitResult | null>(null);

  const loadSession = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    setFlaggedIds({});
    setElapsedSec(0);
    try {
      const data = await fetchGuestExamSession(slug);
      setSession(data);
      setCurrentQuestionId(data.questions[0]?.id ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải đề thi thử. Vui lòng kiểm tra Backend API đang chạy.",
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  React.useEffect(() => {
    void loadSession();
  }, [loadSession]);

  React.useEffect(() => {
    if (!session || result) return;
    const totalSec = session.exam.duration_minutes * 60;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= totalSec) {
          return totalSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session, result]);

  const handleSelect = (questionId: string, optionKey: string) => {
    if (result) return;
    setCurrentQuestionId(questionId);
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  };

  const toggleFlag = (questionId: string) => {
    setCurrentQuestionId(questionId);
    setFlaggedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const scrollToQuestion = (q: { id: string; question_number: number }) => {
    setCurrentQuestionId(q.id);
    const el = document.getElementById(`question-${q.question_number}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleSubmit = async () => {
    if (!session || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitGuestExam(slug, {
        answers,
        time_spent_sec: elapsedSec,
      });
      setResult(res);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chấm bài thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#0B3C5D] dark:border-slate-700 dark:border-t-orange-500" />
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
          Đang tải đề Mini Test (Chế độ Khách)...
        </p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50/70 p-8 text-center dark:border-red-900/60 dark:bg-red-950/30">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600 dark:text-red-400" />
        <h2 className="mt-3 text-base font-bold text-red-800 dark:text-red-300">
          Không thể khởi tạo phiên thi thử
        </h2>
        <p className="mt-1 text-sm text-red-700 dark:text-red-300/90">
          {error || "Vui lòng thử lại sau."}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void loadSession()}
            className="rounded-xl bg-[#0B3C5D] px-4 py-2 text-xs font-bold text-white hover:bg-[#092f49] dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Về Trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const remainingSec = Math.max(
    0,
    session.exam.duration_minutes * 60 - elapsedSec,
  );
  const answeredCount = Object.keys(answers).length;
  const groupById = new Map(session.groups.map((g) => [g.id, g]));

  return (
    <div className="space-y-6">
      {/* Top Sticky Exam Bar */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Chế độ Khách · Đáp án đã khóa phía server
            </span>
          </div>
          <h1 className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
            {session.exam.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!result && (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>{formatTime(remainingSec)}</span>
              </div>
              <div className="hidden rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-[#0B3C5D] sm:block dark:bg-blue-950/60 dark:text-blue-300">
                Đã chọn {answeredCount}/{session.questions.length}
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "Đang chấm..." : "Nộp bài"}</span>
              </button>
            </>
          )}

          {result && (
            <button
              type="button"
              onClick={() => void loadSession()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm lại
            </button>
          )}
        </div>
      </div>

      {/* Result Banner */}
      {result && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/70 dark:text-orange-300">
                <Sparkles className="h-3.5 w-3.5" />
                Kết quả ước lượng (Tham khảo)
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                Bạn làm đúng {result.summary.correct_count}/
                {result.summary.total_questions} câu
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Thời gian làm bài: {formatTime(result.summary.time_spent_sec)} ·
                Chế độ khách không lưu lịch sử vào tài khoản.
              </p>
            </div>

            <div className="rounded-2xl bg-[#0B3C5D] px-6 py-4 text-center text-white dark:bg-orange-600">
              <div className="text-[11px] font-semibold uppercase opacity-85">
                Ước lượng L&amp;R
              </div>
              <div className="text-3xl font-extrabold">
                {result.summary.estimated_total_score}
              </div>
              <div className="text-[11px] opacity-85">
                L: {result.summary.estimated_listening_score} · R:{" "}
                {result.summary.estimated_reading_score}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {result.part_breakdown.map((p) => (
              <div
                key={p.part}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Part {p.part}
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  {p.correct}/{p.total}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <Link
              href="/register"
              className="rounded-xl bg-[#0B3C5D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#092f49] dark:bg-orange-600 dark:hover:bg-orange-500"
            >
              Đăng ký miễn phí để lưu tiến độ &amp; làm Full Test
            </Link>
            <Link
              href="/phenikaa-zone/standards"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Đối chiếu chuẩn QĐ 1010
            </Link>
          </div>
        </div>
      )}

      {/* Main 2-column exam layout: Questions + Sticky Right Question Navigator */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_272px]">
      {/* Questions List (Grouped by contiguous group_id for clean TOEIC UX) */}
      <div className="space-y-5">
        {(() => {
          type QuestionBlock = {
            key: string;
            group: (typeof session.groups)[number] | null;
            questions: (typeof session.questions)[number][];
          };

          const blocks: QuestionBlock[] = [];
          for (const q of session.questions) {
            const last = blocks[blocks.length - 1];
            if (q.group_id && last && last.group?.id === q.group_id) {
              last.questions.push(q);
            } else {
              const group = q.group_id
                ? (groupById.get(q.group_id) ?? null)
                : null;
              blocks.push({
                key: q.group_id ? `group-${q.group_id}-${q.id}` : `q-${q.id}`,
                group,
                questions: [q],
              });
            }
          }

          const renderFlagButton = (qId: string) => {
            if (result) return null;
            const isFlagged = Boolean(flaggedIds[qId]);
            return (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlag(qId);
                }}
                aria-label={isFlagged ? "Bỏ đánh dấu xem lại" : "Đánh dấu xem lại"}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition",
                  isFlagged
                    ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-300"
                    : "border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-amber-300",
                )}
              >
                <Flag className={cn("h-3 w-3", isFlagged && "fill-current")} />
                <span>{isFlagged ? "Đã đánh dấu" : "Xem lại"}</span>
              </button>
            );
          };

          const renderOptionsGrid = (
            q: (typeof session.questions)[number],
            singleColumn = false,
          ) => {
            const review = result?.reviews.find((r) => r.id === q.id);
            const selected = answers[q.id];
            const hideOptionText = !review && (q.part === 1 || q.part === 2);

            return (
              <div
                className={cn(
                  hideOptionText
                    ? "flex flex-wrap items-center gap-3"
                    : cn(
                        "grid grid-cols-1 gap-2",
                        !singleColumn && "sm:grid-cols-2",
                      ),
                )}
              >
                {Object.entries(q.options_json).map(([key, label]) => {
                  const isSelected = selected === key;
                  const isCorrectOpt = review?.correct_option === key;
                  const isWrongSelected = review && isSelected && !isCorrectOpt;

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={Boolean(result)}
                      onClick={() => handleSelect(q.id, key)}
                      className={cn(
                        "flex rounded-xl border text-left text-xs transition sm:text-sm",
                        hideOptionText
                          ? "min-w-[84px] items-center justify-center gap-2 px-5 py-3 font-bold"
                          : "items-start gap-2.5 px-3.5 py-2.5",
                        review
                          ? isCorrectOpt
                            ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200"
                            : isWrongSelected
                              ? "border-red-400 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/40 dark:text-red-200"
                              : "border-slate-200 bg-slate-50/50 text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400"
                          : isSelected
                            ? "border-[#0B3C5D] bg-[#0B3C5D]/5 font-semibold text-[#0B3C5D] ring-1 ring-[#0B3C5D] dark:border-orange-500 dark:bg-orange-950/30 dark:text-orange-200 dark:ring-orange-500"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-slate-700",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold",
                          review && isCorrectOpt
                            ? "bg-emerald-600 text-white"
                            : isWrongSelected
                              ? "bg-red-600 text-white"
                              : isSelected
                                ? "bg-[#0B3C5D] text-white dark:bg-orange-600"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                        )}
                      >
                        {key}
                      </span>
                      {!hideOptionText && (
                        <span className="leading-snug">{label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          };

          const renderReviewBadge = (qId: string) => {
            const review = result?.reviews.find((r) => r.id === qId);
            if (!review) return null;
            return (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                  review.is_correct
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                    : "bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300",
                )}
              >
                {review.is_correct ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Chính xác
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" /> Sai (Đáp án{" "}
                    {review.correct_option})
                  </>
                )}
              </span>
            );
          };

          const renderExplanation = (qId: string) => {
            const review = result?.reviews.find((r) => r.id === qId);
            if (!review?.explanation_vi) return null;
            return (
              <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <span className="font-bold">Giải thích: </span>
                {review.explanation_vi}
                {review.evidence_quote && (
                  <div className="mt-1 italic opacity-85">
                    Dẫn chứng: &ldquo;{review.evidence_quote}&rdquo;
                  </div>
                )}
              </div>
            );
          };

          return blocks.map(({ key, group, questions: blockQuestions }) => {
            const firstQ = blockQuestions[0];
            const lastQ = blockQuestions[blockQuestions.length - 1];
            const rangeLabel =
              blockQuestions.length > 1
                ? `Câu ${firstQ.question_number}–${lastQ.question_number}`
                : `Câu ${firstQ.question_number}`;
            const hasImages = Boolean(
              group?.image_urls && group.image_urls.length > 0,
            );
            const hasAudio = Boolean(group?.audio_url);
            const hasPassage = Boolean(group?.passage_en);

            // Case 1: Part 1 style (single question with photo + audio side-by-side)
            if (group && blockQuestions.length === 1 && hasImages) {
              const q = firstQ;
              return (
                <div
                  key={key}
                  id={`question-${q.question_number}`}
                  onClick={() => setCurrentQuestionId(q.id)}
                  className={cn(
                    "scroll-mt-36 rounded-2xl border bg-white p-5 shadow-2xs transition dark:bg-slate-900",
                    currentQuestionId === q.id && !result
                      ? "border-sky-400 ring-1 ring-sky-200 dark:border-sky-600 dark:ring-sky-900/50"
                      : "border-slate-200/90 dark:border-slate-800",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Câu {q.question_number} · Part {q.part}
                    </span>
                    <div className="flex items-center gap-2">
                      {renderFlagButton(q.id)}
                      {renderReviewBadge(q.id)}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
                    <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                      <img
                        src={group.image_urls[0]}
                        alt={`Hình minh họa Câu ${q.question_number} (Part ${q.part})`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-3">
                      {hasAudio && (
                        <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-2.5 dark:border-blue-900/60 dark:bg-blue-950/30">
                          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-bold text-[#0B3C5D] dark:text-blue-300">
                            <span className="inline-flex items-center gap-1.5">
                              <Headphones className="h-3.5 w-3.5" />
                              Audio Câu {q.question_number}
                            </span>
                            <span className="inline-flex items-center gap-1 font-normal text-slate-500 dark:text-slate-400">
                              <Lock className="h-3 w-3" />
                              Ẩn transcript
                            </span>
                          </div>
                          <audio
                            controls
                            preload="metadata"
                            src={group.audio_url!}
                            className="h-9 w-full"
                          >
                            Trình duyệt của bạn không hỗ trợ phát audio.
                          </audio>
                        </div>
                      )}

                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {q.stem}
                      </p>

                      {renderOptionsGrid(q, true)}
                    </div>
                  </div>

                  {renderExplanation(q.id)}
                </div>
              );
            }

            // Case 2: Multi-question Audio group (Part 3 & Part 4 — 1 shared audio + consecutive questions inside 1 unified card)
            if (group && blockQuestions.length > 1 && hasAudio) {
              return (
                <div
                  key={key}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="border-b border-blue-200/80 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0B3C5D] dark:text-blue-300">
                        <Headphones className="h-4 w-4" />
                        <span>
                          Part {group.part} · {rangeLabel}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Lock className="h-3 w-3" />
                        Ẩn transcript khi thi
                      </span>
                    </div>
                    <audio
                      controls
                      preload="metadata"
                      src={group.audio_url!}
                      className="h-9 w-full"
                    >
                      Trình duyệt của bạn không hỗ trợ phát audio.
                    </audio>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {blockQuestions.map((q) => (
                      <div
                        key={q.id}
                        id={`question-${q.question_number}`}
                        onClick={() => setCurrentQuestionId(q.id)}
                        className={cn(
                          "scroll-mt-36 p-4 transition sm:p-5",
                          currentQuestionId === q.id && !result && "bg-sky-50/40 dark:bg-sky-950/20",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            Câu {q.question_number}
                          </span>
                          <div className="flex items-center gap-2">
                            {renderFlagButton(q.id)}
                            {renderReviewBadge(q.id)}
                          </div>
                        </div>
                        <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {q.stem}
                        </p>
                        <div className="mt-2.5">{renderOptionsGrid(q)}</div>
                        {renderExplanation(q.id)}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            // Case 3: Multi-question Reading passage group (Part 6 & Part 7 — split-pane 2 columns)
            if (group && blockQuestions.length > 1 && hasPassage) {
              return (
                <div
                  key={key}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="border-b border-slate-200/80 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0B3C5D] dark:text-blue-300">
                      <FileText className="h-4 w-4" />
                      <span>
                        Part {group.part} · {rangeLabel} (Đọc đoạn văn bên trái,
                        trả lời bên phải)
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-800">
                    <div className="bg-slate-50/50 p-5 lg:sticky lg:top-32 lg:self-start dark:bg-slate-950/30">
                      <pre className="font-sans text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                        {group.passage_en}
                      </pre>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {blockQuestions.map((q) => (
                        <div
                          key={q.id}
                          id={`question-${q.question_number}`}
                          onClick={() => setCurrentQuestionId(q.id)}
                          className={cn(
                            "scroll-mt-36 p-4 transition sm:p-5",
                            currentQuestionId === q.id && !result && "bg-sky-50/40 dark:bg-sky-950/20",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              Câu {q.question_number}
                            </span>
                            <div className="flex items-center gap-2">
                              {renderFlagButton(q.id)}
                              {renderReviewBadge(q.id)}
                            </div>
                          </div>
                          <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                            {q.stem}
                          </p>
                          <div className="mt-2.5">
                            {renderOptionsGrid(q, true)}
                          </div>
                          {renderExplanation(q.id)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            // Case 4: Single question (Part 2 with audio inside card, or Part 5 standalone)
            const q = firstQ;
            return (
              <div
                key={key}
                id={`question-${q.question_number}`}
                onClick={() => setCurrentQuestionId(q.id)}
                className={cn(
                  "scroll-mt-36 rounded-2xl border bg-white p-5 shadow-2xs transition dark:bg-slate-900",
                  currentQuestionId === q.id && !result
                    ? "border-sky-400 ring-1 ring-sky-200 dark:border-sky-600 dark:ring-sky-900/50"
                    : "border-slate-200/90 dark:border-slate-800",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Câu {q.question_number} · Part {q.part}
                  </span>
                  <div className="flex items-center gap-2">
                    {renderFlagButton(q.id)}
                    {renderReviewBadge(q.id)}
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  {hasAudio && group && (
                    <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-2.5 dark:border-blue-900/60 dark:bg-blue-950/30">
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-bold text-[#0B3C5D] dark:text-blue-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Headphones className="h-3.5 w-3.5" />
                          Audio Câu {q.question_number}
                        </span>
                        <span className="inline-flex items-center gap-1 font-normal text-slate-500 dark:text-slate-400">
                          <Lock className="h-3 w-3" />
                          Ẩn transcript
                        </span>
                      </div>
                      <audio
                        controls
                        preload="metadata"
                        src={group.audio_url!}
                        className="h-9 w-full"
                      >
                        Trình duyệt của bạn không hỗ trợ phát audio.
                      </audio>
                    </div>
                  )}

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {q.stem}
                  </p>

                  {renderOptionsGrid(q)}
                </div>

                {renderExplanation(q.id)}
              </div>
            );
          });
        })()}
      </div>

      {/* Sticky Right Question Navigator (Grouped by Part) */}
      <aside className="order-first lg:sticky lg:top-36 lg:order-last lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          {/* Legend */}
          <div className="space-y-1.5 border-b border-slate-100 pb-3.5 text-xs font-medium dark:border-slate-800">
            {result ? (
              <>
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Trả lời đúng</span>
                </div>
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span>Trả lời sai / Bỏ trống</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Câu hỏi đã hoàn thành</span>
                </div>
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Câu hỏi cần xem lại</span>
                </div>
                <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  <span>Câu hỏi hiện tại</span>
                </div>
              </>
            )}
          </div>

          {/* Part Sections */}
          <div className="mt-4 space-y-4">
            {Array.from(
              session.questions.reduce((map, q) => {
                const list = map.get(q.part) ?? [];
                list.push(q);
                map.set(q.part, list);
                return map;
              }, new Map<number, typeof session.questions>()),
            )
              .sort(([a], [b]) => a - b)
              .map(([part, partQuestions]) => (
                <div key={part}>
                  <h3 className="mb-2 text-xs font-extrabold text-slate-900 dark:text-white">
                    Part {part}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {partQuestions.map((q) => {
                      const isAnswered = Boolean(answers[q.id]);
                      const isFlagged = Boolean(flaggedIds[q.id]);
                      const isCurrent = currentQuestionId === q.id && !result;
                      const review = result?.reviews.find((r) => r.id === q.id);

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => scrollToQuestion(q)}
                          className={cn(
                            "flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition",
                            review
                              ? review.is_correct
                                ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/50 dark:text-red-300"
                              : isCurrent
                                ? "border-sky-400 bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900"
                                : isFlagged
                                  ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-300"
                                  : isAnswered
                                    ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600",
                          )}
                        >
                          {q.question_number}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </aside>
      </div>

      {!result && (
        <div className="flex justify-center pt-2 pb-6">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3C5D] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            <Send className="h-4 w-4" />
            <span>
              {submitting
                ? "Đang chấm bài..."
                : `Nộp bài (${answeredCount}/${session.questions.length} câu)`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
