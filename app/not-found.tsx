// app/not-found.tsx
"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* بطاقة بسيطة بظل خفيف */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-8 md:p-10">
          
          {/* رقم 404 كلاسيكي */}
          <h1 className="text-8xl md:text-9xl font-bold text-gray-800 dark:text-gray-200 mb-4">
            404
          </h1>
          
          {/* خط فاصل بسيط */}
          <div className="w-16 h-1 bg-red-500 mx-auto my-6 rounded-full" />

          {/* النص الرئيسي */}
          <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-3">
            الصفحة غير موجودة
          </h2>
          
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            عذراً، لا يمكننا العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو حذفها أو أن هناك خطأ في المسار الذي أدخلته 
 
           </p>

          {/* أزرار بسيطة */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors duration-200"
            >
              <svg
                className="w-4 h-4 ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              الرئيسية
            </Link>

            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center px-6 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors duration-200"
            >
              <svg
                className="w-4 h-4 ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              الرجوع
            </button>
          </div>

          {/* نص مساعد صغير */}
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-6">
            خطأ 404 | الصفحة المطلوبة غير متوفرة
          </p>
        </div>
      </div>
    </div>
  );
}