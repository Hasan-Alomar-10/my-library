"use server";

import prisma from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

export async function verifyEmail(userId: number, code: string) {
  if (!userId || !code) {
    return { success: false, error: "جميع الحقول مطلوبة." };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return { success: false, error: "المستخدم غير موجود." };
  }

  if (user.emailVerified) {
    return { success: true }; // تم التحقق مسبقاً
  }

  if (user.verificationCode !== code) {
    return { success: false, error: "رمز التحقق غير صحيح." };
  }

  if (!user.verificationExpires || new Date() > user.verificationExpires) {
    return { success: false, error: "انتهت صلاحية رمز التحقق. الرجاء طلب رمز جديد." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      emailVerified: true,
      verificationCode: null,
      verificationExpires: null,
    },
  });

  return { success: true };
}

export async function resendVerificationCode(userId: number) {
  if (!userId) {
    return { success: false, error: "معرف المستخدم مفقود." };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return { success: false, error: "المستخدم غير موجود." };
  }

  if (user.emailVerified) {
    return { success: false, error: "البريد الإلكتروني مؤكد بالفعل." };
  }

  // التحقق من انقضاء دقيقتين (اختياري، لكننا نضعه لمنع إساءة الاستخدام)
  if (user.verificationExpires && new Date() < user.verificationExpires) {
    return { success: false, error: "الرجاء الانتظار بعض الوقت" };
  }

  // إنشاء رمز جديد
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const verificationExpires = new Date(Date.now() + 2 * 60 * 1000); // دقيقتان

  await prisma.user.update({
    where: { id: userId },
    data: {
      verificationCode,
      verificationExpires,
    },
  });

  // إرسال البريد الإلكتروني
  const emailSent = await sendVerificationEmail(user.email, verificationCode);
  if (!emailSent) {
    return { success: false, error: "فشل إرسال الرمز. حاول مرة أخرى." };
  }

  return { success: true };
}