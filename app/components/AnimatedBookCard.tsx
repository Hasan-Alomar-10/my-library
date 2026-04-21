// components/AnimatedBookCard.tsx
"use client";

import { motion } from "framer-motion";
// ✅ استيراد النوع Book من المسار الصحيح بناءً على إعداداتك
import type { Book } from "@/app/generated/prisma/client";

interface AnimatedBookCardProps {
  book: Book;
  index: number;
}

export default function AnimatedBookCard({ book, index }: AnimatedBookCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.25, 0.1, 0.25, 1.0],
      }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md hover:shadow-xl hover:shadow-blue-100/40"
    >
      {/* غلاف الكتاب مع تأثير متدرج */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
        <img
          src={book.coverImageUrl}
          alt={`غلاف ${book.title}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {/* طبقة متدرجة للتباين مع النص */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      </div>

      {/* محتوى البطاقة */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3">
          <h3
            className="line-clamp-1 text-lg font-bold leading-tight text-gray-900"
            title={book.title}
          >
            {book.title}
          </h3>
          <p className="mt-1 flex items-center text-sm text-gray-600">
            <span className="ml-1 inline-block">✍️</span>
            <span className="line-clamp-1">{book.author}</span>
          </p>
        </div>

        {book.description && (
          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-gray-500">
            {book.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
          <a
            href={book.bookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 hover:text-blue-800"
          >
            <span>تحميل</span>
            <span className="text-base">📖</span>
          </a>
          <time
            dateTime={book.createdAt.toISOString()}
            className="text-xs text-gray-400"
          >
            {new Date(book.createdAt).toLocaleDateString('ar-EG', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </time>
        </div>
      </div>
    </motion.article>
  );
}