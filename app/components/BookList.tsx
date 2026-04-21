// components/BookList.tsx
import prisma from '@/lib/prisma';
import AnimatedBookCard from './AnimatedBookCard';

export default async function BookList() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
  });

  if (books.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white/60 py-16 text-center shadow-sm">
        <div className="mb-4 text-6xl">📚</div>
        <p className="text-lg font-medium text-gray-600">لا توجد كتب مضافة بعد</p>
        <p className="mt-1 text-sm text-gray-400">استخدم لوحة التحكم لإضافة أول كتاب</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {books.map((book, index) => (
        <AnimatedBookCard key={book.id} book={book} index={index} />
      ))}
    </div>
  );
}