// app/api/books/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUserProfile } from '@/lib/auth';
import { updateBook } from '@/app/actions/bookActions'; // استيراد الدالة من actions

// GET: جلب جميع الكتب (اختياري)
export async function GET() {
  try {
    const books = await prisma.book.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(books);
  } catch (error) {
    console.error('GET /api/books error:', error);
    return NextResponse.json(
      { error: 'فشل جلب الكتب' },
      { status: 500 }
    );
  }
}

// POST: إضافة كتاب جديد (اختياري)
export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUserProfile();
  if (!currentUser) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    // منطق إنشاء كتاب جديد هنا (يمكن استدعاء دالة createBook من actions)
    // ...
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/books error:', error);
    return NextResponse.json(
      { error: 'فشل إضافة الكتاب' },
      { status: 500 }
    );
  }
}

// PATCH: تحديث كتاب موجود (يستخدم نفس Server Action)
export async function PATCH(request: NextRequest) {
  const currentUser = await getCurrentUserProfile();
  if (!currentUser) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    // نستدعي نفس دالة updateBook التي تعمل كـ Server Action
    const result = await updateBook(formData);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'فشل التحديث' },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/books error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    );
  }
}