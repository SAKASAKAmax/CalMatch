/**
 * スケジュール API
 * 
 * GET: 全スケジュールを取得
 * POST: 新規スケジュールを作成
 */
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const SCHEDULES_FILE = path.join(DATA_DIR, 'schedules.json');

// データディレクトリを確保
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// スケジュール一覧を読み込み
function readSchedules() {
  ensureDataDir();
  if (!fs.existsSync(SCHEDULES_FILE)) {
    return [];
  }
  const data = fs.readFileSync(SCHEDULES_FILE, 'utf-8');
  return JSON.parse(data);
}

// スケジュール一覧を保存
function writeSchedules(schedules: any[]) {
  ensureDataDir();
  fs.writeFileSync(SCHEDULES_FILE, JSON.stringify(schedules, null, 2));
}

export async function GET() {
  try {
    const schedules = readSchedules();
    return NextResponse.json(schedules);
  } catch (error) {
    console.error('スケジュール読み込みエラー:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newSchedule = await request.json();
    const schedules = readSchedules();
    schedules.push(newSchedule);
    writeSchedules(schedules);
    return NextResponse.json(newSchedule, { status: 201 });
  } catch (error) {
    console.error('スケジュール保存エラー:', error);
    return NextResponse.json({ error: '保存に失敗しました' }, { status: 500 });
  }
}
