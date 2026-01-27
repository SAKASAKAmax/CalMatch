# CalMatch セキュリティチェックリスト

最終チェック日: 2026年1月27日

---

## ✅ 確認済み項目

### 1. 機密情報の管理

| 項目 | 状態 | 備考 |
|------|------|------|
| `.env.local` がGitに含まれていない | ✅ OK | `.gitignore` で除外済み |
| `data/` フォルダがGitに含まれていない | ✅ OK | `.gitignore` で除外済み |
| APIキーがコードにハードコードされていない | ✅ OK | 環境変数で管理 |
| `console.log` でトークンを出力していない | ✅ 修正済み | デバッグログを削除 |

### 2. 認証・認可

| 項目 | 状態 | 備考 |
|------|------|------|
| NextAuth.js による認証 | ✅ OK | Google OAuth 2.0 使用 |
| アクセストークンのリフレッシュ | ✅ OK | 自動リフレッシュ実装済み |
| セッション管理 | ✅ OK | サーバーサイドで管理 |

### 3. .gitignore 設定

```
# 追加済みの除外項目
.env
.env.local
.env.*.local
*.env
data/
app/data/
*.pem
*.key
```

---

## ⚠️ 本番リリース前の確認事項

### 1. 環境変数の再生成（必須！）

**現在の開発環境の認証情報は本番では使用しないでください！**

本番環境では以下を新規作成：
- [ ] `AUTH_SECRET` - 新しいシークレットを生成 (`openssl rand -base64 32`)
- [ ] Google OAuth クライアントID/シークレット - 本番用に新規作成推奨

### 2. Google Cloud Console 設定

- [ ] OAuth同意画面を「本番」モードに変更
- [ ] 本番URLをリダイレクトURIに追加
- [ ] 必要なスコープのみ設定（calendar.readonly）

### 3. データベース接続

- [ ] SSL接続を有効化
- [ ] 接続文字列を環境変数で管理

---

## 🔴 発見・修正した問題

### 修正済み

1. **デバッグログにトークン情報が含まれていた**
   - ファイル: `app/src/app/api/calendar/route.ts`
   - 対応: `console.log` を削除

2. **トークン更新ログが出力されていた**
   - ファイル: `app/src/auth.ts`
   - 対応: デバッグ用 `console.log` を削除

3. **ルートの.gitignoreが不完全だった**
   - 対応: 環境変数ファイル、データフォルダ、秘密鍵を追加

---

## 📋 個人情報の取り扱い

### 保存されるユーザー情報

| データ | 保存場所 | 用途 |
|--------|----------|------|
| メールアドレス | セッション、schedules.json | ユーザー識別、イベント所有者特定 |
| 表示名 | participants_*.json | イベント内での表示 |
| Googleカレンダー予定 | **保存しない** | 一時的に取得して表示のみ |

### プライバシー対策

- Googleカレンダーのデータはサーバーに保存しない（セッション内のみ）
- 他のユーザーのカレンダー予定は見えない
- 参加者は自分の空き時間のみ登録・削除可能

---

## 🔐 本番環境での推奨設定

### Vercel 環境変数

```
AUTH_SECRET=<新しく生成した値（絶対に公開しない）>
AUTH_GOOGLE_ID=<本番用OAuth Client ID>
AUTH_GOOGLE_SECRET=<本番用OAuth Client Secret>
AUTH_URL=https://your-domain.vercel.app
DATABASE_URL=<Supabase接続文字列>
```

### セキュリティヘッダー（next.config.ts に追加推奨）

```typescript
const securityHeaders = [
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
];
```

---

## ✅ チェック完了

- [x] APIキー・シークレットがコードに含まれていない
- [x] .envファイルがGitに含まれていない
- [x] データファイルがGitに含まれていない
- [x] デバッグログにセンシティブ情報が含まれていない
- [x] .gitignoreが適切に設定されている

**次のステップ**: 本番デプロイ時に新しい認証情報を使用してください。
