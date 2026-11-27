export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma, withDbRetry } from '@/lib/prisma';
import { appCache } from '@/lib/cache';

export async function GET() {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session || !session.user) {
      return NextResponse.json({ unreadNotifications: 0, unreadMessages: 0 });
    }

    const userId = session.user.id;

    // Singleflight cached count lookup (3s TTL) prevents connection spikes across multi-tab / rapid navigation
    const cacheKey = `counts:unread:${userId}`;
    const counts = await appCache.getOrSet(cacheKey, async () => {
      const results = await withDbRetry(async () => {
        return prisma.$queryRaw<any[]>`
          SELECT 
            (SELECT COUNT(*)::int FROM "Notification" WHERE "userId" = ${userId} AND "isRead" = false) as "unreadNotifications",
            (SELECT COUNT(*)::int FROM "Message" WHERE "receiverId" = ${userId} AND "isRead" = false) as "unreadMessages"
        `;
      });

      const row = results[0];
      return {
        unreadNotifications: row?.unreadNotifications || 0,
        unreadMessages: row?.unreadMessages || 0
      };
    }, 3);

    return NextResponse.json(counts);
  } catch (error) {
    console.error('Error fetching unread counts:', error);
    return NextResponse.json({ unreadNotifications: 0, unreadMessages: 0 });
  }
}
