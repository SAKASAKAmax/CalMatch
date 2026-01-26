/**
 * 空き日程 API
 * 
 * GET: スケジュールの空き日程一覧を取得
 * POST: 新規空き日程を追加
 * PUT: 空き日程を更新
 * DELETE: 空き日程を削除
 */
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

function getAvailabilitiesFile(scheduleId: string) {
  return path.join(DATA_DIR, `availabilities_${scheduleId}.json`);
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readAvailabilities(scheduleId: string) {
  ensureDataDir();
  const file = getAvailabilitiesFile(scheduleId);
  if (!fs.existsSync(file)) {
    return [];
  }
  const data = fs.readFileSync(file, 'utf-8');
  return JSON.parse(data);
}

function writeAvailabilities(scheduleId: string, availabilities: any[]) {
  ensureDataDir();
  const file = getAvailabilitiesFile(scheduleId);
  fs.writeFileSync(file, JSON.stringify(availabilities, null, 2));
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const availabilities = readAvailabilities(id);
    return NextResponse.json(availabilities);
  } catch (error) {
    console.error('空き日程読み込みエラー:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const newAvailability = await request.json();
    const availabilities = readAvailabilities(id);
    availabilities.push(newAvailability);
    writeAvailabilities(id, availabilities);
    return NextResponse.json(newAvailability, { status: 201 });
  } catch (error) {
    console.error('空き日程保存エラー:', error);
    return NextResponse.json({ error: '保存に失敗しました' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { availabilityId, updates } = await request.json();
    const availabilities = readAvailabilities(id);
    const index = availabilities.findIndex((a: any) => a.id === availabilityId);
    
    if (index === -1) {
      return NextResponse.json({ error: '空き日程が見つかりません' }, { status: 404 });
    }
    
    availabilities[index] = { ...availabilities[index], ...updates };
    writeAvailabilities(id, availabilities);
    return NextResponse.json(availabilities[index]);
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
    const availabilities = readAvailabilities(id);
    const filtered = availabilities.filter((a: any) => a.id !== availabilityId);
    writeAvailabilities(id, filtered);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('空き日程削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
