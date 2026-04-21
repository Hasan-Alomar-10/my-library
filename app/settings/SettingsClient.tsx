"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateProfile, UpdateProfileResult } from "./actions";
import { User, Mail, Lock, Check, X, Pencil, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// لا يوجد تحقق من تطابق كلمة المرور لأننا حذفنا confirmPassword
const formSchema = z.object({
  firstName: z.string().min(2, "الاسم الأول قصير جداً"),
  lastName: z.string().min(2, "الاسم الأخير قصير جداً"),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface SettingsClientProps {
  user: {
    userId: number;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export default function SettingsClient({ user }: SettingsClientProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [result, setResult] = useState<UpdateProfileResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [currentUser, setCurrentUser] = useState(user);
  const [wrongPasswordError, setWrongPasswordError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    setError,
    clearErrors,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      currentPassword: "",
      newPassword: "",
    },
  });

  const newPassword = useWatch({ control, name: "newPassword" });

  const handleUpdateSuccess = (updatedData: { firstName: string; lastName: string }) => {
    setCurrentUser((prev) => ({
      ...prev,
      firstName: updatedData.firstName,
      lastName: updatedData.lastName,
    }));
    reset({
      firstName: updatedData.firstName,
      lastName: updatedData.lastName,
      currentPassword: "",
      newPassword: "",
    });
    setIsEditing(false);
    router.refresh();
    setResult({ success: true });
    setWrongPasswordError(false);
  };

  useEffect(() => {
    if (result?.success) {
      const timer = setTimeout(() => setResult(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [result]);

  const handleCancel = () => {
    setIsEditing(false);
    reset({
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      currentPassword: "",
      newPassword: "",
    });
    setResult(null);
    setWrongPasswordError(false);
    clearErrors("currentPassword");
  };

  const onSubmit = (data: FormData) => {
    const formData = new FormData();
    formData.append("firstName", data.firstName);
    formData.append("lastName", data.lastName);
    if (data.currentPassword) formData.append("currentPassword", data.currentPassword);
    if (data.newPassword) formData.append("newPassword", data.newPassword);

    startTransition(async () => {
      const res = await updateProfile(formData);
      if (res.success) {
        handleUpdateSuccess({ firstName: data.firstName, lastName: data.lastName });
      } else {
        // إذا كان الخطأ هو "كلمة المرور الحالية غير صحيحة"
        if (res.error === "كلمة المرور الحالية غير صحيحة") {
          setWrongPasswordError(true);
          setError("currentPassword", {
            type: "manual",
            message: res.error,
          });
        } else {
          setWrongPasswordError(false);
          setResult(res);
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white">إعدادات الحساب</h1>
            <p className="text-indigo-100 mt-1">قم بتحديث معلوماتك الشخصية وكلمة المرور</p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* رسالة النجاح */}
              {result?.success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  تم تحديث الملف الشخصي بنجاح!
                </div>
              )}
              {/* رسائل الخطأ العامة (غير خطأ كلمة المرور) */}
              {result?.error && !result.success && !wrongPasswordError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                  <X className="w-5 h-5" />
                  {result.error}
                </div>
              )}

              {/* المعلومات الشخصية */}
              <div className="bg-gray-50 rounded-xl p-6 space-y-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2 border-b pb-2">
                  <User className="w-5 h-5 text-indigo-600" />
                  المعلومات الشخصية
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأول</label>
                    <input
                      type="text"
                      {...register("firstName")}
                      disabled={!isEditing}
                      className={`w-full px-4 py-3 border rounded-lg transition ${
                        isEditing
                          ? "border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                          : "border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed"
                      }`}
                    />
                    {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأخير</label>
                    <input
                      type="text"
                      {...register("lastName")}
                      disabled={!isEditing}
                      className={`w-full px-4 py-3 border rounded-lg transition ${
                        isEditing
                          ? "border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                          : "border-gray-200 bg-gray-100 text-gray-700 cursor-not-allowed"
                      }`}
                    />
                    {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-700">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span>{currentUser.email}</span>
                    <span className="mr-auto text-xs bg-gray-200 px-2 py-1 rounded-full text-gray-600">غير قابل للتغيير</span>
                  </div>
                </div>
              </div>

              {/* قسم تغيير كلمة المرور (يظهر فقط عند التعديل) */}
              {isEditing && (
                <div className="bg-gray-50 rounded-xl p-6 space-y-6">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2 border-b pb-2">
                    <Lock className="w-5 h-5 text-indigo-600" />
                    تغيير كلمة المرور
                    <span className="text-sm font-normal text-gray-500 mr-auto">(اختياري)</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الحالية</label>
                      <input
                        type="password"
                        {...register("currentPassword")}
                        disabled={!newPassword}
                        placeholder={newPassword ? "أدخل كلمة المرور الحالية" : "اكتب كلمة مرور جديدة أولاً"}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
                      />
                      {/* عرض رسالة الخطأ أسفل الحقل مع الرابط */}
                      {errors.currentPassword && (
                        <div className="mt-1">
                          <p className="text-sm text-red-600">{errors.currentPassword.message}</p>
                          {wrongPasswordError && (
                            <Link
                              href="/forgot-password"
                              className="text-sm text-indigo-600 hover:text-indigo-800 inline-block mt-1"
                            >
                              نسيت كلمة المرور؟
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الجديدة</label>
                      <input
                        type="password"
                        {...register("newPassword")}
                        placeholder="اتركه فارغاً إذا لم ترغب بالتغيير"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      {errors.newPassword && <p className="mt-1 text-sm text-red-600">{errors.newPassword.message}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* الأزرار */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 shadow-md"
                  >
                    <Pencil className="w-5 h-5" />
                    تعديل الملف الشخصي
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 shadow-md disabled:opacity-50"
                    >
                      <Save className="w-5 h-5" />
                      {isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}