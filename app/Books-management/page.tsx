import prisma from '@/lib/prisma';
import BooksTable from './BooksTable'; 
import { getCurrentUserProfile } from '@/lib/auth';
import { redirect } from 'next/navigation';

export type BookData = {
  id: string;
  title: string;
  author: string;
  description: string | null;
  bookUrl: string;
  coverImageUrl: string;
  createdAt: string;
};

const Page = async () => {
  const currentUser = await getCurrentUserProfile();
  if (!currentUser) {
    redirect('/login');
  }

  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const serializedBooks: BookData[] = books.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    description: book.description,
    bookUrl: book.bookUrl,
    coverImageUrl: book.coverImageUrl,
    createdAt: book.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة الكتب</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            قائمة بجميع الكتب مع إمكانية التعديل وعرض التفاصيل
          </p>
        </div>
        <BooksTable books={serializedBooks} />
      </div>
    </div>
  );
};

export default Page;