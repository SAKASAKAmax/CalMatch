/**
 * 個別スケジュール API
 * 
 * GET: 特定のスケジュールを取得
 * PATCH: スケジュールを更新（ステータス変更など）
 */
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const SCHEDULES_FILE = path.join(DATA_DIR, 'schedules.json');

function readSchedules() {
  if (!fs.existsSync(SCHEDULES_FILE)) {
    return [];
  }
  const data = fs.readFileSync(SCHEDULES_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeSchedules(schedules: any[]) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(SCHEDULES_FILE, JSON.stringify(schedules, null, 2));
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const schedules = readSchedules();
    const schedule = schedules.find((s: any) => s.id === id);
    
    if (!schedule) {
      return NextResponse.json({ error: 'スケジュールが見つかりません' }, { status: 404 });
    }
    
    return NextResponse.json(schedule);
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
    
    const schedules = readSchedules();
    const index = schedules.findIndex((s: any) => s.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'スケジュールが見つかりません' }, { status: 404 });
    }
    
    // 更新可能なフィールドのみ更新
    const allowedFields = ['status', 'confirmedSlot', 'title', 'description'];
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        schedules[index][field] = body[field];
      }
    }
    
    writeSchedules(schedules);
    
    return NextResponse.json(schedules[index]);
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
    
    const schedules = readSchedules();
    const index = schedules.findIndex((s: any) => s.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'スケジュールが見つかりません' }, { status: 404 });
    }
    
    // スケジュールを削除
    schedules.splice(index, 1);
    writeSchedules(schedules);
    
    // 関連する参加者ファイルを削除
    const participantsFile = path.join(DATA_DIR, `participants_${id}.json`);
    if (fs.existsSync(participantsFile)) {
      fs.unlinkSync(participantsFile);
    }
    
    // 関連する空き日程ファイルを削除
    const availabilitiesFile = path.join(DATA_DIR, `availabilities_${id}.json`);
    if (fs.existsSync(availabilitiesFile)) {
      fs.unlinkSync(availabilitiesFile);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('スケジュール削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
