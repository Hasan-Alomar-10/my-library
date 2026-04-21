"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyEmail, resendVerificationCode } from "./actions";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userIdParam = searchParams.get("userId");
  const userId = userIdParam ? parseInt(userIdParam) : null;

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  // حماية: إذا لم يكن userId موجوداً، إعادة التوجيه إلى التسجيل
  useEffect(() => {
    if (!userId) {
      router.replace("/signup");
    }
  }, [userId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await verifyEmail(userId, code);
      if (result.success) {
        setIsVerified(true);
      } else {
        setError(result.error || "حدث خطأ غير معروف.");
      }
    } catch (err) {
      setError("فشل التحقق. الرجاء المحاولة مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!userId || timer > 0) return;

    setResendLoading(true);
    setError(null);

    try {
      const result = await resendVerificationCode(userId);
      if (result.success) {
        setTimer(120); // دقيقتان بالثواني
      } else {
        setError(result.error || "فشل إرسال الرمز. حاول لاحقاً.");
      }
    } catch (err) {
      setError("حدث خطأ أثناء إرسال الرمز.");
    } finally {
      setResendLoading(false);
    }
  };

  // مؤقت تنازلي
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // تنسيق الوقت MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!userId) {
    return null; // أو مؤشر تحميل
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        {!isVerified ? (
          // حالة عدم التحقق: عرض نموذج إدخال الرمز
          <>
            <h2 className="text-center text-3xl font-bold text-gray-900">
              تأكيد البريد الإلكتروني
            </h2>
            <p className="text-center text-gray-600">
              تم إرسال رمز تحقق مكون من 6 أرقام إلى بريدك الإلكتروني. الرجاء إدخاله أدناه.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                  رمز التحقق
                </label>
                <input
                  id="code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-center text-2xl tracking-widest"
                  placeholder="000000"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "جاري التحقق..." : "تأكيد البريد الإلكتروني"}
              </button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600 mb-2">لم يصلك الرمز؟</p>
              <button
                onClick={handleResendCode}
                disabled={resendLoading || timer > 0}
                className="text-blue-600 hover:text-blue-500 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendLoading
                  ? "جاري الإرسال..."
                  : timer > 0
                  ? `يمكنك طلب رمز جديد بعد ${formatTime(timer)}`
                  : "إعادة إرسال الرمز"}
              </button>
            </div>
          </>
        ) : (
          // حالة التحقق الناجح: عرض رسالة نجاح مع أيقونة
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-14 h-14 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900">
              تم تأكيد الحساب بنجاح
            </h2>
            <p className="text-gray-600">
              يمكنك الآن تسجيل الدخول والبدء في استخدام المنصة.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition"
            >
              الذهاب إلى تسجيل الدخول
            </button>
          </div>
        )}
      </div>
    </div>
  );
}