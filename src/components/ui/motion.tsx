'use client';

import * as React from 'react';
import {
  Clock,
  Columns2,
  Flame,
  Keyboard,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: RevealDirection;
  once?: boolean;
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  direction = 'up',
  once = true,
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const hiddenTransform =
    direction === 'up'
      ? 'translate-y-7'
      : direction === 'down'
        ? '-translate-y-7'
        : direction === 'left'
          ? 'translate-x-7'
          : direction === 'right'
            ? '-translate-x-7'
            : 'scale-95';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible
          ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
          : cn('opacity-0', hiddenTransform),
        className,
      )}
    >
      {children}
    </div>
  );
}

interface AnimatedCounterProps {
  target: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export function AnimatedCounter({
  target,
  duration = 1200,
  suffix = '',
  prefix = '',
  className,
}: AnimatedCounterProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = React.useState(0);
  const [started, setStarted] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!started) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 4);
      setValue(Math.round(eased * target));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [started, target, duration]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = React.useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(340px circle at ${coords.x}px ${coords.y}px, rgba(249, 115, 22, 0.11), transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

interface InteractiveTiltCardProps {
  children: React.ReactNode;
  className?: string;
}

export function InteractiveTiltCard({
  children,
  className,
}: InteractiveTiltCardProps) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = React.useState(
    'perspective(1100px) rotateX(0deg) rotateY(0deg)',
  );
  const [glow, setGlow] = React.useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateX = ((0.5 - py) * 7).toFixed(2);
    const rotateY = ((px - 0.5) * 7).toFixed(2);
    setTransform(
      `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`,
    );
    setGlow({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1100px) rotateX(0deg) rotateY(0deg)');
    setGlow((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform }}
      className={cn(
        'relative transition-transform duration-300 ease-out will-change-transform',
        className,
      )}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, rgba(249, 115, 22, 0.14), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
      />
      {children}
    </div>
  );
}

export function LiveCountdownBadge({
  initialSeconds = 3522,
}: {
  initialSeconds?: number;
}) {
  const [seconds, setSeconds] = React.useState(initialSeconds);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev > 600 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(timer);
  }, [initialSeconds]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <span className="tabular-nums">
      {mins}:{secs}
    </span>
  );
}

/**
 * Interactive Hero Preview Card with clickable A/B/C/D options,
 * animated skill progress bars, live countdown, and floating achievement badge.
 */
export function HeroInteractivePreview() {
  const [selectedOpt, setSelectedOpt] = React.useState<'A' | 'B' | 'C' | 'D'>('B');

  return (
    <div className="relative">
      {/* Floating Achievement Pill */}
      <div className="animate-float-slow absolute -top-4 -right-2 z-20 hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-lg sm:inline-flex dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300">
        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
        <span>+45đ L&amp;R sau 2 tuần</span>
      </div>

      <InteractiveTiltCard className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xl shadow-slate-300/45 sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
        {/* Top bar with live pulsing dot */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Tự động theo dõi K17+
          </span>
        </div>

        {/* Student Readiness Snapshot */}
        <div className="mt-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B3C5D] to-[#176091] text-xs font-bold text-white shadow-xs dark:from-orange-500 dark:to-orange-600">
                K17
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  SV Công nghệ thông tin (ICT1)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Chuẩn đầu ra: Bậc 3/6 (CEFR B1)
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
              <Flame className="h-3 w-3 animate-pulse text-orange-500" /> 12 ngày
            </span>
          </div>

          {/* 3 Animated Skill Progress Bars */}
          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  TOEIC Listening &amp; Reading
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  <AnimatedCounter target={515} /> / 450 (Đạt)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="animate-progress-1 h-full w-[82%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  TOEIC Speaking (Nói)
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  <AnimatedCounter target={110} /> / 100 (Đạt)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="animate-progress-2 h-full w-[72%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  TOEIC Writing (Viết)
                </span>
                <span className="font-bold text-orange-600 dark:text-orange-400">
                  <AnimatedCounter target={80} /> / 90 (Thiếu 10đ)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="animate-progress-3 h-full w-[58%] rounded-full bg-gradient-to-r from-orange-500 to-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Mini Split-Pane Room Teaser */}
        <div className="mt-4 rounded-2xl border border-slate-200/80 p-3.5 transition-colors hover:border-orange-300/70 dark:border-slate-800 dark:hover:border-orange-800/60">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
              <Columns2 className="h-3.5 w-3.5 text-[#0B3C5D] dark:text-orange-400" />
              Phòng thi Split-Pane 2 cột
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
              <Clock className="h-3 w-3" />
              <LiveCountdownBadge initialSeconds={3522} />
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-12 gap-2">
            <div className="col-span-6 rounded-xl bg-slate-100 p-2.5 text-[11px] text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
              <div className="font-bold text-slate-800 dark:text-white">
                Part 7 · Passage
              </div>
              <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed">
                <mark className="rounded bg-amber-200/90 px-1 text-slate-900">
                  All seminar attendees
                </mark>{' '}
                must register by Friday to receive materials...
              </p>
            </div>

            <div className="col-span-6 flex flex-col justify-between rounded-xl bg-slate-100 p-2.5 text-[11px] dark:bg-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 dark:text-white">
                  Câu 147 / 200
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Chọn: {selectedOpt}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedOpt(opt)}
                    className={cn(
                      'rounded-md py-1 text-center text-[10px] font-bold transition-all duration-150 active:scale-90',
                      selectedOpt === opt
                        ? 'scale-105 bg-[#0B3C5D] text-white shadow-xs dark:bg-orange-600'
                        : 'bg-white text-slate-600 hover:bg-slate-200/70 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700',
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Keyboard className="h-3 w-3" /> Bấm thử đáp án A–D
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3 w-3" /> Đã lưu nháp tự động
            </span>
          </div>
        </div>
      </InteractiveTiltCard>
    </div>
  );
}
