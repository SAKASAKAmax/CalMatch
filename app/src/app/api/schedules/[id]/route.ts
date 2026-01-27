/**
 * 個別スケジュール API
 * 
 * GET: 特定のスケジュールを取得
 * PATCH: スケジュールを更新（ステータス変更など）
 * DELETE: スケジュールを削除
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const schedule = await prisma.schedule.findUnique({
      where: { id },
      include: {
        participants: true,
        availabilities: true,
      },
    });

    if (!schedule) {
      return NextResponse.json({ error: 'スケジュールが見つかりません' }, { status: 404 });
    }

    // confirmedSlotを追加
    const scheduleWithConfirmedSlot = {
      ...schedule,
      confirmedSlot: schedule.confirmedStart && schedule.confirmedEnd ? {
        startAt: schedule.confirmedStart,
        endAt: schedule.confirmedEnd,
      } : undefined,
    };

    return NextResponse.json(scheduleWithConfirmedSlot);
  } catch (error) {
    console.error('スケジュール取得エラー:', error);
    return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 更新データを準備
    const updateData: any = {};

    if (body.status !== undefined) {
      updateData.status = body.status;
    }
    if (body.title !== undefined) {
      updateData.title = body.title;
    }
    if (body.description !== undefined) {
      updateData.description = body.description;
    }
    if (body.confirmedSlot !== undefined) {
      updateData.confirmedStart = body.confirmedSlot.startAt ? new Date(body.confirmedSlot.startAt) : null;
      updateData.confirmedEnd = body.confirmedSlot.endAt ? new Date(body.confirmedSlot.endAt) : null;
      updateData.confirmedAt = new Date();
    }

    const updatedSchedule = await prisma.schedule.update({
      where: { id },
      data: updateData,
      include: {
        participants: true,
        availabilities: true,
      },
    });

    // confirmedSlotを追加
    const scheduleWithConfirmedSlot = {
      ...updatedSchedule,
      confirmedSlot: updatedSchedule.confirmedStart && updatedSchedule.confirmedEnd ? {
        startAt: updatedSchedule.confirmedStart,
        endAt: updatedSchedule.confirmedEnd,
      } : undefined,
    };

    return NextResponse.json(scheduleWithConfirmedSlot);
  } catch (error) {
    console.error('スケジュール更新エラー:', error);
    return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Prismaのカスケード削除により、関連する参加者と空き時間も自動削除される
    await prisma.schedule.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('スケジュール削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
