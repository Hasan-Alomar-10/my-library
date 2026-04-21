// app/actions/messageActions.ts
'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import type { MessageStatus } from '@/types/contact'; 

export async function updateMessageStatus(id: number, status: MessageStatus) {
  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
    revalidatePath('/admin/messages');
    return { success: true };
  } catch (error) {
    console.error('Failed to update message status:', error);
    return { success: false, error: 'فشل تحديث حالة الرسالة' };
  }
}