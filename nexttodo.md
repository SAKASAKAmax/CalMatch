
1. Google Cloud Console本番設定
Google Cloud Consoleで「OAuth同意画面」を「本番モード」に切り替える
本番用のURL（例：https://あなたのドメイン.vercel.app）を「リダイレクトURI」に追加する
必要なスコープ（calendar.readonlyなど）だけを設定する
2. DB接続のSSL有効化と環境変数管理
Supabaseの「接続文字列」がSSL有効になっているか確認する
その接続文字列を.envファイルやVercelの環境変数で安全に管理する
3. CORS設定の確認
API（/api/〜）が外部から勝手に使われないようにCORS設定を見直す
4. HTTP Only/Secure Cookieの確認
NextAuthのCookie設定が「HTTP Only」「Secure」になっているか確認する（デフォルトでOKなことが多い）
5. Supabase RLS有効化
Supabaseの「Row Level Security（RLS）」が有効になっているか確認する（データの安全対策）
6. 不要なAPI/ルートの削除
使っていないAPIやページが残っていないかチェックし、不要なら削除する
7. 依存パッケージ脆弱性チェック
ターミナルで npm audit や npm outdated を実行し、危険なパッケージや古いものがないか確認する
8. Vercel/Supabase管理画面の最終確認
公開範囲やアクセス権限が「誰でも見れる」になっていないか、管理画面で最終チェックする
