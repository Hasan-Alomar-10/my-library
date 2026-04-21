"use server";

import prisma from "@/lib/prisma";
import { contactFormSchema } from "@/lib/validations/contact";
import { revalidatePath } from "next/cache";

export async function submitContactMessage(formData: FormData) {
  // 1. استخراج البيانات من FormData
  const rawData = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  };

  // 2. التحقق من صحة البيانات
  const validated = contactFormSchema.safeParse(rawData);

  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
    };
  }

  // 3. حفظ الرسالة في قاعدة البيانات
  try {
    await prisma.contactMessage.create({
      data: {
        ...validated.data,
        status: "UNREAD", // الحالة الافتراضية
      },
    });

    return {
      success: true,
      message: "تم إرسال رسالتك بنجاح. سنتواصل معك قريباً.",
    };
  } catch (error) {
    console.error("فشل حفظ الرسالة:", error);
    return {
      success: false,
      message: "حدث خطأ أثناء الإرسال. الرجاء المحاولة لاحقاً.",
    };
  } finally {
    // إعادة التحقق من أي صفحة تعرض الرسائل (لوحة التحكم مثلاً)
    revalidatePath("/admin/messages");
  }
}