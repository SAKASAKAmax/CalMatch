# CalMatch 本番リリース計画

## 📋 概要

CalMatchを無料で本番環境にデプロイするための計画書です。

---

## 🏗️ 技術スタック（本番環境）

| 用途 | サービス | 無料枠 | 状態 |
|------|---------|--------|------|
| **ホスティング** | Vercel | 100GB帯域/月、無制限デプロイ | 🔲 未設定 |
| **データベース** | Supabase (PostgreSQL) | 500MB、無制限API | 🔲 未設定 |
| **メール送信** | Resend | 100通/日（3,000通/月） | 🔲 未設定 |
| **認証** | NextAuth.js + Google OAuth | 無料 | ✅ 実装済み |
| **カレンダー連携** | Google Calendar API | 無料 | ✅ 実装済み |

---

## 📝 実装ステップ

### Phase 1: データベース移行 🔲

現在のファイルベース（JSON）からPostgreSQLへ移行

#### 1.1 Supabase セットアップ
1. https://supabase.com でアカウント作成
2. 新しいプロジェクトを作成（リージョン: Tokyo推奨）
3. 以下の情報をメモ:
   - `DATABASE_URL` (Settings > Database > Connection string > URI)
   - `DIRECT_URL` (同上、Connection poolingをOFFにしたもの)

#### 1.2 Prisma ORM 導入
```bash
cd app
npm install prisma @prisma/client
npx prisma init
```

#### 1.3 スキーマ定義（prisma/schema.prisma）
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Schedule {
  id            String         @id @default(cuid())
  title         String
  description   String?
  ownerId       String
  ownerName     String
  ownerEmail    String?
  duration      Int?           @default(60)
  status        ScheduleStatus @default(OPEN)
  confirmedAt   DateTime?
  confirmedStart DateTime?
  confirmedEnd   DateTime?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  
  participants  Participant[]
  availabilities Availability[]
}

model Participant {
  id          String   @id @default(cuid())
  displayName String
  color       String
  email       String?
  scheduleId  String
  schedule    Schedule @relation(fields: [scheduleId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  
  availabilities Availability[]
}

model Availability {
  id            String      @id @default(cuid())
  userId        String
  startAt       DateTime
  endAt         DateTime
  source        String      @default("manual")
  scheduleId    String
  schedule      Schedule    @relation(fields: [scheduleId], references: [id], onDelete: Cascade)
  participantId String?
  participant   Participant? @relation(fields: [participantId], references: [id], onDelete: Cascade)
  createdAt     DateTime    @default(now())
}

enum ScheduleStatus {
  OPEN
  CONFIRMED
  CANCELLED
}
```

#### 1.4 マイグレーション実行
```bash
npx prisma migrate dev --name init
npx prisma generate
```

#### 1.5 API ルートの修正
- `app/src/app/api/schedules/route.ts` → Prisma使用に変更
- `app/src/app/api/schedules/[id]/route.ts` → Prisma使用に変更
- その他のAPIルートも同様に修正

---

### Phase 2: Vercel デプロイ 🔲

#### 2.1 Vercel アカウント設定
1. https://vercel.com でGitHubアカウントでログイン
2. 「Import Project」でCalMatchリポジトリを選択
3. Root Directory を `app` に設定

#### 2.2 環境変数設定（Vercel Dashboard）
```
# 認証
AUTH_SECRET=<新しく生成した値>
AUTH_GOOGLE_ID=<Google OAuth Client ID>
AUTH_GOOGLE_SECRET=<Google OAuth Client Secret>
AUTH_URL=https://your-domain.vercel.app

# データベース
DATABASE_URL=<Supabaseの接続文字列>
DIRECT_URL=<Supabaseの直接接続文字列>

# （将来）メール
RESEND_API_KEY=<Resend APIキー>
```

#### 2.3 Google OAuth 本番設定
1. Google Cloud Console > 認証情報
2. OAuth 2.0 クライアントID を編集
3. 「承認済みのリダイレクト URI」に追加:
   - `https://your-domain.vercel.app/api/auth/callback/google`

#### 2.4 デプロイ実行
```bash
# Vercel CLIを使う場合
npm i -g vercel
vercel
```

または Vercel Dashboard から「Deploy」ボタン

---

### Phase 3: メール機能（将来実装） 🔲

#### 3.1 Resend セットアップ
1. https://resend.com でアカウント作成
2. APIキーを取得
3. ドメイン認証（独自ドメインの場合）

#### 3.2 メール送信機能
実装予定の通知:
- [ ] 日程確定通知（参加者全員へ）
- [ ] 新しい参加者の通知（作成者へ）
- [ ] リマインダー通知（確定日の前日）
- [ ] 日程調整中止通知

#### 3.3 実装例（Resend）
```typescript
// app/src/lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendConfirmationEmail({
  to,
  eventTitle,
  confirmedDate,
  confirmedTime,
}: {
  to: string[];
  eventTitle: string;
  confirmedDate: string;
  confirmedTime: string;
}) {
  await resend.emails.send({
    from: 'CalMatch <noreply@your-domain.com>',
    to,
    subject: `【確定】${eventTitle} の日程が決まりました`,
    html: `
      <h1>${eventTitle}</h1>
      <p>日程が確定しました！</p>
      <p><strong>${confirmedDate} ${confirmedTime}</strong></p>
    `,
  });
}
```

---

## 🔒 セキュリティ対策

- [ ] 環境変数は全てVercelで管理（コードにハードコードしない）
- [ ] Google OAuth の本番用クライアントIDを使用
- [ ] データベース接続はSSL必須
- [ ] API レート制限の検討
- [ ] CORS設定の確認

---

## 📊 モニタリング（オプション）

| ツール | 用途 | 料金 |
|--------|------|------|
| Vercel Analytics | アクセス解析 | 無料枠あり |
| Sentry | エラー監視 | 無料枠あり |
| Supabase Dashboard | DB監視 | 無料 |

---

## 🚀 リリースチェックリスト

### デプロイ前
- [ ] ローカルでビルド成功 (`npm run build`)
- [ ] 全機能の動作確認
- [ ] Supabase プロジェクト作成完了
- [ ] Vercel アカウント準備

### デプロイ時
- [ ] Vercel 環境変数設定
- [ ] Google OAuth リダイレクトURL追加
- [ ] Prisma マイグレーション実行
- [ ] 初回デプロイ成功

### デプロイ後
- [ ] 本番URLでログイン確認
- [ ] イベント作成・参加テスト
- [ ] Googleカレンダー連携テスト
- [ ] 日程確定フローのテスト

---

## 📅 スケジュール目安

| フェーズ | 作業内容 | 所要時間 |
|---------|---------|----------|
| Phase 1 | DB移行 | 2-3時間 |
| Phase 2 | Vercelデプロイ | 1時間 |
| Phase 3 | メール機能 | 2-3時間 |

**合計: 約5-7時間で本番リリース可能**

---

## 📝 メモ

### Supabase 接続情報（設定後に記入）
- Project URL: `https://xxxxx.supabase.co`
- Database URL: （環境変数に設定）

### Vercel 情報（設定後に記入）
- 本番URL: `https://xxxxx.vercel.app`
- カスタムドメイン: （設定した場合）

### Google OAuth（設定後に記入）
- 本番リダイレクトURL: `https://xxxxx.vercel.app/api/auth/callback/google`

---

*最終更新: 2026年1月27日*
