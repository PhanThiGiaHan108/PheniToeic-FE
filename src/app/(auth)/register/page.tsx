"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  parsePhenikaaStudentId,
  PHENIKAA_STUDENT_EMAIL_DOMAIN,
} from "@/lib/constants/phenikaa";
import { PasswordInput } from "@/components/ui/password-input";

function translateRegisterError(msg: string): string {
  const lower = msg.toLowerCase();
  if (
    lower.includes("user already registered") ||
    lower.includes("already exists")
  ) {
    return "Email này đã được đăng ký. Vui lòng chuyển sang trang Đăng nhập.";
  }
  if (lower.includes("password should be at least")) {
    return "Mật khẩu cần có tối thiểu 6 ký tự.";
  }
  return msg;
}

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [oauthLoading, setOauthLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = React.useState<string | null>(null);

  const isPhenikaaEmail = email
    .trim()
    .toLowerCase()
    .endsWith(PHENIKAA_STUDENT_EMAIL_DOMAIN);
  const detectedInfo = isPhenikaaEmail ? parsePhenikaaStudentId(email) : null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setVerifyNotice(null);

    if (password.length < 6) {
      setError("Mật khẩu phải gồm ít nhất 6 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/callback?next=/onboarding`,
          data: {
            full_name: fullName.trim() || undefined,
          },
        },
      });

      if (signUpError) {
        setError(translateRegisterError(signUpError.message));
        setLoading(false);
        return;
      }

      if (
        data.user &&
        data.user.identities &&
        data.user.identities.length === 0
      ) {
        setError("Email này đã tồn tại trên hệ thống. Vui lòng đăng nhập.");
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/onboarding");
        router.refresh();
        return;
      }

      setVerifyNotice(
        `Đã gửi email xác thực tới ${email.trim()}. Vui lòng mở hộp thư và nhấn vào liên kết xác nhận để tiếp tục thiết lập hồ sơ.`,
      );
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký thất bại.");
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setOauthLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/callback`,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Lỗi kết nối Google Sign-In.",
      );
      setOauthLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 text-center">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-950/80 dark:text-orange-300">
          Tạo tài khoản mới
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          Đăng ký PheniToeic
        </h1>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {verifyNotice && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{verifyNotice}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={oauthLoading || loading}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      >
        {oauthLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
            />
          </svg>
        )}
        <span>Đăng ký nhanh với Google</span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span className="text-xs font-medium text-slate-400">HOẶC EMAIL</span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Họ và tên
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:ring-2 focus:ring-[#0B3C5D]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Địa chỉ Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="@st.phenikaa-uni.edu.vn hoặc email cá nhân"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-[#0B3C5D] focus:ring-2 focus:ring-[#0B3C5D]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-orange-500"
            />
          </div>
          {isPhenikaaEmail && (
            <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                Đã nhận diện email Sinh viên ĐH Phenikaa
                {detectedInfo?.isValid && detectedInfo.cohortLabel
                  ? ` (${detectedInfo.cohortLabel} · MSSV ${detectedInfo.studentId})`
                  : ""}
                !
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Mật khẩu
          </label>
          <PasswordInput
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
            autoComplete="new-password"
            showStrength
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Nhập lại mật khẩu
          </label>
          <PasswordInput
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu"
            autoComplete="new-password"
            matchValue={password}
          />
        </div>

        <button
          type="submit"
          disabled={loading || oauthLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3C5D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#092f49] disabled:opacity-60 dark:bg-orange-600 dark:hover:bg-orange-500"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span>Tạo tài khoản</span>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#0B3C5D] hover:underline dark:text-orange-400"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
