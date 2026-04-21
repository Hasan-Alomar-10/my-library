"use server";

import prisma from "@/lib/prisma";
import { getCurrentUserProfile } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

const updateProfileSchema = z.object({
  firstName: z.string().min(2, "الاسم الأول يجب أن يكون حرفين على الأقل"),
  lastName: z.string().min(2, "الاسم الأخير يجب أن يكون حرفين على الأقل"),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

export type UpdateProfileResult = { success?: boolean; error?: string };

export async function updateProfile(formData: FormData): Promise<UpdateProfileResult> {
  const user = await getCurrentUserProfile();
  if (!user) return { error: "يجب تسجيل الدخول أولاً" };

  const validated = updateProfileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    currentPassword: formData.get("currentPassword") || undefined,
    newPassword: formData.get("newPassword") || undefined,
  });

  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  const { firstName, lastName, currentPassword, newPassword } = validated.data;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { password: true, email: true, firstName: true, lastName: true, accountType: true },
    });
    if (!dbUser) return { error: "المستخدم غير موجود" };

    const updateData: { firstName: string; lastName: string; password?: string } = {
      firstName,
      lastName,
    };

    if (newPassword && newPassword.length > 0) {
      const isPasswordValid = await bcrypt.compare(currentPassword || "", dbUser.password);
      if (!isPasswordValid) {
        return { error: "كلمة المرور الحالية غير صحيحة" };
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.userId },
      data: updateData,
    });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const token = await new SignJWT({
      userId: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      accountType: updatedUser.accountType,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(secret);

    (await cookies()).set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    console.error("Update profile error:", error);
    return { error: "حدث خطأ أثناء تحديث البيانات" };
  }
}