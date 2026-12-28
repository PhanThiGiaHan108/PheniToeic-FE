export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <span className="mb-3 rounded-full bg-orange-100 px-4 py-1 text-sm font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
        PheniToeic Web
      </span>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Hệ thống Ôn thi TOEIC &amp; Chuẩn Ngoại ngữ ĐH Phenikaa
      </h1>
      <p className="mt-3 max-w-xl text-slate-600 dark:text-slate-400">
        Môi trường Frontend (Next.js + TypeScript + Tailwind CSS + Supabase) đã sẵn sàng.
      </p>
    </main>
  );
}
