/**
 * 個別スケジュール API
 * 
 * GET: 特定のスケジュールを取得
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
