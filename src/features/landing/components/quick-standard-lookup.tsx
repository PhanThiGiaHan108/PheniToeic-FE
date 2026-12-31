"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  fetchPhenikaaCatalog,
  findApplicableStandard,
} from "@/features/auth/services/auth-api";
import {
  calculateScoreGapApi,
  type ScoreCalculatorResponse,
} from "@/features/phenikaa-zone/services/zone-api";
import type { PhenikaaCatalog } from "@/types/auth";
import { cn } from "@/lib/utils/cn";

export function QuickStandardLookup() {
  const [catalog, setCatalog] = React.useState<PhenikaaCatalog>({
    faculties: [],
    majors: [],
    standards: [],
  });
  const [loading, setLoading] = React.useState(true);
  const [selectedFacultyId, setSelectedFacultyId] = React.useState("");
  const [selectedMajorId, setSelectedMajorId] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCohortGroup, setSelectedCohortGroup] = React.useState<
    "k17_plus" | "k16_minus"
  >("k17_plus");
  const isFourSkillsCohort = selectedCohortGroup === "k17_plus";

  // Unified Score Calculator state (QT-03 / API-08)
  const [lrInputMode, setLrInputMode] = React.useState<"total" | "split">(
    "total",
  );
  const [currentLr, setCurrentLr] = React.useState<string>("");
  const [listeningScore, setListeningScore] = React.useState<string>("");
  const [readingScore, setReadingScore] = React.useState<string>("");
  const [currentS, setCurrentS] = React.useState<string>("");
  const [currentW, setCurrentW] = React.useState<string>("");

  const [checkingApi, setCheckingApi] = React.useState(false);
  const [apiResult, setApiResult] =
    React.useState<ScoreCalculatorResponse | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetchPhenikaaCatalog()
      .then((cat) => {
        if (!mounted) return;
        setCatalog(cat);
        const defaultFaculty =
          cat.faculties.find((f) => f.code === "PSC") ?? cat.faculties[0];
        if (defaultFaculty) {
          setSelectedFacultyId(defaultFaculty.id);
          const firstMajor = cat.majors.find(
            (m) => m.faculty_id === defaultFaculty.id,
          );
          if (firstMajor) setSelectedMajorId(firstMajor.id);
        }
      })
      .catch(() => {
        // Silent fallback on preview
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredMajors = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return catalog.majors.filter(
        (m) =>
          m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q),
      );
    }
    return catalog.majors.filter(
      (m) => !selectedFacultyId || m.faculty_id === selectedFacultyId,
    );
  }, [catalog.majors, selectedFacultyId, searchQuery]);

  React.useEffect(() => {
    if (
      filteredMajors.length > 0 &&
      !filteredMajors.some((m) => m.id === selectedMajorId)
    ) {
      setSelectedMajorId(filteredMajors[0].id);
    }
  }, [filteredMajors, selectedMajorId]);

  // Clear stale API result when user changes major or cohort
  React.useEffect(() => {
    setApiResult(null);
  }, [selectedMajorId, selectedCohortGroup]);

  const selectedMajor = React.useMemo(
    () => catalog.majors.find((m) => m.id === selectedMajorId) ?? null,
    [catalog.majors, selectedMajorId],
  );

  const selectedFaculty = React.useMemo(
    () =>
      catalog.faculties.find((f) => f.id === selectedMajor?.faculty_id) ?? null,
    [catalog.faculties, selectedMajor],
  );

  const standard = React.useMemo(
    () =>
      findApplicableStandard(
        catalog.standards,
        selectedMajorId,
        isFourSkillsCohort ? 17 : 16,
      ),
    [catalog.standards, selectedMajorId, isFourSkillsCohort],
  );

  const hasScoreInput =
    lrInputMode === "total"
      ? currentLr.trim() !== "" ||
        (isFourSkillsCohort &&
          (currentS.trim() !== "" || currentW.trim() !== ""))
      : listeningScore.trim() !== "" ||
        readingScore.trim() !== "" ||
        (isFourSkillsCohort &&
          (currentS.trim() !== "" || currentW.trim() !== ""));

  const computedLr =
    lrInputMode === "total"
      ? Number(currentLr) || 0
      : (Number(listeningScore) || 0) + (Number(readingScore) || 0);

  const liveGap = React.useMemo(() => {
    if (!standard || !hasScoreInput) return null;

    const minLr = standard.min_lr_total ?? 450;
    const minS = isFourSkillsCohort ? (standard.min_speaking ?? 100) : 0;
    const minW = isFourSkillsCohort ? (standard.min_writing ?? 90) : 0;

    const s = Number(currentS) || 0;
    const w = Number(currentW) || 0;

    const missingLr = Math.max(0, minLr - computedLr);
    const missingS = isFourSkillsCohort ? Math.max(0, minS - s) : 0;
    const missingW = isFourSkillsCohort ? Math.max(0, minW - w) : 0;

    const lrPassed = missingLr === 0;
    const sPassed = isFourSkillsCohort ? missingS === 0 : null;
    const wPassed = isFourSkillsCohort ? missingW === 0 : null;
    const passedAll = isFourSkillsCohort
      ? lrPassed && Boolean(sPassed) && Boolean(wPassed)
      : lrPassed;

    const suggestions: string[] = [];
    if (!lrPassed) {
      suggestions.push(
        `TOEIC Nghe & Đọc còn thiếu ${missingLr} điểm. Nên ưu tiên luyện Part 1–4 và Part 5–7 theo đề chuẩn.`,
      );
    }
    if (isFourSkillsCohort && !sPassed) {
      suggestions.push(
        `TOEIC Speaking còn thiếu ${missingS} điểm (yêu cầu ≥ ${minS}). Nên luyện đọc to đoạn văn và miêu tả tranh.`,
      );
    }
    if (isFourSkillsCohort && !wPassed) {
      suggestions.push(
        `TOEIC Writing còn thiếu ${missingW} điểm (yêu cầu ≥ ${minW}). Nên rèn viết câu theo tranh và email phản hồi.`,
      );
    }
    if (passedAll) {
      suggestions.push(
        "Chúc mừng! Điểm hiện tại của bạn đã đạt đủ toàn bộ ngưỡng chuẩn đầu ra của ngành.",
      );
    }

    return {
      missingLr,
      missingS,
      missingW,
      lrPassed,
      sPassed,
      wPassed,
      passedAll,
      suggestions,
    };
  }, [
    standard,
    hasScoreInput,
    isFourSkillsCohort,
    computedLr,
    currentS,
    currentW,
  ]);

  const handleCheckWithApi = async () => {
    if (!selectedMajorId || !hasScoreInput) return;
    setCheckingApi(true);
    try {
      const payload =
        lrInputMode === "total"
          ? {
              major_id: selectedMajorId,
              cohort: isFourSkillsCohort ? 17 : 16,
              lr_score: Number(currentLr) || 0,
              speaking_score: isFourSkillsCohort
                ? Number(currentS) || 0
                : undefined,
              writing_score: isFourSkillsCohort
                ? Number(currentW) || 0
                : undefined,
            }
          : {
              major_id: selectedMajorId,
              cohort: isFourSkillsCohort ? 17 : 16,
              listening_score: Number(listeningScore) || 0,
              reading_score: Number(readingScore) || 0,
              speaking_score: isFourSkillsCohort
                ? Number(currentS) || 0
                : undefined,
              writing_score: isFourSkillsCohort
                ? Number(currentW) || 0
                : undefined,
            };

      const res = await calculateScoreGapApi(payload);
      setApiResult(res);
    } catch {
      // Live client-side calculation already shows exact same QT-03 formula
      setApiResult(null);
    } finally {
      setCheckingApi(false);
    }
  };

  const activeSuggestions =
    apiResult?.suggestions ?? liveGap?.suggestions ?? [];
  const activePassed = apiResult ? apiResult.is_passed : liveGap?.passedAll;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      {/* Top bar */}
      <div className="border-b border-slate-200/80 bg-gradient-to-r from-[#0B3C5D] to-[#13547a] px-6 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Award className="h-5 w-5 text-orange-300" />
            </div>
            <div>
              <h2 className="text-base font-bold sm:text-lg">
                Tra cứu Chuẩn đầu ra &amp; Tính điểm TOEIC còn thiếu
              </h2>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-500" />
          <span>Đang tải danh mục 85 ngành/chương trình đào tạo...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          {/* Left column: selectors + score calculator inputs */}
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Khóa đào tạo của sinh viên
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCohortGroup("k17_plus")}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-bold transition",
                    isFourSkillsCohort
                      ? "border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300",
                  )}
                >
                  K17 trở lên (4 kỹ năng)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCohortGroup("k16_minus")}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-bold transition",
                    !isFourSkillsCohort
                      ? "border-[#0B3C5D] bg-[#0B3C5D] text-white dark:border-orange-500 dark:bg-orange-600"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300",
                  )}
                >
                  K16 trở về trước (2 kỹ năng)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Tìm nhanh theo tên hoặc mã xét tuyển
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="VD: ICT1, Công nghệ thông tin, Y khoa, FLE1..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <Building2 className="h-3.5 w-3.5" />
                <span>
                  Trường trực thuộc / Khoa ({catalog.faculties.length})
                </span>
              </label>
              <select
                value={selectedFacultyId}
                onChange={(e) => {
                  setSearchQuery("");
                  setSelectedFacultyId(e.target.value);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {catalog.faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  Ngành / Chương trình đào tạo ({filteredMajors.length})
                </span>
              </label>
              <select
                value={selectedMajorId}
                onChange={(e) => setSelectedMajorId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#0B3C5D] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {filteredMajors.map((m) => (
                  <option key={m.id} value={m.id}>
                    [{m.code}] {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Unified Score Calculator Inputs */}
            <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Calculator className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                  <span>Nhập điểm hiện tại của bạn</span>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[10px] font-bold dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setLrInputMode("total")}
                    className={cn(
                      "rounded-md px-2 py-0.5 transition",
                      lrInputMode === "total"
                        ? "bg-[#0B3C5D] text-white dark:bg-orange-600"
                        : "text-slate-500",
                    )}
                  >
                    Tổng L&amp;R
                  </button>
                  <button
                    type="button"
                    onClick={() => setLrInputMode("split")}
                    className={cn(
                      "rounded-md px-2 py-0.5 transition",
                      lrInputMode === "split"
                        ? "bg-[#0B3C5D] text-white dark:bg-orange-600"
                        : "text-slate-500",
                    )}
                  >
                    Tách L/R
                  </button>
                </div>
              </div>

              {lrInputMode === "total" ? (
                <div
                  className={cn(
                    "grid gap-2",
                    isFourSkillsCohort ? "grid-cols-3" : "grid-cols-1",
                  )}
                >
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">
                      L&amp;R (/990)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={990}
                      placeholder="VD: 410"
                      value={currentLr}
                      onChange={(e) => setCurrentLr(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  {isFourSkillsCohort && (
                    <>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          Speaking (/200)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          placeholder="VD: 90"
                          value={currentS}
                          onChange={(e) => setCurrentS(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          Writing (/200)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          placeholder="VD: 80"
                          value={currentW}
                          onChange={(e) => setCurrentW(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">
                      Listening (/495)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={495}
                      placeholder="VD: 220"
                      value={listeningScore}
                      onChange={(e) => setListeningScore(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">
                      Reading (/495)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={495}
                      placeholder="VD: 200"
                      value={readingScore}
                      onChange={(e) => setReadingScore(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  {isFourSkillsCohort && (
                    <>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          Speaking (/200)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          placeholder="VD: 90"
                          value={currentS}
                          onChange={(e) => setCurrentS(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-500">
                          Writing (/200)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          placeholder="VD: 80"
                          value={currentW}
                          onChange={(e) => setCurrentW(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={!hasScoreInput || checkingApi}
                onClick={handleCheckWithApi}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#092f49] disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                {checkingApi ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Calculator className="h-3.5 w-3.5" />
                )}
                <span>Phân tích &amp; Tính điểm còn thiếu</span>
              </button>
            </div>
          </div>

          {/* Right column: applied standard + live/API pass-fail & recommendations */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            {selectedMajor && standard ? (
              <div
                key={`${selectedMajor.id}-${selectedCohortGroup}`}
                className="animate-fade-up space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-[#0B3C5D] dark:bg-slate-800 dark:text-orange-300">
                        Mã ngành: {selectedMajor.code}
                      </span>
                      {selectedFaculty && (
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {selectedFaculty.name}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                      {selectedMajor.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                      {standard.equivalents_json?.knlnn_vn || "Chuẩn đầu ra"} ·
                      CEFR {standard.cefr_level}
                    </span>

                    {liveGap && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold",
                          activePassed
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                            : "bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300",
                        )}
                      >
                        {activePassed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            ĐẠT CHUẨN
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            CHƯA ĐẠT
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>

                {/* Threshold cards (with live pass/missing status when user inputs scores) */}
                {isFourSkillsCohort ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        label: "TOEIC Nghe & Đọc",
                        req: standard.min_lr_total ?? 450,
                        max: 990,
                        cur: liveGap ? computedLr : null,
                        missing: liveGap?.missingLr ?? 0,
                        passed: liveGap?.lrPassed ?? null,
                      },
                      {
                        label: "TOEIC Speaking (Nói)",
                        req: standard.min_speaking ?? 100,
                        max: 200,
                        cur: liveGap ? Number(currentS) || 0 : null,
                        missing: liveGap?.missingS ?? 0,
                        passed: liveGap?.sPassed ?? null,
                      },
                      {
                        label: "TOEIC Writing (Viết)",
                        req: standard.min_writing ?? 90,
                        max: 200,
                        cur: liveGap ? Number(currentW) || 0 : null,
                        missing: liveGap?.missingW ?? 0,
                        passed: liveGap?.wPassed ?? null,
                      },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className={cn(
                          "rounded-2xl border p-4 transition-colors",
                          s.passed === true
                            ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/25"
                            : s.passed === false
                              ? "border-orange-200 bg-orange-50/60 dark:border-orange-900/60 dark:bg-orange-950/25"
                              : "border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60",
                        )}
                      >
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {s.label}
                        </div>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                            {s.cur !== null ? s.cur : `≥ ${s.req}`}
                          </span>
                          <span className="text-xs text-slate-400">
                            {s.cur !== null ? `/ ≥ ${s.req}` : `/ ${s.max}`}
                          </span>
                        </div>
                        {s.passed !== null && (
                          <div
                            className={cn(
                              "mt-1.5 text-[11px] font-bold",
                              s.passed
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-orange-700 dark:text-orange-400",
                            )}
                          >
                            {s.passed
                              ? "✓ Đạt ngưỡng"
                              : `Thiếu ${s.missing} điểm`}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={cn(
                      "rounded-2xl border p-4 transition-colors",
                      liveGap?.lrPassed === true
                        ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/25"
                        : liveGap?.lrPassed === false
                          ? "border-orange-200 bg-orange-50/60 dark:border-orange-900/60 dark:bg-orange-950/25"
                          : "border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20",
                    )}
                  >
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Chuẩn K16 trở về trước · Chỉ yêu cầu 2 kỹ năng (Nghe &amp;
                      Đọc)
                    </div>
                    <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-[#0B3C5D] dark:text-orange-400">
                          {liveGap
                            ? `L&R ${computedLr} / ≥ ${standard.min_lr_total}`
                            : `TOEIC L&R ≥ ${standard.min_lr_total}`}
                        </span>
                        <span className="text-xs text-slate-500">/ 990</span>
                      </div>
                      <span
                        className={cn(
                          "text-xs font-bold",
                          liveGap?.lrPassed === false
                            ? "text-orange-700 dark:text-orange-400"
                            : "text-emerald-700 dark:text-emerald-400",
                        )}
                      >
                        {liveGap
                          ? liveGap.lrPassed
                            ? "✓ Đạt ngưỡng"
                            : `Thiếu ${liveGap.missingLr} điểm`
                          : "Không bắt buộc Speaking & Writing"}
                      </span>
                    </div>
                  </div>
                )}

                {/* Suggestions when user enters scores */}
                {activeSuggestions.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                      <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                      <span>Nhận xét &amp; Gợi ý ôn tập</span>
                    </div>
                    <ul className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeSuggestions.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Anchor link to full Appendix 2 table below */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/50">
                  <span className="text-slate-600 dark:text-slate-400">
                    Cần đối chiếu VSTEP, IELTS, APTIS, TOEFL iBT, Cambridge,
                    Linguaskill?
                  </span>
                  <a
                    href="#equivalence-table"
                    className="font-bold whitespace-nowrap text-[#0B3C5D] hover:underline dark:text-orange-400"
                  >
                    Xem bảng quy đổi ↓
                  </a>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Không tìm thấy ngành phù hợp với từ khóa.
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Đăng nhập bằng mail trường để lưu mục tiêu ngành tự động vào hồ
                sơ.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3C5D] hover:underline dark:text-orange-400"
              >
                <span>Lưu chuẩn ngành này vào lộ trình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
