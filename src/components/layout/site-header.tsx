'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  GraduationCap,
  LogOut,
  Menu,
  SlidersHorizontal,
  User as UserIcon,
  X,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils/cn';

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/phenikaa-zone/standards', label: 'Chuẩn QĐ 1010' },
  { href: '/#exam-modes', label: 'Đề thi thử' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [userName, setUserName] = React.useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      setUserEmail(u?.email ?? null);
      setUserName(
        (u?.user_metadata?.full_name as string | undefined) ||
          (u?.user_metadata?.name as string | undefined) ||
          null,
      );
      setLoadingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUserEmail(u?.email ?? null);
      setUserName(
        (u?.user_metadata?.full_name as string | undefined) ||
          (u?.user_metadata?.name as string | undefined) ||
          null,
      );
      setLoadingAuth(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function handleScroll() {
      setScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUserMenuOpen(false);
    setMobileOpen(false);
    router.push('/login');
    router.refresh();
  };

  const displayLabel = userName || (userEmail ? userEmail.split('@')[0] : '');
  const avatarInitial = (displayLabel || 'U').trim().charAt(0).toUpperCase();

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b backdrop-blur-md transition-all duration-300',
        scrolled
          ? 'border-slate-200/90 bg-white/95 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-[#080e1a]/95 dark:shadow-black/30'
          : 'border-slate-200/60 bg-white/80 dark:border-slate-800/60 dark:bg-[#080e1a]/80',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* 1. LEFT: Brand Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 whitespace-nowrap"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B3C5D] to-[#155a8a] text-white shadow-xs transition group-hover:scale-[1.03] dark:from-orange-500 dark:to-orange-600">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Pheni<span className="text-orange-600 dark:text-orange-400">Toeic</span>
            </span>
            <span className="hidden rounded-md border border-slate-200 bg-slate-100/80 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-slate-600 sm:inline-block dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              PKA
            </span>
          </Link>
        </div>

        {/* 2. CENTER: Clean Centered Navigation Pill */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/70 p-1 lg:flex dark:border-slate-800/90 dark:bg-slate-900/70"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all',
                  active
                    ? 'bg-white font-semibold text-[#0B3C5D] shadow-2xs dark:bg-slate-800 dark:text-orange-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 3. RIGHT: Compact Theme Icon + Auth / User Dropdown */}
        <div className="flex items-center justify-end gap-2.5">
          <ThemeToggle variant="icon" />

          {!loadingAuth && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="mx-0.5 h-5 w-px bg-slate-200 dark:bg-slate-800" />

              {userEmail ? (
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200/90 bg-white pr-2.5 pl-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0B3C5D] text-[11px] font-bold text-white dark:bg-orange-600">
                      {avatarInitial}
                    </span>
                    <span className="max-w-[120px] truncate">{displayLabel}</span>
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 text-slate-400 transition-transform',
                        userMenuOpen && 'rotate-180',
                      )}
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="animate-scale-in absolute right-0 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                      <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {userName || 'Tài khoản học viên'}
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {userEmail}
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                          <span>Hồ sơ học tập</span>
                        </Link>
                        <Link
                          href="/onboarding"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                          <span>Thiết lập mục tiêu</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-xl bg-[#0B3C5D] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-[#092f49] dark:bg-orange-600 dark:hover:bg-orange-500"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Mở menu điều hướng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 lg:hidden dark:border-slate-800 dark:text-slate-300"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-scale-in border-t border-slate-200/80 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-[#080e1a]">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {item.label}
              </Link>
            ))}
            {userEmail && (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  Hồ sơ học tập
                </Link>
                <Link
                  href="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  Thiết lập mục tiêu
                </Link>
              </>
            )}
          </nav>

          {!loadingAuth && (
            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 sm:hidden dark:border-slate-800">
              {userEmail ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full rounded-xl border border-red-200 py-2 text-xs font-semibold text-red-600 dark:border-red-900 dark:text-red-400"
                >
                  Đăng xuất ({userEmail})
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl border border-slate-300 py-2 text-center text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-[#0B3C5D] py-2 text-center text-sm font-semibold text-white dark:bg-orange-600"
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
