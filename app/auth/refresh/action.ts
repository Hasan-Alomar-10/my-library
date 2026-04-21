"use server";

import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import prisma from "@/lib/prisma";

export async function refreshSessionAction(): Promise<{ success: boolean; updated: boolean }> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) return { success: false, updated: false };

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    const userId = payload.userId as number;

    // جلب أحدث بيانات المستخدم من قاعدة البيانات
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { accountType: true, firstName: true, lastName: true, email: true },
    });

    if (!user) return { success: false, updated: false };

    // مقارنة نوع الحساب
    if (user.accountType !== payload.accountType) {
      // تم تغيير الصلاحيات -> إصدار توكن جديد
      const newToken = await new SignJWT({
        userId: payload.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        accountType: user.accountType,
      })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("7d")
        .sign(secret);

      cookieStore.set("auth-token", newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
      });

      return { success: true, updated: true };
    }

    return { success: true, updated: false };
  } catch {
    return { success: false, updated: false };
  }
}