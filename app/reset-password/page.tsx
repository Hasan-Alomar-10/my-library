"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { resetPassword, resendResetCode } from "./actions";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [timer, setTimer] = useState(120); // دقيقتان
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "0 ثانية";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes === 0) {
      return `${remainingSeconds} ثانية`;
    } else if (remainingSeconds === 0) {
      return `${minutes} دقيقة`;
    } else {
      return `${minutes} دقيقة و ${remainingSeconds} ثانية`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    if (newPassword.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await resetPassword(email, code, newPassword);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.error || "حدث خطأ غير معروف");
      }
    } catch (err) {
      setError("فشل إعادة تعيين كلمة المرور. حاول مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      setResendMessage({ type: 'error', text: "الرجاء إدخال البريد الإلكتروني أولاً" });
      return;
    }
    setResendLoading(true);
    setResendMessage(null);
    try {
      const result = await resendResetCode(email);
      if (result.success) {
        setResendMessage({ type: 'success', text: "✅ تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني" });
        setTimer(120);
        setCanResend(false);
        setCode("");
      } else {
        setResendMessage({ type: 'error', text: result.error || "فشل إرسال الرمز. حاول مرة أخرى." });
      }
    } catch (err) {
      setResendMessage({ type: 'error', text: "فشل إرسال الرمز. حاول مرة أخرى." });
    } finally {
      setResendLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow text-center">
          <div className="text-green-600 text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-900">تم تغيير كلمة المرور بنجاح</h2>
          <p className="text-gray-600 mt-2">يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.</p>
          <button
            onClick={() => router.push("/login")}
            className="mt-6 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          >
            الذهاب إلى تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          إعادة تعيين كلمة المرور
        </h2>
        <p className="text-center text-gray-600">
          أدخل بريدك الإلكتروني والرمز الذي وصلك (صالح لمدة دقيقتين).
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700">
              رمز إعادة التعيين
            </label>
            <input
              id="code"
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
            <div className="mt-1 flex justify-between items-center text-sm">
              <span className={timer > 0 ? "text-gray-500" : "text-red-500"}>
                {timer > 0 ? `الوقت المتبقي: ${formatTime(timer)}` : "انتهت صلاحية الرمز"}
              </span>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={!canResend || resendLoading}
                className="text-blue-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendLoading ? "جاري الإرسال..." : "إعادة إرسال الرمز"}
              </button>
            </div>
            {resendMessage && (
              <p className={`mt-1 text-sm ${resendMessage.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {resendMessage.text}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
              كلمة المرور الجديدة
            </label>
            <input
              id="newPassword"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              تأكيد كلمة المرور
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
            {isLoading ? "جاري إعادة التعيين..." : "إعادة تعيين كلمة المرور"}
          </button>
        </form>

        <div className="text-center mt-4">
          <button
            onClick={() => router.push("/login")}
            className="text-sm text-blue-600 hover:text-blue-500 hover:underline transition"
          >
            العودة إلى تسجيل الدخول
          </button>
        </div>
      </div>
    </div>
  );
}