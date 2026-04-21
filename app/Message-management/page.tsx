import prisma from '@/lib/prisma';
import MessagesTable from './MessagesTable';

export default async function Page() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <MessagesTable messages={messages} />
    </div>
  );
}