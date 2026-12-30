'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface ThemeToggleProps {
  className?: string;
  variant?: 'icon' | 'segmented';
  onThemeSelect?: (theme: 'light' | 'dark' | 'system') => void;
}

export function ThemeToggle({
  className,
  variant = 'icon',
  onThemeSelect,
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (variant === 'icon') {
    const isDark = mounted && resolvedTheme === 'dark';
    const handleToggle = () => {
      const next = isDark ? 'light' : 'dark';
      setTheme(next);
      onThemeSelect?.(next);
    };

    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
        title={isDark ? 'Đang dùng chế độ Tối — bấm để chuyển Sáng' : 'Đang dùng chế độ Sáng — bấm để chuyển Tối'}
        className={cn(
          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-90 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white',
          className,
        )}
      >
        {mounted ? (
          isDark ? (
            <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600 transition-transform duration-300 hover:-rotate-12" />
          )
        ) : (
          <span className="h-4 w-4" />
        )}
      </button>
    );
  }

  const options: Array<{
    value: 'light' | 'dark' | 'system';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { value: 'light', label: 'Sáng', icon: Sun },
    { value: 'dark', label: 'Tối', icon: Moon },
    { value: 'system', label: 'Hệ thống', icon: Monitor },
  ];

  const handleSelect = (val: 'light' | 'dark' | 'system') => {
    setTheme(val);
    onThemeSelect?.(val);
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80',
        className,
      )}
      role="group"
      aria-label="Chuyển đổi giao diện Sáng / Tối"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => handleSelect(value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
              active
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
