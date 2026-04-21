"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sendVerificationEmail } from "@/lib/email";
import crypto from "crypto";

type SignupState = {
  error: string | null;
  success?: boolean;
  userId?: number; // سنضيف userId لتوجيه المستخدم إلى صفحة التحقق
};

const signupSchema = z.object({
  firstName: z.string().min(1, "الاسم الأول مطلوب"),
  lastName: z.string().min(1, "الاسم الأخير مطلوب"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

export async function signup(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  // 1. التحقق من صحة المدخلات
  const validatedFields = signupSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      error: "جميع الحقول مطلوبة. تأكد من صحة البيانات المدخلة.",
    };
  }

  const { firstName, lastName, email, password } = validatedFields.data;

  // 2. التحقق من أن البريد غير مستخدم
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return {
      error: "البريد الإلكتروني مستخدم بالفعل. الرجاء استخدام بريد آخر.",
    };
  }

  // 3. تشفير كلمة المرور
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. إنشاء رمز تحقق عشوائي مكون من 6 أرقام
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const verificationExpires = new Date(Date.now() + 2 * 60 * 1000); // دقيقتان

  // 5. إنشاء المستخدم مع رمز التحقق
  let newUser;
  try {
    newUser = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        accountType: "USER",
        accountStatus: "ACTIVE",
        emailVerified: false,
        verificationCode,
        verificationExpires,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return {
      error: "حدث خطأ أثناء إنشاء الحساب. الرجاء المحاولة مرة أخرى.",
    };
  }

  // 6. إرسال البريد الإلكتروني
  const emailSent = await sendVerificationEmail(email, verificationCode);
  if (!emailSent) {
    // يمكننا حذف المستخدم إذا فشل الإرسال، أو إرجاع خطأ
    await prisma.user.delete({ where: { id: newUser.id } });
    return {
      error: "فشل إرسال رمز التحقق. يرجى التحقق من عنوان البريد الإلكتروني والمحاولة مرة أخرى.",
    };
  }

  // 7. توجيه المستخدم إلى صفحة إدخال رمز التحقق مع تمرير معرف المستخدم
  // نستخدم redirect مع query parameter
  redirect(`/verify-email?userId=${newUser.id}`);
}