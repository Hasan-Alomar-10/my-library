"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { addSlide, deleteSlide } from "@/app/admin/slides/actions";

type Slide = {
  id: string;
  imageUrl: string;
  description: string | null;
};

interface SlideshowProps {
  isAdmin: boolean;
}

export default function Slideshow({ isAdmin }: SlideshowProps) {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadSlides = useCallback(async () => {
    try {
      const res = await fetch("/api/slides");
      const data = await res.json();
      setSlides(data);
    } catch (error) {
      console.error("فشل جلب الصور:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlides();
  }, [loadSlides]);

  const nextSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // التشغيل التلقائي
  useEffect(() => {
    if (slides.length === 0) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [slides.length, nextSlide]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("description", description);

    const result = await addSlide(
      { success: false, error: null },
      formData
    );
    setIsUploading(false);

    if (result.success) {
      await loadSlides();
      setShowModal(false);
      setSelectedFile(null);
      setDescription("");
    } else {
      alert(result.error || "فشل رفع الصورة");
    }
  };

  const handleDeleteCurrent = async () => {
    if (slides.length === 0) return;
    const currentSlide = slides[currentIndex];
    if (!confirm("هل أنت متأكد من حذف هذه الصورة؟")) return;

    const result = await deleteSlide(currentSlide.id);
    if (result.success) {
      await loadSlides();
      if (slides.length <= 1) {
        setCurrentIndex(0);
      } else if (currentIndex === slides.length - 1) {
        setCurrentIndex(currentIndex - 1);
      }
    } else {
      alert(result.error);
    }
  };

  if (loading) {
    return (
      <div className="relative w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">جاري تحميل الصور...</p>
        </div>
      </div>
    );
  }

  // واجهة المسؤول عندما لا توجد صور
  if (slides.length === 0) {
    return (
      <>
        <div className="relative w-full h-[500px] bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex flex-col items-center justify-center">
          {isAdmin ? (
            <div className="text-center space-y-4">
              <p className="text-xl text-gray-700">
                لا توجد صور في السلايدر حالياً
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition"
              >
                <Plus size={20} />
                إضافة صورة جديدة
              </button>
            </div>
          ) : (
            <p className="text-gray-500 text-lg">لا توجد صور للعرض حالياً</p>
          )}
        </div>

        {/* Modal للإضافة */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold">إضافة صورة جديدة</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    الصورة
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    className="block w-full border border-gray-300 rounded-md p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    الوصف (اختياري)
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="block w-full border border-gray-300 rounded-md p-2"
                    placeholder="وصف يظهر أسفل الصورة"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading || !selectedFile}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    <Upload size={18} />
                    {isUploading ? "جاري الرفع..." : "إضافة"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  const currentSlide = slides[currentIndex];

  return (
    <>
      <div className="relative w-full h-[500px] overflow-hidden rounded-lg shadow-lg group">
        {/* الصورة الحالية - تملأ كامل المساحة */}
        <Image
          src={currentSlide.imageUrl}
          alt={currentSlide.description || "Slide"}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />

        {/* طبقة وصف شفافة أسفل الصورة */}
        {currentSlide.description && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white text-center">
            <p className="text-lg font-medium">{currentSlide.description}</p>
          </div>
        )}

        {/* أزرار التنقل (الأسهم) */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition opacity-0 group-hover:opacity-100"
          aria-label="الصورة السابقة"
        >
          <ChevronLeft size={28} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition opacity-0 group-hover:opacity-100"
          aria-label="الصورة التالية"
        >
          <ChevronRight size={28} />
        </button>

        {/* مؤشرات النقاط */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentIndex
                  ? "bg-white scale-125"
                  : "bg-white/60 hover:bg-white/80"
              }`}
              aria-label={`الذهاب إلى الصورة ${index + 1}`}
            />
          ))}
        </div>

        {/* أزرار الإدارة للمسؤول فقط */}
        {isAdmin && (
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition shadow-lg"
              aria-label="إضافة صورة جديدة"
            >
              <Upload size={18} />
            </button>
            <button
              onClick={handleDeleteCurrent}
              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition shadow-lg"
              aria-label="حذف الصورة الحالية"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Modal للإضافة (يظهر عند الضغط على زر الإضافة) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">إضافة صورة جديدة</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  الصورة
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  required
                  className="block w-full border border-gray-300 rounded-md p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  الوصف (اختياري)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full border border-gray-300 rounded-md p-2"
                  placeholder="وصف يظهر أسفل الصورة"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !selectedFile}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Upload size={18} />
                  {isUploading ? "جاري الرفع..." : "إضافة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}