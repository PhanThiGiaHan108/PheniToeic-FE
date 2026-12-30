'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { PasswordInput } from '@/components/ui/password-input';

function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isResetMode = searchParams.get('mode') === 'reset';

  const [email, setEmail] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const handleSendResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/callback?next=${encodeURIComponent(
        '/forgot-password?mode=reset',
      )}`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo },
      );

      if (resetErr) {
        setError(resetErr.message);
      } else {
        setSuccess(
          `Đã gửi liên kết đặt lại mật khẩu tới ${email.trim()}. Liên kết có hiệu lực trong thời gian giới hạn — vui lòng kiểm tra hộp thư.`,
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi email khôi phục.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        setError(updateErr.message);
      } else {
        setSuccess('Đặt lại mật khẩu thành công! Đang chuyển tới hồ sơ của bạn...');
        setTimeout(() => {
          router.push('/profile');
        }, 1200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể cập nhật mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại đăng nhập</span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          {isResetMode ? 'Đặt mật khẩu mới' : 'Quên mật khẩu'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {isResetMode
            ? 'Nhập mật khẩu mới cho tài khoản PheniToeic của bạn.'
            : 'Nhập email đã đăng ký để nhận liên kết khôi phục mật khẩu.'}
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {isResetMode ? (
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mật khẩu mới
            </label>
            <PasswordInput
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete="new-password"
              showStrength
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Xác nhận mật khẩu mới
            </label>
            <PasswordInput
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              autoComplete="new-password"
              matchValue={newPassword}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lưu mật khẩu mới'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSendResetEmail} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email tài khoản
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@st.phenikaa-uni.edu.vn"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:ring-2 focus:ring-[#0B3C5D]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Gửi liên kết đặt lại mật khẩu'
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-slate-500">Đang tải...</div>}>
      <ForgotPasswordForm />
    </React.Suspense>
  );
}
