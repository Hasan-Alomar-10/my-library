// app/error.tsx
'use client';

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // يمكنك تسجيل الخطأ في خدمة تحليلات مثل Sentry
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-indigo-950 p-4">
      <div className="max-w-md w-full mx-auto">
        {/* بطاقة الخطأ مع تأثير زجاجي وتوهج */}
        <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-8 text-center transform transition-all duration-500 hover:scale-[1.02]">
          {/* أيقونة خلفية متحركة */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-400/20 to-red-500/20 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-indigo-400/20 to-purple-500/20 rounded-full blur-3xl -z-10" />

          {/* أيقونة رئيسية مع نبض */}
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-100 to-red-100 dark:from-amber-900/30 dark:to-red-900/30 shadow-inner mb-6 animate-pulse">
            <AlertTriangle className="w-12 h-12 text-amber-600 dark:text-amber-400" strokeWidth={1.5} />
          </div>

          {/* عنوان الخطأ */}
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent mb-3">
            عذراً! حدث خطأ
          </h1>

          {/* رسالة الخطأ للمطورين (يمكن إخفاؤها في الإنتاج) */}
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-300 text-lg">
              لقد واجه التطبيق مشكلة غير متوقعة.
            </p>
            {process.env.NODE_ENV === "development" && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50 text-left">
                <p className="text-sm font-mono text-red-700 dark:text-red-300 break-words">
                  {error.message || "خطأ غير معروف"}
                </p>
                {error.digest && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Digest: {error.digest}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* أزرار الإجراءات */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-2">
            <button
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <RefreshCw className="w-5 h-5" />
              إعادة المحاولة
            </button>

            <Link
              href="./Home"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-indigo-400"
            >
              <Home className="w-5 h-5" />
              العودة للرئيسية
            </Link>
          </div>

          {/* رسالة مساعدة صغيرة */}
          <p className="mt-8 text-sm text-gray-400 dark:text-gray-500">
            إذا استمرت المشكلة، يُرجى التواصل مع الدعم الفني.
          </p>
        </div>
      </div>
    </div>
  );
}