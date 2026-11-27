import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma, withDbRetry } from '@/lib/prisma';
import { messageEmitter } from '@/lib/events';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const batchMessageSchema = z.object({
  batchId: z.string().min(1),
  content: z.string().min(1).max(5000),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session || !session.user || (session.user.role !== 'ADMIN' && session.user.role !== 'TEACHER')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = batchMessageSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
    }

    const { batchId, content } = validation.data;

    // Verify batch existence and get students
    const batch = await withDbRetry(() => prisma.batch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        name: true,
        teachers: { select: { id: true } },
        students: { select: { id: true } }
      }
    }));

    if (!batch) {
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }

    // Role-based verification: Teachers can only message batches they are assigned to
    if (session.user.role === 'TEACHER') {
      const isAssigned = batch.teachers.some((t: any) => t.id === session.user.id);
      if (!isAssigned) {
        return NextResponse.json({ error: 'Forbidden: You are not assigned to this batch' }, { status: 403 });
      }
    }

    const studentIds = batch.students.map((s: any) => s.id);
    if (studentIds.length === 0) {
      return NextResponse.json({ error: 'No students enrolled in this batch' }, { status: 400 });
    }

    // 1. Fetch sender and receiver user details in 2 fast queries instead of 50+ individual joins
    const [sender, receivers] = await Promise.all([
      withDbRetry(() => prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, username: true, role: true, photoUrl: true }
      })),
      withDbRetry(() => prisma.user.findMany({
        where: { id: { in: studentIds } },
        select: { id: true, name: true, username: true, role: true, photoUrl: true }
      }))
    ]);

    const receiverMap = new Map(receivers.map(r => [r.id, r]));

    // 2. Bulk insert all message records in a single database roundtrip
    await withDbRetry(() => prisma.message.createMany({
      data: studentIds.map(studentId => ({
        senderId: session.user.id,
        receiverId: studentId,
        content
      }))
    }));

    // 3. Emit SSE / realtime events to active listeners with O(1) map lookups
    const now = new Date();
    studentIds.forEach((studentId) => {
      const receiver = receiverMap.get(studentId) || null;
      const formattedMessage = {
        id: `batch-${now.getTime()}-${studentId}`,
        senderId: session.user.id,
        receiverId: studentId,
        content,
        createdAt: now,
        isRead: false,
        sender,
        receiver
      };

      messageEmitter.emit('message', {
        type: 'create',
        message: formattedMessage,
        senderId: session.user.id,
        receiverId: studentId
      });
    });

    return NextResponse.json({ success: true, count: studentIds.length });
  } catch (error) {
    console.error('Error sending batch message:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
