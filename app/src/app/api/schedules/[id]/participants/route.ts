/**
 * 参加者 API
 * 
 * GET: スケジュールの参加者一覧を取得
 * POST: 新規参加者を追加
 * DELETE: 参加者を削除（その参加者の空き日程も削除）
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const participants = await prisma.participant.findMany({
      where: { scheduleId: id },
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json(participants);
  } catch (error) {
    console.error('参加者読み込みエラー:', error);
    return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 既存の参加者でないか確認
    const existing = await prisma.participant.findFirst({
      where: {
        scheduleId: id,
        id: body.id,
      },
    });

    if (existing) {
      return NextResponse.json(existing, { status: 200 });
    }

    // 新規参加者を作成
    const newParticipant = await prisma.participant.create({
      data: {
        id: body.id,
        displayName: body.displayName,
        color: body.color,
        email: body.email,
        scheduleId: id,
      },
    });

    return NextResponse.json(newParticipant, { status: 201 });
  } catch (error) {
    console.error('参加者保存エラー:', error);
    return NextResponse.json({ error: '保存に失敗しました' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { participantId } = await request.json();

    // Prismaのカスケード削除により、その参加者の空き日程も自動削除される
    await prisma.participant.delete({
      where: { id: participantId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('参加者削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
