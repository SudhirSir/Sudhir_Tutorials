export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma, withDbRetry } from '@/lib/prisma';

// GET /api/user/profile — Get own profile (any role)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const targetUserId = userId || session.user.id;

    const user = await withDbRetry(() => prisma.user.findUnique({
      where: { id: targetUserId },
      include: { studentProfile: true, teacherProfile: true }
    }));
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Role-based Access Control (RBAC) to prevent IDOR
    let hasFullAccess = true;
    if (session.user.role !== 'ADMIN') {
      if (session.user.role === 'STUDENT') {
        if (targetUserId !== session.user.id && user.role !== 'TEACHER') {
          hasFullAccess = false;
        }
      } else if (session.user.role === 'TEACHER') {
        if (targetUserId !== session.user.id && user.role !== 'STUDENT') {
          hasFullAccess = false;
        }
      } else {
        if (targetUserId !== session.user.id) {
          hasFullAccess = false;
        }
      }
    }

    if (!hasFullAccess) {
      const publicProfile = user.role === 'STUDENT' ? {
        className: user.studentProfile?.className || null,
        grade: user.studentProfile?.grade || null,
        batch: user.studentProfile?.batch || null,
        rollNumber: user.studentProfile?.rollNumber || null
      } : (user.role === 'TEACHER' || user.role === 'ADMIN') ? {
        subject: user.teacherProfile?.subject || null,
        qualification: user.teacherProfile?.qualification || null,
      } : null;

      return NextResponse.json({
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        isProfileVerified: user.isProfileVerified,
        photoUrl: user.photoUrl,
        createdAt: user.createdAt,
        profile: publicProfile
      });
    }

    let profile = user.role === 'STUDENT'
      ? user.studentProfile
      : (user.role === 'TEACHER' || user.role === 'ADMIN')
      ? user.teacherProfile
      : null;

    // For students, dynamically compute current attendance percentage and academic performance
    if (user.role === 'STUDENT' && profile) {
      const [attRecords, testResults] = await Promise.all([
        withDbRetry(() => prisma.attendance.findMany({
          where: { studentId: targetUserId },
          select: { status: true }
        })),
        withDbRetry(() => prisma.testResult.findMany({
          where: { studentId: targetUserId, test: { isPublished: true } },
          select: { marks: true, totalMarks: true }
        }))
      ]);

      const totalDays = attRecords.length;
      const presentDays = attRecords.filter((a: any) => a.status === 'PRESENT' || a.status === 'LATE').length;
      const attendancePercent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

      const totalObtained = testResults.reduce((acc: number, r: any) => acc + (r.marks || 0), 0);
      const totalMax = testResults.reduce((acc: number, r: any) => acc + (r.totalMarks || 100), 0);
      const perfPercent = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : null;
      const academicPerformance = totalMax > 0
        ? `${perfPercent}% (${totalObtained}/${totalMax} Marks)`
        : 'Good (No Published Tests Yet)';

      profile = {
        ...profile,
        attendancePercent,
        attendanceTotal: totalDays,
        attendancePresent: presentDays,
        marksObtained: totalObtained,
        marksTotal: totalMax,
        academicPerformance
      } as any;
    }

    // Strip sensitive contact/financial fields of teachers from student viewers
    if (session.user.role === 'STUDENT' && user.role === 'TEACHER' && profile) {
      profile = {
        id: (profile as any).id,
        userId: (profile as any).userId,
        subject: (profile as any).subject,
        qualification: (profile as any).qualification,
        experience: (profile as any).experience,
        photoUrl: (profile as any).photoUrl,
        email: (profile as any).email
      } as any;
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      isProfileVerified: user.isProfileVerified,
      photoUrl: user.photoUrl,
      createdAt: user.createdAt,
      profile
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/user/profile — Update own profile details & photo (any role)
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { name, email, phone, address, dob, photoUrl, subject, qualification, experience,
            fatherName, parentContact, school, className, gender, religion, registrationNo, rollNumber } = body;

    // Validate inputs
    if (name !== undefined) {
      if (name.length > 150 || !/^[a-zA-Z\s]+$/.test(name)) {
        return NextResponse.json({ error: 'Name must contain only alphabets and spaces, and be at most 150 characters long.' }, { status: 400 });
      }
    }
    if (fatherName !== undefined) {
      if (fatherName && (fatherName.length > 150 || !/^[a-zA-Z\s]+$/.test(fatherName))) {
        return NextResponse.json({ error: "Father's name must contain only alphabets and spaces, and be at most 150 characters long." }, { status: 400 });
      }
    }
    if (address !== undefined) {
      if (address && address.length > 150) {
        return NextResponse.json({ error: 'Address must be at most 150 characters long.' }, { status: 400 });
      }
    }

    if (phone !== undefined && phone !== null && phone !== '') {
      const cleanPhone = String(phone).trim().toUpperCase();
      if (cleanPhone !== 'NA' && cleanPhone !== 'N/A' && !/^\d{10}$/.test(phone)) {
        return NextResponse.json({ error: 'Phone number must be a valid 10-digit number or NA.' }, { status: 400 });
      }
    }
    if (parentContact !== undefined && parentContact !== null && parentContact !== '') {
      const cleanParent = String(parentContact).trim().toUpperCase();
      if (cleanParent !== 'NA' && cleanParent !== 'N/A' && !/^\d{10}$/.test(parentContact)) {
        return NextResponse.json({ error: 'Parent contact must be a valid 10-digit number or NA.' }, { status: 400 });
      }
    }
    if (phone && parentContact) {
      const p1 = String(phone).trim().toUpperCase();
      const p2 = String(parentContact).trim().toUpperCase();
      if (p1 !== 'NA' && p1 !== 'N/A' && p2 !== 'NA' && p2 !== 'N/A' && p1 === p2) {
        return NextResponse.json({ error: 'Student contact and Parent contact cannot be the same. Please provide different numbers or NA.' }, { status: 400 });
      }
    }

    // Backend size check for base64 photo upload (max 3 MB)
    if (photoUrl && photoUrl.startsWith('data:')) {
      try {
        const base64Data = photoUrl.split(',')[1];
        if (base64Data) {
          const buffer = Buffer.from(base64Data, 'base64');
          if (buffer.length > 3 * 1024 * 1024) {
            return NextResponse.json({ error: 'Profile picture size exceeds the 3 MB limit' }, { status: 400 });
          }
        }
      } catch (err) {
        console.error("Failed to parse base64 photo size:", err);
      }
    }

    console.log(`[API PUT /api/user/profile] User ID: ${session.user.id}, Role: ${session.user.role}, Name: ${name}`);

    const isAdmin = session.user.role === 'ADMIN';

    // Update name and photoUrl on User
    if ((name !== undefined && isAdmin) || photoUrl !== undefined) {
      await withDbRetry(() => prisma.user.update({
        where: { id: session.user.id },
        data: {
          ...(name !== undefined && isAdmin && { name }),
          ...(photoUrl !== undefined && { photoUrl }),
        }
      }));
      console.log(`[API PUT /api/user/profile] Updated User model successfully.`);
    }

    const userRole = session.user.role?.toUpperCase();

    if (userRole === 'STUDENT') {
      console.log(`[API PUT /api/user/profile] Updating StudentProfile for userId: ${session.user.id}`);
      const currentProfile = await withDbRetry(() => prisma.studentProfile.findUnique({
        where: { userId: session.user.id }
      }));

      // Non-admin students can strictly ONLY update their email address
      if (!isAdmin) {
        if (email !== undefined) {
          const isEmailChanged = email !== currentProfile?.email;
          await withDbRetry(() => prisma.studentProfile.upsert({
            where: { userId: session.user.id },
            update: {
              email,
              ...(isEmailChanged && { emailVerified: false })
            },
            create: {
              userId: session.user.id,
              email,
              emailVerified: false
            }
          }));
        }
        return NextResponse.json({ success: true });
      }

      const isEmailChanged = email !== undefined && email !== currentProfile?.email;

      await withDbRetry(() => prisma.studentProfile.upsert({
        where: { userId: session.user.id },
        update: {
          ...(email !== undefined && { email }),
          ...(isEmailChanged && { emailVerified: false }),
          ...(phone !== undefined && { phone }),
          ...(address !== undefined && { address }),
          ...(dob !== undefined && { dob }),
          ...(photoUrl !== undefined && { photoUrl }),
          ...(fatherName !== undefined && { fatherName }),
          ...(parentContact !== undefined && { parentContact }),
          ...(school !== undefined && { school }),
          // Only admin can update className
          ...(className !== undefined && isAdmin && { className }),
          ...(gender !== undefined && { gender }),
          ...(religion !== undefined && { religion }),
          ...(registrationNo !== undefined && { registrationNo: registrationNo ? String(registrationNo).trim() : null }),
          ...(rollNumber !== undefined && { rollNumber: rollNumber ? String(rollNumber).trim() : null }),
        },
        create: {
          userId: session.user.id,
          email: email || null,
          emailVerified: false,
          phone: phone || null,
          address: address || null,
          dob: dob || null,
          photoUrl: photoUrl || null,
          fatherName: fatherName || null,
          parentContact: parentContact || null,
          school: school || null,
          className: isAdmin ? (className || null) : null,
          gender: gender || null,
          religion: religion || null,
          registrationNo: registrationNo ? String(registrationNo).trim() : null,
          rollNumber: rollNumber ? String(rollNumber).trim() : null,
        }
      }));
      console.log(`[API PUT /api/user/profile] Upserted StudentProfile successfully.`);
    } else if (userRole === 'TEACHER' || userRole === 'ADMIN') {
      console.log(`[API PUT /api/user/profile] Upserting TeacherProfile for userId: ${session.user.id} (Role: ${userRole})`);
      const currentProfile = await withDbRetry(() => prisma.teacherProfile.findUnique({
        where: { userId: session.user.id }
      }));
      const isEmailChanged = email !== undefined && email !== currentProfile?.email;

      await withDbRetry(() => prisma.teacherProfile.upsert({
        where: { userId: session.user.id },
        update: {
          ...(email !== undefined && { email }),
          ...(isEmailChanged && { emailVerified: false }),
          ...(phone !== undefined && { phone }),
          ...(address !== undefined && { address }),
          ...(dob !== undefined && { dob }),
          ...(photoUrl !== undefined && { photoUrl }),
          ...(subject !== undefined && { subject }),
          ...(qualification !== undefined && { qualification }),
          ...(experience !== undefined && { experience }),
        },
        create: {
          userId: session.user.id,
          email: email || null,
          emailVerified: false,
          phone: phone || null,
          address: address || null,
          dob: dob || null,
          photoUrl: photoUrl || null,
          subject: subject || null,
          qualification: qualification || null,
          experience: experience || null,
        }
      }));
      console.log(`[API PUT /api/user/profile] Upserted TeacherProfile successfully.`);
    } else {
      console.warn(`[API PUT /api/user/profile] Unknown role: ${userRole}. Only updated basic User info.`);
    }

    // Notify the user of successful profile update
    try {
      await withDbRetry(() => prisma.notification.create({
        data: {
          userId: session.user.id,
          title: '👤 Profile Updated',
          message: 'Your personal profile information has been successfully updated.',
          type: 'SYSTEM',
          isRead: false
        }
      }));
    } catch (err) {
      console.error('[API PUT /api/user/profile] Failed to create notification:', err);
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('[API PUT /api/user/profile] Error:', e);
    return NextResponse.json({ error: 'Server error: ' + e.message }, { status: 500 });
  }
}
