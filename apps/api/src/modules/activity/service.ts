import { prisma } from '@mf/database';
import { verifyGuestToken } from '../../lib/chat-tokens';
import { verifyOrderToken } from '../../lib/order-token';

export interface BadgeSummary {
  messages: number;
  announcements: number;
  orders: number;
  stock: number;
  total: number;
  updatedAt: string;
}

const STOCK_ALERT_THRESHOLD = 1;

function totalOf(summary: Omit<BadgeSummary, 'total' | 'updatedAt'>): BadgeSummary {
  return {
    ...summary,
    total: summary.messages + summary.announcements + summary.orders + summary.stock,
    updatedAt: new Date().toISOString(),
  };
}

export async function getAdminBadges(): Promise<BadgeSummary> {
  const [messages, orders, stock] = await Promise.all([
    prisma.message.count({
      where: { senderType: 'CUSTOMER', readAt: null },
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.product.count({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        variants: {
          some: { isActive: true, stockQuantity: { lte: STOCK_ALERT_THRESHOLD } },
        },
      },
    }),
  ]);

  return totalOf({ messages, announcements: 0, orders, stock });
}

export async function getPublicBadges(input: {
  visitorToken: string;
  chatToken?: string;
  orderTokens?: string[];
}): Promise<BadgeSummary> {
  const { visitorToken, chatToken, orderTokens = [] } = input;

  let messages = 0;
  if (chatToken) {
    try {
      const guestId = verifyGuestToken(chatToken);
      messages = await prisma.message.count({
        where: {
          senderType: 'ADMIN',
          readAt: null,
          conversation: { guestToken: guestId },
        },
      });
    } catch {
      messages = 0;
    }
  }

  const announcements = await prisma.announcement.count({
    where: { reads: { none: { visitorToken } } },
  });

  const orderIds = [
    ...new Set(
      orderTokens
        .slice(0, 30)
        .map((token) => {
          try {
            return verifyOrderToken(token);
          } catch {
            return null;
          }
        })
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  let orders = 0;
  if (orderIds.length > 0) {
    const rows = await prisma.order.findMany({
      where: { id: { in: orderIds } },
      select: { id: true, customerSeenAt: true, updatedAt: true },
    });
    orders = rows.filter(
      (order) => !order.customerSeenAt || order.updatedAt.getTime() > order.customerSeenAt.getTime(),
    ).length;
  }

  return totalOf({ messages, announcements, orders, stock: 0 });
}

export async function markAnnouncementsRead(
  visitorToken: string,
  announcementIds?: string[],
): Promise<{ read: number }> {
  const rows = announcementIds?.length
    ? await prisma.announcement.findMany({
        where: { id: { in: announcementIds.slice(0, 100) } },
        select: { id: true },
      })
    : await prisma.announcement.findMany({ select: { id: true } });

  if (rows.length === 0) return { read: 0 };

  await prisma.$transaction(
    rows.map((row) =>
      prisma.announcementRead.upsert({
        where: {
          visitorToken_announcementId: {
            visitorToken,
            announcementId: row.id,
          },
        },
        create: { visitorToken, announcementId: row.id },
        update: { readAt: new Date() },
      }),
    ),
  );

  return { read: rows.length };
}

export async function markOrdersSeen(orderTokens: string[]): Promise<{ updated: number }> {
  const ids = [
    ...new Set(
      orderTokens
        .slice(0, 100)
        .map((token) => {
          try {
            return verifyOrderToken(token);
          } catch {
            return null;
          }
        })
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  if (ids.length === 0) return { updated: 0 };
  const result = await prisma.order.updateMany({
    where: { id: { in: ids } },
    data: { customerSeenAt: new Date() },
  });
  return { updated: result.count };
}
