import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب").max(100),
  email: z.string().email("البريد الإلكتروني غير صحيح").max(100),
  subject: z.string().min(1, "الموضوع مطلوب").max(200),
  message: z.string().min(10, "الرسالة قصيرة جداً").max(5000),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;