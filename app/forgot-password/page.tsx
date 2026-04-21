"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { forgotPassword } from "./actions";
import Link from "next/link";
import { ForgotPasswordState } from "@/types/forgot-pass";

const initialState: ForgotPasswordState = {
  error: null,
  success: false,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? "جاري الإرسال..." : "إرسال رمز إعادة التعيين"}
    </button>
  );
}

export default function ForgotPasswordPage() {
  const [state, formAction] = useActionState(forgotPassword, initialState);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          نسيت كلمة المرور
        </h2>
        <p className="text-center text-gray-600">
          أدخل بريدك الإلكتروني وسنرسل لك رمزًا لإعادة تعيين كلمة المرور.
        </p>

        <form action={formAction} className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {state.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              {state.error}
            </div>
          )}

          <SubmitButton />
        </form>

        <div className="text-center mt-4">
          <Link
            href="/login"
            className="text-sm text-blue-600 hover:text-blue-500 hover:underline transition"
          >
            العودة إلى تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}