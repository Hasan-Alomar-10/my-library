'use client';

import { useState, useRef } from 'react';
import { createBook } from '@/app/actions/books'; // ⬅️ استيراد الـ Server Action

interface FloatingButtonProps {
  accountType?: string;
}

export default function FloatingButton({ accountType }: FloatingButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const formData = new FormData(e.currentTarget);

    try {
      // ✅ استدعاء Server Action بدلاً من fetch
      const result = await createBook(formData);

      if (result.success) {
        setMsg({ type: 'success', text: 'تم رفع الكتاب بنجاح!' });
        formRef.current?.reset();
        setTimeout(() => setOpen(false), 1500);
      } else {
        setMsg({ type: 'error', text: result.error || 'حدث خطأ' });
      }
    } catch (err) {
      // هذا الـ catch سيتم تشغيله فقط في حالة وجود خطأ في الشبكة أو استثناء غير متوقع
      setMsg({ type: 'error', text: 'فشل الاتصال بالخادم' });
    } finally {
      setLoading(false);
    }
  };

  // ✅ تحويل القيمة إلى lowercase لتجنب مشكلة حالة الأحرف
  const normalizedType = accountType?.toLowerCase();
  if (!normalizedType || (normalizedType !== 'admin' && normalizedType !== 'owner')) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg z-50 focus:outline-none transition"
        aria-label="إضافة كتاب"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold">إضافة كتاب جديد</h2>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">العنوان *</label>
                <input type="text" name="title" required className="w-full border rounded-md px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">المؤلف *</label>
                <input type="text" name="author" required className="w-full border rounded-md px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">الوصف</label>
                <textarea name="description" rows={3} className="w-full border rounded-md px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">ملف الكتاب (PDF, EPUB) *</label>
                <input type="file" name="bookFile" accept=".pdf,.epub" required className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">صورة الغلاف *</label>
                <input type="file" name="coverImage" accept="image/*" required className="w-full" />
              </div>

              {msg && (
                <div className={`p-2 rounded text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {msg.text}
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-md">إلغاء</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50">
                  {loading ? 'جاري الرفع...' : 'رفع الكتاب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}