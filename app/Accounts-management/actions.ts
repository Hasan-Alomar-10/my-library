'use server';

import prisma from '@/lib/prisma';
import { getCurrentUserProfile } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { AccountType, AccountStatus } from '@/app/generated/prisma/client';

export async function updateUser(formData: FormData) {
  const currentUser = await getCurrentUserProfile();
  if (!currentUser) {
    return { success: false, error: 'غير مصرح' };
  }

  const userId = parseInt(formData.get('id') as string);
  const firstName = formData.get('firstName') as string;
  const lastName = formData.get('lastName') as string;
  const email = formData.get('email') as string;
  const accountType = formData.get('accountType') as AccountType;
  const accountStatus = formData.get('accountStatus') as AccountStatus;

  if (!userId || !firstName || !lastName || !email || !accountType || !accountStatus) {
    return { success: false, error: 'جميع الحقول مطلوبة' };
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!targetUser) {
    return { success: false, error: 'المستخدم غير موجود' };
  }

  // 🚫 منع تعديل حسابات OWNER (جديد)
  if (targetUser.accountType === 'OWNER') {
    // لا يجوز لأي شخص آخر تعديل حساب المالك
    if (currentUser.userId !== targetUser.id) {
      return { success: false, error: 'لا يمكنك تعديل حساب المالك' };
    }
    // المالك نفسه لا يستطيع تغيير نوع حسابه أو حالته (يمنع الحظر أو تغيير النوع)
    if (accountType !== targetUser.accountType) {
      return { success: false, error: 'لا يمكنك تغيير نوع حسابك كمالك' };
    }
    if (accountStatus !== targetUser.accountStatus) {
      return { success: false, error: 'لا يمكنك تغيير حالة حسابك كمالك' };
    }
  }

  // 1) التحقق الأساسي من الصلاحية
  let canEdit = false;
  if (currentUser.accountType === 'OWNER') {
    canEdit = true;
  } else if (currentUser.accountType === 'ADMIN') {
    canEdit = targetUser.id === currentUser.userId || targetUser.accountType === 'USER';
  }

  if (!canEdit) {
    return { success: false, error: 'ليس لديك صلاحية تعديل هذا الحساب' };
  }

  // 2) قيود خاصة بالـ ADMIN
  if (currentUser.accountType === 'ADMIN') {
    // إذا كان يعدّل حسابه الشخصي
    if (targetUser.id === currentUser.userId) {
      // لا يسمح بتغيير accountType
      if (accountType !== targetUser.accountType) {
        return { success: false, error: 'لا يمكنك تغيير نوع حسابك الشخصي' };
      }
      // لا يسمح بتغيير accountStatus
      if (accountStatus !== targetUser.accountStatus) {
        return { success: false, error: 'لا يمكنك تغيير حالة حسابك الشخصي' };
      }
    }

    // إذا كان يعدّل حساب USER
    if (targetUser.accountType === 'USER') {
      if (accountType === 'OWNER') {
        return { success: false, error: 'لا يمكنك تعيين المستخدم كمالك (OWNER)' };
      }
      if (accountType !== 'USER' && accountType !== 'ADMIN') {
        return { success: false, error: 'نوع الحساب غير مسموح به' };
      }
    }

    // منع تعديل ADMIN آخر
    if (targetUser.accountType === 'ADMIN' && targetUser.id !== currentUser.userId) {
      return { success: false, error: 'لا يمكنك تعديل حسابات مدراء آخرين' };
    }
  }

  // 3) التحقق من البريد الإلكتروني المكرر
  if (email !== targetUser.email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: 'البريد الإلكتروني مستخدم بالفعل' };
    }
  }

  // 4) التحديث
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        email,
        accountType,
        accountStatus,
      },
    });

    revalidatePath('/Accounts-management');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'فشل تحديث المستخدم' };
  }
}