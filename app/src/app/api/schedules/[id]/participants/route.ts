/**
 * 参加者 API
 * 
 * GET: スケジュールの参加者一覧を取得
 * POST: 新規参加者を追加
 * DELETE: 参加者を削除（その参加者の空き日程も削除）
 */
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

function getParticipantsFile(scheduleId: string) {
  return path.join(DATA_DIR, `participants_${scheduleId}.json`);
}

function getAvailabilitiesFile(scheduleId: string) {
  return path.join(DATA_DIR, `availabilities_${scheduleId}.json`);
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readParticipants(scheduleId: string) {
  ensureDataDir();
  const file = getParticipantsFile(scheduleId);
  if (!fs.existsSync(file)) {
    return [];
  }
  const data = fs.readFileSync(file, 'utf-8');
  return JSON.parse(data);
}

function writeParticipants(scheduleId: string, participants: any[]) {
  ensureDataDir();
  const file = getParticipantsFile(scheduleId);
  fs.writeFileSync(file, JSON.stringify(participants, null, 2));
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
    const participants = readParticipants(id);
    return NextResponse.json(participants);
  } catch (error) {
    console.error('参加者読み込みエラー:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const newParticipant = await request.json();
    const participants = readParticipants(id);
    
    // 既存の参加者でないか確認
    if (!participants.some((p: any) => p.id === newParticipant.id)) {
      participants.push(newParticipant);
      writeParticipants(id, participants);
    }
    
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
    
    // 参加者を削除
    const participants = readParticipants(id);
    const filteredParticipants = participants.filter((p: any) => p.id !== participantId);
    writeParticipants(id, filteredParticipants);
    
    // その参加者の空き日程も削除
    const availabilities = readAvailabilities(id);
    const filteredAvailabilities = availabilities.filter((a: any) => a.userId !== participantId);
    writeAvailabilities(id, filteredAvailabilities);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('参加者削除エラー:', error);
    return NextResponse.json({ error: '削除に失敗しました' }, { status: 500 });
  }
}
