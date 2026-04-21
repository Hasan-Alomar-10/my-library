"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { SignJWT } from "jose";
import { z } from "zod";
import { sendVerificationEmail } from "@/lib/email";

type LoginState = {
  error: string | null;
};

const loginSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export async function login(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const validatedFields = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  }

  const { email, password } = validatedFields.data;

  // 1. البحث عن المستخدم
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // 2. إذا كان البريد غير موجود → رسالة عامة
  if (!user) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  }

  // 3. التحقق من كلمة المرور
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return { error: "كلمة المرور خاطئة" };
  }

  // 4. التحقق من الحظر
  if (user.accountStatus === "BANNED") {
    return { error: "حسابك محظور. يرجى التواصل مع الإدارة." };
  }

  // 5. التحقق من تأكيد البريد الإلكتروني
  if (!user.emailVerified) {
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 2 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationCode,
        verificationExpires,
      },
    });

    const emailSent = await sendVerificationEmail(user.email, verificationCode);
    if (!emailSent) {
      return { error: "فشل إرسال رمز التحقق. يرجى المحاولة لاحقاً." };
    }

    redirect(`/verify-email?userId=${user.id}`);
  }

  // 6. إنشاء JWT وتسجيل الدخول
  const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    accountType: user.accountType,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set("auth-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  redirect("/");
}