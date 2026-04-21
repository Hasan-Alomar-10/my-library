'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { BookData } from './page';
import { updateBook } from '@/app/actions/bookActions';
import { toast } from 'sonner';

interface BooksTableProps {
  books: BookData[];
}

// مكون فرعي لعرض صورة الغلاف مع إدارة الخطأ باستخدام next/image
const BookCoverImage = ({ src, alt }: { src: string; alt: string }) => {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <div className="relative w-12 h-16 md:w-14 md:h-20 rounded-md overflow-hidden shadow-sm border border-gray-200 group-hover:shadow-md transition-shadow">
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes="(max-width: 768px) 48px, 56px"
        className="object-cover"
        onError={() => setImgSrc('/placeholder-cover.jpg')}
      />
    </div>
  );
};

const BooksTable = ({ books }: BooksTableProps) => {
  const [selectedBook, setSelectedBook] = useState<BookData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const openModal = (book: BookData) => {
    setSelectedBook(book);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBook(null);
  };

  const handleEdit = (book: BookData) => {
    setEditingBook(book);
    setEditModalOpen(true);
    closeModal();
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditingBook(null);
  };

  const closeErrorModal = () => {
    setErrorModalOpen(false);
  };

  const handleSave = async (formData: FormData) => {
    if (!editingBook) return;
    setIsSaving(true);
    try {
      const result = await updateBook(formData);
      if (result.success) {
        toast.success('تم تحديث الكتاب بنجاح');
        closeEditModal();
        window.location.reload();
      } else {
        setErrorMessage(result.error || 'فشل تحديث الكتاب');
        setErrorModalOpen(true);
      }
    } catch {
      // تمت إزالة المتغير error غير المستخدم
      setErrorMessage('حدث خطأ غير متوقع');
      setErrorModalOpen(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div dir="rtl" className="w-full overflow-x-auto rounded-xl shadow-md border border-gray-200">
        <table className="w-full bg-white">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <tr>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">#</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">الغلاف</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">العنوان</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">المؤلف</th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                تاريخ الإضافة
              </th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                إجراءات
              </th>
              <th className="md:hidden px-4 py-4 text-right text-sm font-semibold text-gray-700">تفاصيل</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book, index) => (
              <tr
                key={book.id}
                className="border-b border-gray-100 transition-all duration-200 hover:bg-gray-50/80 group"
              >
                <td className="px-4 py-3 text-sm text-gray-800 font-mono align-middle">{index + 1}</td>
                <td className="px-4 py-3 align-middle">
                  <BookCoverImage src={book.coverImageUrl} alt={`غلاف ${book.title}`} />
                </td>
                <td className="px-4 py-3 text-sm text-gray-800 font-medium align-middle">{book.title}</td>
                <td className="px-4 py-3 text-sm text-gray-600 align-middle">{book.author}</td>
                <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-500 align-middle">
                  {new Date(book.createdAt).toLocaleDateString('ar-EG')}
                </td>
                <td className="hidden md:table-cell px-4 py-3 align-middle">
                  <button
                    onClick={() => handleEdit(book)}
                    className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    تعديل
                  </button>
                </td>
                <td className="md:hidden px-4 py-3 text-center align-middle">
                  <button
                    onClick={() => openModal(book)}
                    className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600 hover:shadow"
                  >
                    عرض التفاصيل
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {books.length === 0 && (
          <div className="py-12 text-center text-gray-500">لا توجد كتب مضافة بعد.</div>
        )}
      </div>

      {/* باقي النوافذ المنبثقة كما هي دون تغيير */}
      {/* نافذة عرض التفاصيل */}
      {isModalOpen && selectedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
              aria-label="إغلاق"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <div className="p-6 pt-8">
              <h3 dir="rtl" className="text-xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3 mb-5">
                تفاصيل الكتاب
              </h3>
              <div className="space-y-3 text-right">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">المعرف:</span>
                  <span className="font-mono text-gray-800 text-sm">{selectedBook.id}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">العنوان:</span>
                  <span className="font-medium text-gray-800">{selectedBook.title}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">المؤلف:</span>
                  <span className="text-gray-700">{selectedBook.author}</span>
                </div>
                {selectedBook.description && (
                  <div className="flex justify-between items-start border-b border-gray-100 pb-2">
                    <span className="text-gray-600">الوصف:</span>
                    <span className="text-gray-700 text-sm max-w-[250px] break-words">
                      {selectedBook.description}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">رابط الكتاب:</span>
                  <a
                    href={selectedBook.bookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    فتح الرابط
                  </a>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">صورة الغلاف:</span>
                  <a
                    href={selectedBook.coverImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    عرض الصورة
                  </a>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">تاريخ الإضافة:</span>
                  <span className="text-gray-600 text-sm">
                    {new Date(selectedBook.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </div>
              <div className="mt-6 flex justify-start">
                <button
                  onClick={() => handleEdit(selectedBook)}
                  className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  تعديل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة تعديل الكتاب */}
      {editModalOpen && editingBook && (
        <EditBookModal
          book={editingBook}
          onClose={closeEditModal}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}

      {/* نافذة الخطأ */}
      <ErrorModal isOpen={errorModalOpen} onClose={closeErrorModal} message={errorMessage} />
    </>
  );
};

// مكون نافذة تعديل الكتاب
interface EditBookModalProps {
  book: BookData;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  isSaving: boolean;
}

const EditBookModal = ({ book, onClose, onSave, isSaving }: EditBookModalProps) => {
  const [formValues, setFormValues] = useState({
    title: book.title,
    author: book.author,
    description: book.description || '',
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [bookFile, setBookFile] = useState<File | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const bookInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('id', book.id);
    formData.append('title', formValues.title);
    formData.append('author', formValues.author);
    formData.append('description', formValues.description);
    formData.append('existingBookUrl', book.bookUrl);
    formData.append('existingCoverUrl', book.coverImageUrl);
    
    if (coverFile) {
      formData.append('coverImage', coverFile);
    }
    if (bookFile) {
      formData.append('bookFile', bookFile);
    }
    
    onSave(formData);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
          aria-label="إغلاق"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="p-6 pt-8">
          <h3 dir="rtl" className="text-xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3 mb-5">
            تعديل الكتاب
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4 text-right">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">العنوان *</label>
              <input
                type="text"
                name="title"
                value={formValues.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">المؤلف *</label>
              <input
                type="text"
                name="author"
                value={formValues.author}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
              <textarea
                name="description"
                value={formValues.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* حقل رفع صورة الغلاف الجديدة (اختياري) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                صورة الغلاف (اختياري - اتركه فارغاً للإبقاء على الحالية)
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="cover-upload"
                />
                <label
                  htmlFor="cover-upload"
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition text-sm"
                >
                  اختر صورة
                </label>
                {coverFile && (
                  <span className="text-sm text-gray-600 truncate max-w-[200px]">{coverFile.name}</span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                الصورة الحالية: {book.coverImageUrl.split('/').pop()}
              </p>
            </div>

            {/* حقل رفع ملف الكتاب الجديد (اختياري) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ملف الكتاب (PDF, EPUB) (اختياري - اتركه فارغاً للإبقاء على الحالي)
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={bookInputRef}
                  type="file"
                  accept=".pdf,.epub"
                  onChange={(e) => setBookFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="book-upload"
                />
                <label
                  htmlFor="book-upload"
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition text-sm"
                >
                  اختر ملف
                </label>
                {bookFile && (
                  <span className="text-sm text-gray-600 truncate max-w-[200px]">{bookFile.name}</span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                الملف الحالي: {book.bookUrl.split('/').pop()}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// مكون نافذة الخطأ
const ErrorModal = ({ isOpen, onClose, message }: { isOpen: boolean; onClose: () => void; message: string }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
          aria-label="إغلاق"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="p-6 pt-8 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">خطأ</h3>
          <p className="text-gray-600 mb-6">{message}</p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
};

export default BooksTable;