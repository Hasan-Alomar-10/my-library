'use client';

import { useState } from 'react';
import type { ContactMessage, MessageStatus } from '@/types/contact';
import { updateMessageStatus } from '@/app/actions/messageActions';
import { toast } from 'sonner';

interface MessagesTableProps {
  messages: ContactMessage[];
}

export default function MessagesTable({ messages: initialMessages }: MessagesTableProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const updateMessageInList = (id: number, newStatus: MessageStatus) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === id ? { ...msg, status: newStatus } : msg
      )
    );
  };

  const openModal = async (message: ContactMessage) => {
    setSelectedMessage(message);
    setIsModalOpen(true);

    if (message.status === 'UNREAD') {
      const result = await updateMessageStatus(message.id, 'READ');
      if (result.success) {
        updateMessageInList(message.id, 'READ');
        toast.success('تم تحديث حالة الرسالة إلى مقروءة');
      } else {
        toast.error('فشل تحديث حالة الرسالة');
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMessage(null);
  };

  const handleReply = async (email: string, subject: string, messageId?: number) => {
    const replySubject = `Re: ${subject}`;
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(replySubject)}`;
    // eslint-disable-next-line react-hooks/immutability
    window.location.href = mailtoLink;
    toast.success('تم فتح نافذة البريد الإلكتروني');

    if (messageId) {
      const result = await updateMessageStatus(messageId, 'REPLIED');
      if (result.success) {
        updateMessageInList(messageId, 'REPLIED');
      }
    }
  };

  const getStatusBadge = (status: MessageStatus) => {
    const statusConfig: Record<MessageStatus, { text: string; color: string }> = {
      UNREAD: { text: 'غير مقروءة', color: 'bg-yellow-100 text-yellow-800' },
      READ: { text: 'مقروءة', color: 'bg-green-100 text-green-800' },
      REPLIED: { text: 'تم الرد', color: 'bg-blue-100 text-blue-800' },
      ARCHIVED: { text: 'مؤرشفة', color: 'bg-gray-100 text-gray-800' },
    };
    const config = statusConfig[status];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  return (
    <>
      <div dir="rtl" className="w-full overflow-x-auto rounded-xl shadow-md border border-gray-200">
        <table className="w-full bg-white">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <tr>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">#</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">الاسم</th>
              {/* البريد الإلكتروني مخفي على الموبايل */}
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                البريد الإلكتروني
              </th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">الموضوع</th>
              {/* تاريخ الإرسال مخفي على الموبايل */}
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                تاريخ الإرسال
              </th>
              {/* الحالة مخفية على الموبايل */}
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                الحالة
              </th>
              {/* إجراءات سطح المكتب (زر الرد) مخفية على الموبايل */}
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                إجراءات
              </th>
              {/* عمود التفاصيل يظهر دائماً */}
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">تفاصيل</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message, index) => (
              <tr
                key={message.id}
                className="border-b border-gray-100 transition-all duration-200 hover:bg-gray-50/80 group"
              >
                <td className="px-4 py-3 text-sm text-gray-800 font-mono align-middle">{index + 1}</td>
                <td className="px-4 py-3 text-sm text-gray-800 font-medium align-middle">{message.name}</td>
                {/* البريد الإلكتروني مخفي على الموبايل */}
                <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-600 align-middle">{message.email}</td>
                <td className="px-4 py-3 text-sm text-gray-800 align-middle max-w-[200px] truncate">
                  {message.subject}
                </td>
                {/* تاريخ الإرسال مخفي على الموبايل */}
                <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-500 align-middle">
                  {new Date(message.createdAt).toLocaleDateString('ar-EG')}
                </td>
                {/* الحالة مخفية على الموبايل */}
                <td className="hidden md:table-cell px-4 py-3 align-middle">
                  {getStatusBadge(message.status)}
                </td>
                {/* زر الرد يظهر فقط على سطح المكتب */}
                <td className="hidden md:table-cell px-4 py-3 align-middle">
                  <button
                    onClick={() => handleReply(message.email, message.subject, message.id)}
                    className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    رد
                  </button>
                </td>
                {/* زر عرض التفاصيل يظهر دائماً */}
                <td className="px-4 py-3 text-center align-middle">
                  <button
                    onClick={() => openModal(message)}
                    className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600 hover:shadow"
                  >
                    عرض التفاصيل
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {messages.length === 0 && (
          <div className="py-12 text-center text-gray-500">لا توجد رسائل بعد.</div>
        )}
      </div>

      {/* نافذة عرض تفاصيل الرسالة - بدون تغيير */}
      {isModalOpen && selectedMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
              aria-label="إغلاق"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <div className="p-6 pt-8">
              <h3 dir="rtl" className="text-xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3 mb-5">
                تفاصيل الرسالة
              </h3>
              <div className="space-y-4 text-right">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">الاسم</span>
                    <span className="text-gray-800 font-medium">{selectedMessage.name}</span>
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">البريد الإلكتروني</span>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-blue-600 hover:underline"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                </div>
                <div>
                  <span className="block text-sm font-medium text-gray-500 mb-1">الموضوع</span>
                  <span className="text-gray-800">{selectedMessage.subject}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-gray-500 mb-1">تاريخ الإرسال</span>
                  <span className="text-gray-600">
                    {new Date(selectedMessage.createdAt).toLocaleString('ar-EG')}
                  </span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-gray-500 mb-1">الحالة</span>
                  <div className="mt-1">{getStatusBadge(selectedMessage.status)}</div>
                </div>
                <div>
                  <span className="block text-sm font-medium text-gray-500 mb-1">نص الرسالة</span>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 whitespace-pre-wrap">
                    {selectedMessage.message}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => handleReply(selectedMessage.email, selectedMessage.subject, selectedMessage.id)}
                  className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  رد عبر البريد الإلكتروني
                </button>
                <button
                  onClick={closeModal}
                  className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}