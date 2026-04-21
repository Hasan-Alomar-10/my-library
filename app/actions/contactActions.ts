"use server";

import prisma from "@/lib/prisma";
import { contactFormSchema } from "@/lib/validations/contact";
import { revalidatePath } from "next/cache";
import { getCurrentUserProfile } from "@/lib/auth";

export async function submitContactMessage(formData: FormData) {
  try {
    // 1. استخراج البيانات الخام من FormData
    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    };

    // 2. التحقق من صحة البيانات باستخدام Zod
    const validated = contactFormSchema.safeParse(rawData);
    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
      };
    }

    // 3. تحقق إضافي للمستخدم المسجل
    const user = await getCurrentUserProfile();
    if (user && user.email !== validated.data.email) {
      return {
        success: false,
        message: "بيانات الاعتماد غير متطابقة. الرجاء تسجيل الخروج ثم المحاولة.",
      };
    }

    // 4. حفظ الرسالة في قاعدة البيانات
    const newMessage = await prisma.contactMessage.create({
      data: {
        name: validated.data.name,
        email: validated.data.email,
        subject: validated.data.subject,
        message: validated.data.message,
        status: "UNREAD",
      },
    });

    // 5. إعادة التحقق من مسار لوحة التحكم (إن وجد)
    revalidatePath("/admin/messages");

    return {
      success: true,
      message: "تم إرسال رسالتك بنجاح. سنتواصل معك قريباً.",
    };
  } catch (error) {
    // تسجيل الخطأ في سيرفر الطرفية لتصحيح الأخطاء
    console.error("❌ فشل حفظ رسالة الاتصال:", error);

    // رسالة خطأ عامة للمستخدم (أو تفصيلية في وضع التطوير)
    const isDev = process.env.NODE_ENV === "development";
    const errorMessage = isDev
      ? `فشل الحفظ: ${error instanceof Error ? error.message : "خطأ غير معروف"}`
      : "حدث خطأ أثناء الإرسال. الرجاء المحاولة لاحقاً.";

    return {
      success: false,
      message: errorMessage,
    };
  }
}