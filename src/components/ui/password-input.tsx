'use client';

import * as React from 'react';
import { Check, Eye, EyeOff, Lock, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type PasswordStrengthLevel = 'weak' | 'medium' | 'strong';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: 'Yếu' | 'Trung bình' | 'Mạnh';
  bars: 1 | 2 | 3;
  checks: {
    length8: boolean;
    mixedCase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    length8: password.length >= 8,
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (password.length < 6 || passedCount <= 1) {
    return {
      level: 'weak',
      label: 'Yếu',
      bars: 1,
      checks,
    };
  }

  if (checks.length8 && passedCount >= 3) {
    return {
      level: 'strong',
      label: 'Mạnh',
      bars: 3,
      checks,
    };
  }

  return {
    level: 'medium',
    label: 'Trung bình',
    bars: 2,
    checks,
  };
}

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: string;
  showStrength?: boolean;
  matchValue?: string;
  showLockIcon?: boolean;
}

export function PasswordInput({
  value,
  showStrength = false,
  matchValue,
  showLockIcon = true,
  className,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);

  const strength = React.useMemo(
    () => (showStrength && value.length > 0 ? evaluatePasswordStrength(value) : null),
    [showStrength, value],
  );

  const hasMatchCheck = matchValue !== undefined && value.length > 0;
  const isMatched = hasMatchCheck && value === matchValue;

  const activeBarColor =
    strength?.level === 'strong'
      ? 'bg-emerald-500'
      : strength?.level === 'medium'
        ? 'bg-amber-500'
        : 'bg-red-500';

  const strengthTextColor =
    strength?.level === 'strong'
      ? 'text-emerald-600 dark:text-emerald-400'
      : strength?.level === 'medium'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-red-600 dark:text-red-400';

  return (
    <div className="w-full">
      <div className="relative">
        {showLockIcon && (
          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}

        <input
          {...props}
          type={visible ? 'text' : 'password'}
          value={value}
          className={cn(
            'w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:ring-2 focus:ring-[#0B3C5D]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500',
            showLockIcon ? 'pl-10' : 'pl-3.5',
            className,
          )}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {/* Password Strength Meter (Yếu / Trung bình / Mạnh) */}
      {strength && (
        <div className="mt-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={cn(
                    'h-1.5 rounded-full transition-colors duration-200',
                    step <= strength.bars
                      ? activeBarColor
                      : 'bg-slate-200 dark:bg-slate-800',
                  )}
                />
              ))}
            </div>
            <span className={cn('text-xs font-semibold', strengthTextColor)}>
              {strength.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            {[
              { ok: strength.checks.length8, text: 'Từ 8 ký tự trở lên' },
              { ok: strength.checks.mixedCase, text: 'Chữ hoa & chữ thường' },
              { ok: strength.checks.hasNumber, text: 'Có ít nhất 1 chữ số' },
              { ok: strength.checks.hasSymbol, text: 'Có ký tự đặc biệt' },
            ].map((item) => (
              <div
                key={item.text}
                className={cn(
                  'flex items-center gap-1 transition-colors',
                  item.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500',
                )}
              >
                {item.ok ? (
                  <Check className="h-3 w-3 shrink-0" />
                ) : (
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                )}
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirm Password Match Indicator */}
      {hasMatchCheck && (
        <div
          className={cn(
            'mt-1.5 flex items-center gap-1 text-xs font-medium',
            isMatched
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-red-600 dark:text-red-400',
          )}
        >
          {isMatched ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Mật khẩu xác nhận khớp</span>
            </>
          ) : (
            <>
              <X className="h-3.5 w-3.5 shrink-0" />
              <span>Mật khẩu xác nhận chưa khớp</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
