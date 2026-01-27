/**
 * スケジュール API
 * 
 * GET: 全スケジュールを取得（クエリパラメータでフィルタ可能）
 * POST: 新規スケジュールを作成
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    // メールアドレスでフィルタリング（指定された場合）
    if (email) {
      // 自分が作成したスケジュール
      const ownedSchedules = await prisma.schedule.findMany({
        where: { ownerEmail: email },
        include: {
          participants: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      // 自分が参加しているスケジュール
      const participatedSchedules = await prisma.schedule.findMany({
        where: {
          participants: {
            some: { email },
          },
          ownerEmail: { not: email }, // 自分が作成したものは除外
        },
        include: {
          participants: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      // 役割を付与して結合
      const schedulesWithRole = [
        ...ownedSchedules.map((s: any) => ({
          ...s,
          role: 'owner' as const,
          confirmedSlot: s.confirmedStart && s.confirmedEnd ? {
            startAt: s.confirmedStart,
            endAt: s.confirmedEnd,
          } : undefined,
        })),
        ...participatedSchedules.map((s: any) => ({
          ...s,
          role: 'participant' as const,
          confirmedSlot: s.confirmedStart && s.confirmedEnd ? {
            startAt: s.confirmedStart,
            endAt: s.confirmedEnd,
          } : undefined,
        })),
      ];

      return NextResponse.json(schedulesWithRole);
    }

    // 全スケジュールを取得
    const schedules = await prisma.schedule.findMany({
      include: {
        participants: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const schedulesWithConfirmedSlot = schedules.map((s: any) => ({
      ...s,
      confirmedSlot: s.confirmedStart && s.confirmedEnd ? {
        startAt: s.confirmedStart,
        endAt: s.confirmedEnd,
      } : undefined,
    }));

    return NextResponse.json(schedulesWithConfirmedSlot);
  } catch (error) {
    console.error('スケジュール読み込みエラー:', error);
    return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newSchedule = await prisma.schedule.create({
      data: {
        id: body.id,
        title: body.title,
        description: body.description,
        ownerId: body.ownerId,
        ownerName: body.ownerName,
        ownerEmail: body.ownerEmail,
        duration: body.duration,
        maxParticipants: body.maxParticipants,
        deadline: body.deadline ? new Date(body.deadline) : null,
        status: body.status || 'OPEN',
      },
      include: {
        participants: true,
      },
    });

    return NextResponse.json(newSchedule, { status: 201 });
  } catch (error) {
    console.error('スケジュール保存エラー:', error);
    return NextResponse.json({ error: '保存に失敗しました' }, { status: 500 });
  }
}

