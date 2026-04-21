"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  contactFormSchema,
  type ContactFormData,
} from "@/lib/validations/contact";
import { submitContactMessage } from "@/app/actions/contactActions";
import { useState } from "react";
import type { UserProfile } from "@/lib/auth";

interface ContactFormProps {
  currentUser: UserProfile | null;
}

export default function ContactForm({ currentUser }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  // القيم الافتراضية للنموذج عند وجود مستخدم مسجل
  const defaultValues = currentUser
    ? {
        name: `${currentUser.firstName} ${currentUser.lastName}`,
        email: currentUser.email,
        subject: "",
        message: "",
      }
    : {
        name: "",
        email: "",
        subject: "",
        message: "",
      };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setError,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues,
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitResult(null);

    // دمج بيانات المستخدم المسجل تلقائياً مع النموذج
    const finalData = currentUser
      ? {
          ...data,
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          email: currentUser.email,
        }
      : data;

    // بناء FormData للإرسال
    const formData = new FormData();
    formData.append("name", finalData.name);
    formData.append("email", finalData.email);
    formData.append("subject", finalData.subject);
    formData.append("message", finalData.message);

    try {
      const result = await submitContactMessage(formData);

      if (result.success) {
        reset(defaultValues);
        setSubmitResult({ success: true, message: result.message });
      } else {
        if ("errors" in result && result.errors) {
          // تعيين أخطاء التحقق من السيرفر في الحقول المناسبة
          Object.entries(result.errors).forEach(([field, messages]) => {
            setError(field as keyof ContactFormData, {
              type: "server",
              message: messages?.[0] || "خطأ في الحقل",
            });
          });
        } else {
          setSubmitResult({
            success: false,
            message: result.message || "حدث خطأ غير متوقع",
          });
        }
      }
    } catch (error) {
      setSubmitResult({
        success: false,
        message: "فشل الاتصال بالخادم. الرجاء المحاولة لاحقاً.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg space-y-6"
      noValidate
    >
      <h2 className="text-2xl font-bold text-gray-800 text-right mb-6">
        تواصل معنا
      </h2>

      {/* بطاقة ترحيبية للمستخدم المسجل */}
      {currentUser && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-md text-right">
          <p className="font-medium">مرحباً {currentUser.firstName} 👋</p>
          <p className="text-sm mt-1">
            سيتم إرسال الرسالة من بريدك: {currentUser.email}
          </p>
        </div>
      )}

      {/* رسائل النجاح / الخطأ العامة */}
      {submitResult && (
        <div
          className={`p-4 rounded-md text-right ${
            submitResult.success
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {submitResult.message}
        </div>
      )}

      {/* حقول الاسم والبريد تظهر فقط للزائر غير المسجل */}
      {!currentUser && (
        <>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1 text-right"
            >
              الاسم الكامل
            </label>
            <input
              id="name"
              type="text"
              {...register("name")}
              className={`w-full px-4 py-3 border rounded-lg text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="أدخل اسمك الكامل"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600 text-right">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1 text-right"
            >
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              {...register("email")}
              className={`w-full px-4 py-3 border rounded-lg text-right dir-ltr placeholder:text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="example@domain.com"
              dir="ltr"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 text-right">
                {errors.email.message}
              </p>
            )}
          </div>
        </>
      )}

      {/* حقل الموضوع (مشترك) */}
      <div>
        <label
          htmlFor="subject"
          className="block text-sm font-medium text-gray-700 mb-1 text-right"
        >
          الموضوع
        </label>
        <input
          id="subject"
          type="text"
          {...register("subject")}
          className={`w-full px-4 py-3 border rounded-lg text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            errors.subject ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="ما هو موضوع رسالتك؟"
        />
        {errors.subject && (
          <p className="mt-1 text-sm text-red-600 text-right">
            {errors.subject.message}
          </p>
        )}
      </div>

      {/* حقل الرسالة (مشترك) */}
      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-gray-700 mb-1 text-right"
        >
          نص الرسالة
        </label>
        <textarea
          id="message"
          rows={6}
          {...register("message")}
          className={`w-full px-4 py-3 border rounded-lg text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            errors.message ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="اكتب رسالتك هنا..."
        />
        {errors.message && (
          <p className="mt-1 text-sm text-red-600 text-right">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* زر الإرسال */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isSubmitting ? "جاري الإرسال..." : "إرسال الرسالة"}
        </button>
      </div>
    </form>
  );
}