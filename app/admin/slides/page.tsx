// app/admin/slides/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { addSlide, deleteSlide, type SlideActionState } from "./actions";
import { Trash2, Upload, AlertCircle } from "lucide-react";

type Slide = {
  id: string;
  imageUrl: string;
  description: string | null;
  order: number;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
    >
      <Upload size={18} />
      {pending ? "جاري الرفع..." : "إضافة الصورة"}
    </button>
  );
}

const initialState: SlideActionState = {
  success: false,
  error: null,
};

export default function AdminSlidesPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [state, formAction] = useActionState(addSlide, initialState);

  // دالة جلب الصور
  const loadSlides = async () => {
    try {
      const res = await fetch("/api/slides");
      if (!res.ok) throw new Error("فشل جلب الصور");
      const data = await res.json();
      setSlides(data);
    } catch (error) {
      console.error("فشل جلب الصور:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  // عند نجاح الإضافة، أعد تحميل الصور
  useEffect(() => {
    if (state.success) {
      loadSlides();
      // إعادة تعيين النموذج (اختياري)
      const form = document.querySelector("form") as HTMLFormElement;
      form?.reset();
    }
  }, [state.success]);

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الصورة؟")) return;
    const result = await deleteSlide(id);
    if (result.success) {
      await loadSlides();
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="container mx-auto p-6" dir="rtl">
      <h1 className="text-3xl font-bold mb-8">إدارة صور السلايدر</h1>

      {/* نموذج إضافة صورة */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">إضافة صورة جديدة</h2>
        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">الصورة</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              required
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الوصف (اختياري)</label>
            <input
              type="text"
              name="description"
              className="block w-full border border-gray-300 rounded-md p-2"
              placeholder="وصف يظهر أسفل الصورة"
            />
          </div>
          {state?.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
              <AlertCircle size={18} />
              {state.error}
            </div>
          )}
          <SubmitButton />
        </form>
      </div>

      {/* قائمة الصور الحالية */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">الصور الحالية</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">جاري التحميل...</p>
          </div>
        ) : slides.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">لا توجد صور حالياً</p>
            <p className="text-sm mt-1">أضف صوراً جديدة باستخدام النموذج أعلاه</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {slides.map((slide) => (
              <div key={slide.id} className="border rounded-lg overflow-hidden shadow-sm">
                <div className="relative h-48">
                  <Image
                    src={slide.imageUrl}
                    alt={slide.description || "Slide image"}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-gray-700">{slide.description || "بدون وصف"}</p>
                  <p className="text-sm text-gray-500 mt-1">الترتيب: {slide.order}</p>
                  <button
                    onClick={() => handleDelete(slide.id)}
                    className="mt-3 text-red-600 hover:text-red-800 flex items-center gap-1"
                  >
                    <Trash2 size={16} />
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}