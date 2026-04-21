"use server";

import prisma from "../lib/prisma";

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

  // التحقق من أن البريد لم يتم تأكيده مسبقًا
  if (user.emailVerified) {
    return { success: true }; // تم التحقق بالفعل
  }

  // التحقق من الرمز وصلاحيته
  if (user.verificationCode !== code) {
    return { success: false, error: "رمز التحقق غير صحيح." };
  }

  if (!user.verificationExpires || new Date() > user.verificationExpires) {
    return { success: false, error: "انتهت صلاحية رمز التحقق. الرجاء طلب رمز جديد." };
  }

  // تحديث حالة التحقق وإزالة الرمز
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