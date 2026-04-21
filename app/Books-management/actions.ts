'use server';

import prisma from '@/lib/prisma';
import { getCurrentUserProfile } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

/**
 * دالة مساعدة لرفع الصورة إلى ImgBB
 */
async function uploadCoverToImgBB(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString('base64');

  const formData = new URLSearchParams();
  formData.append('key', process.env.IMG_BB_API_KEY!);
  formData.append('image', base64);
  formData.append('name', `cover_${Date.now()}`);

  const res = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    body: formData,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  const data = await res.json();
  if (!data.success) {
    console.error('ImgBB error:', data);
    throw new Error('فشل رفع الصورة إلى ImgBB');
  }
  return data.data.url;
}

/**
 * دالة مساعدة لرفع ملف الكتاب إلى GoFile
 */
async function uploadBookToGoFile(file: File): Promise<string> {
  // الحصول على خادم التحميل
  const serverRes = await fetch('https://api.gofile.io/servers');
  const serverData = await serverRes.json();
  if (serverData.status !== 'ok') {
    throw new Error('فشل الحصول على خادم GoFile');
  }
  const uploadServer = serverData.data.servers[0].name;

  // تجهيز FormData للرفع
  const formData = new FormData();
  const blob = new Blob([Buffer.from(await file.arrayBuffer())], { type: file.type });
  formData.append('file', blob, file.name);

  const uploadRes = await fetch(`https://${uploadServer}.gofile.io/uploadFile`, {
    method: 'POST',
    body: formData,
  });

  const uploadData = await uploadRes.json();
  if (uploadData.status !== 'ok') {
    console.error('GoFile error:', uploadData);
    throw new Error('فشل رفع ملف الكتاب إلى GoFile');
  }
  return uploadData.data.downloadPage || uploadData.data.directLink;
}

/**
 * تحديث كتاب مع إمكانية استبدال الملفات
 */
export async function updateBookWithFiles(formData: FormData) {
  const currentUser = await getCurrentUserProfile();
  if (!currentUser) {
    return { success: false, error: 'غير مصرح' };
  }

  const id = formData.get('id') as string;
  const title = formData.get('title') as string;
  const author = formData.get('author') as string;
  const description = formData.get('description') as string;
  const bookFile = formData.get('bookFile') as File | null;
  const coverImage = formData.get('coverImage') as File | null;
  const existingBookUrl = formData.get('existingBookUrl') as string;
  const existingCoverUrl = formData.get('existingCoverUrl') as string;

  if (!id || !title || !author) {
    return { success: false, error: 'جميع الحقول المطلوبة يجب ملؤها' };
  }

  try {
    // 1. جلب الكتاب الحالي للتأكد من وجوده
    const existingBook = await prisma.book.findUnique({ where: { id } });
    if (!existingBook) {
      return { success: false, error: 'الكتاب غير موجود' };
    }

    let bookUrl = existingBookUrl;
    let coverImageUrl = existingCoverUrl;

    // 2. رفع صورة الغلاف الجديدة إذا وُجدت
    if (coverImage && coverImage.size > 0) {
      coverImageUrl = await uploadCoverToImgBB(coverImage);
    }

    // 3. رفع ملف الكتاب الجديد إذا وُجد
    if (bookFile && bookFile.size > 0) {
      bookUrl = await uploadBookToGoFile(bookFile);
    }

    // 4. تحديث قاعدة البيانات
    await prisma.book.update({
      where: { id },
      data: {
        title,
        author,
        description: description || null,
        bookUrl,
        coverImageUrl,
      },
    });

    revalidatePath('/books');
    return { success: true };
  } catch (error) {
    console.error('Update book error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'فشل تحديث الكتاب' };
  }
}

// الدالة الأصلية للتوافق (اختياري)
export async function updateBook(formData: FormData) {
  return updateBookWithFiles(formData);
}