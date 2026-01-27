/**
 * 空き日程 API
 * 
 * GET: スケジュールの空き日程一覧を取得
 * POST: 新規空き日程を追加
 * PUT: 空き日程を更新
 * DELETE: 空き日程を削除
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const availabilities = await prisma.availability.findMany({
      where: { scheduleId: id },
      orderBy: { startAt: 'asc' },
    });
    return NextResponse.json(availabilities);
  } catch (error) {
    console.error('空き日程読み込みエラー:', error);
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

    console.log('[API] New Availability Body:', JSON.stringify(body, null, 2));

    // 認証セッションの取得
    const session = await auth();
    console.log('[API] Session User:', session?.user?.email);

    // userIdの決定：ボディ > セッションEmail > セッションID > 匿名
    const userId = body.userId || session?.user?.email || session?.user?.id || "anonymous_user";

    console.log(`[API] Using userId: ${userId}`);

    // sourceの正規化 (Prisma EnumはMANUAL, NL, GOOGLE)
    const normalizedSource = (body.source || 'MANUAL').toUpperCase();

    const newAvailability = await prisma.availability.create({
      data: {
        id: body.id,
        userId: userId,
        startAt: new Date(body.startAt),
        endAt: new Date(body.endAt),
        source: normalizedSource as any, // 型定義エラー回避のためas any使用
        scheduleId: id,
        participantId: body.participantId,
      },
    });

    return NextResponse.json(newAvailability, { status: 201 });
  } catch (error: any) {
    console.error('空き日程保存エラー:', error);
    // 詳細なエラーレスポンスを返す（デバッグ用）
    return NextResponse.json({
      error: '保存に失敗しました',
      details: error.message,
      code: error.code,
      meta: error.meta
    }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { availabilityId, updates } = await request.json();

    const updateData: any = {};
    if (updates.startAt) updateData.startAt = new Date(updates.startAt);
    if (updates.endAt) updateData.endAt = new Date(updates.endAt);
    if (updates.source) updateData.source = updates.source;

    const updatedAvailability = await prisma.availability.update({
      where: { id: availabilityId },
      data: updateData,
    });

    return NextResponse.json(updatedAvailability);
  } catch (error) {
    console.error('空き日程更新エラー:', error);
    return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { availabilityId } = await request.json();

    await prisma.availability.delete({
      where: { id: availabilityId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('空き日程削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
