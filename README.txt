ババアブロック崩し v0.2
index.html を GitHub Pages にアップロードしてください。
初期状態は端末内ランキングです。
全国ランキングを有効にするには Supabase プロジェクトを作成し SQL Editor で ranking.sql を実行し、index.html の RANK_URL と RANK_PUBLIC_KEY にプロジェクトURLと anon (legacy) 公開キーを設定してください。service_role キーは絶対に使用しないでください。
この簡易ランキングはクライアントからのスコア送信を許可するため改ざん耐性がありません。本公開前にはサーバー検証・レート制限を追加してください。

Ver.0.3: assets/ と index.html を同じ階層に置いてください。WebP素材を使用。全国ランキングには既存のSupabase設定が必要です。
