# 開発状況

更新日：2026-12-22
リポジトリ：momo-pai/babaa-block-breaker
確認した main のゲームバージョン：v0.10.1
ゲーム本体の確認時コミット：91b02c6（PR #9マージ）

## Codex Cloud引き継ぎ情報
- 安全な公開基点：`main` / `origin/main` `f0844a9`
- 継続ブランチ：`codex/cloud-handoff-20261218-bb006`
- 取得時点の作業ツリー：未コミット・未追跡ファイルなし。
- PR #1をmainへマージ済み。マージコミット：`bf4fb5b`。
- BB-005〜BB-007のヘッドレスChrome回帰検証はGitHub Actions Ubuntu 24.04で完了。今後もpush時の自動テストを継続する。

## 作業状況
- ジプ：共通管理ドキュメントを初期化。
- Codex：v0.7.5更新ZIPを既存のv0.7.3へ統合し、mainへpush済み。
- BB-001 / BB-002：完了。新規素材15枚、クリア演出2種、スマホ下部操作バーを実装。
- ローカル作業ツリーとorigin/mainは同期済み。
- BB-003：完了。`drawCow()` の `ellipse` 引数不足による毎フレーム例外を修正。
- BB-004：完了。タイトルの遠近スクロールと、終了時の物語レイヤー・黒い半透明背景・操作ボタンのフェードアウトを実装。
- BB-005：スマートフォン向けの開始遅延、文字の縦潰れ、スクロール速度を修正。Ubuntu 24.04ヘッドレスChromiumで完了確認。
- BB-006：UFO誘拐中のババア被弾を無効化する修正を実装。Ubuntu 24.04ヘッドレスChromiumで完了確認。
- BB-007：無敵スター・爆速ボール・セーフティシールド、ステージクリア時の残球回復、通常被弾後の全ボール無敵時間を実装。Ubuntu 24.04ヘッドレスChromiumで完了確認。
- BB-008：Issue #2を読み込み、タイトル物語の開始・速度・PC文字サイズ、無敵スターの虹色グロー、青い固定シールドと反射位置統一を実装。PR #3を`1e71032`でmainへマージし、Issue #2をクローズ済み。
- BB-009：ボール切れ専用のしょんぼりババア素材と、被弾時の「いてっ」音声を追加。PR #4をmainへマージし、GitHub Actions Run `51022551726`で実動作検証完了。
- BB-010：Issue #5の4曲BGMと独立音量調整を実装完了。音源コミット `6ade993e4ad120239ed8068b873a453f91a5be80` をcherry-pickし、GitHub Actions Run `51029166083`で検証済み。レビューPR作成待ち。

## 確認待ち
- GitHub Pages：mainのv0.8.1を公開済み。Pages Run `51024624681`成功。公開URLのv0.8.1表示・起動をRun `51024857203`で確認。
- スマートフォン実機でのタッチ操作バー表示・操作確認。
- クリア2種を実際のゲーム進行で再生する実機確認。
- 全国オンラインランキング、BGM。

## 今回の検証

### BB-012完了・公開済み（2026-12-22）
- Issue #8を確認。タイトルのBGM直置き操作を削除し、設定モーダルへ操作感度・効果音音量／ミュート・BGM音量／ミュートを集約する実装を開始。
- BGMの曲切替・フェード・一時停止復帰をWeb Audio APIのGainNodeで制御し、現在の音量・ミュート・SFX独立性を即時反映する。既存のBGM localStorageキーを維持する。
- `index.html` とREADMEのバージョンをv0.10.1へ更新。GitHub ActionsのBB-005〜011回帰テストへ、PC・スマホ設定UI、GainNode値、ミュート、保存を検証するBB-012ケースを追加。
- GitHub Actions Run `51042970276`（push）と `51043367290`（PR #9）が成功。設定UI、GainNode音量反映、ミュート、SFX独立、localStorage、曲切替・ポーズ復帰、PC・スマホ、BB-005〜011回帰、実行時エラーなしを確認。初回のGainNode浮動小数比較失敗は許容誤差へ修正済み。
- PR #9をマージコミット `91b02c6` でmainへ反映。GitHub PagesデプロイRun `51044527138`成功。
- 公開URL `https://momo-pai.github.io/babaa-block-breaker/` を対象にしたGitHub Actions Playwright headless Run `51044690348`成功。v0.10.1表示、タイトルからの起動、設定UI、BB-005〜011回帰、実行時エラーなしを確認。
- Issue #8を実装・公開確認後にクローズ。GUI起動・全画面表示・フォーカス移動・iOS実機の実聴取は未実施。

### v0.10.0公開完了（2026-12-22）
- PR #6（BB-010 / BB-011）の最新コミット `9dbab81` を確認し、push・pull_request双方のPlaywright headlessチェック（Runs `51033156917` / `51033170887`）成功後、マージコミット `d7e5de4` でmainへマージ。
- GitHub PagesデプロイRun `51034250583`成功。公開URL `https://momo-pai.github.io/babaa-block-breaker/` を対象にしたGitHub Actions Run `51034488860`成功。v0.10.0表示、タイトルからGAME START、BB-005〜011回帰、物語操作、スター／シールド実取得とCanvas表示、実行時エラーなしを確認。
- Issue #5（BB-010）とIssue #7（BB-011）を実装・公開確認後にクローズ。
- 今後も`.github/workflows/headless-regression.yml`のpush / pull_request回帰テストを継続する。音声の実聴取とPC・スマートフォン実機確認は未実施（ヘッドレス運用）。

### BB-011完了（2026-12-22）
- PR #6のBGM4曲・独立音量調整を維持したまま、物語非表示ボタンと新規アイテム取得経路の修正を追加。
- `index.html` の表示バージョンをv0.10.0へ更新。物語ボタンは非表示・一時停止・最初からの順で、非表示時はアニメーションを停止して物語ウィンドウと黒背景を直ちに隠し、表示時は冒頭から再生する。
- 新規3種アイテムを既存の3球フォールバックから分離し、移動後のパドル境界で取得して`activatePower()`を呼ぶよう修正。未知の種別は破棄し、スターの虹色グローとシールドの青い壁が実取得後に描画されるテストを追加。
- GitHub Actionsのテスト名をBB-005〜011へ更新。Run `51032357278`成功。Ubuntu 24.04 + Playwright headlessで、物語非表示・再表示、PC・スマホGAME START、スター／シールドの実落下取得、取得後のCanvas画素表示、BB-005〜010回帰、実行時エラーなしを確認。push側の重複Run `51032349000`はChromiumインストールで停滞したためキャンセル。
- コミット `f3b4adf` をPR #6の `codex/bb010-20261222`へpush済み。BGM実装を維持したままBB-011を同PRへ反映。音声の実聴取とスマートフォン実機確認は未実施（ヘッドレス運用）。

- `node --check`：成功。
- `index.html` が参照するwebp/wav素材：欠落なし。
- BB-009検証：Ubuntu 24.04 + Playwright headlessで、ボール切れ時の`empty`ゲームオーバー、しょんぼりババア素材のCanvas表示、`ite.wav`のロード要求、BB-005〜008回帰、実行時エラーなしを確認（Run `51022551726`）。
- BB-010検証：Ubuntu 24.04 + Playwright headlessで、BGM4曲の要求・場面切替、音量・ミュートの独立性とlocalStorage保存、一時停止復帰、クリア・次面・ゲームオーバー・タイトル遷移、BB-005〜009回帰、実行時エラーなしを確認（Run `51029166083`）。音声の実聴取は未確認。
- GAME START押下時のボール自動発射を追加。開始後にCanvasを再タップする必要をなくした。
- BB-003修正：`g.ellipse(0,0,25,4,0,0,Math.PI*2)` に変更。
- ローカルHTTPサーバー：起動成功。タイトル画面のVER. 0.7.5、ゲーム開始、Canvas、一時停止導線をブラウザで確認。
- 実ブラウザ回帰テスト：GAME START直後に牛・ボール・パドルを表示し、複数フレームのボール移動、スコア増加、ブロック破壊を確認。
- 修正前状態：`v0.7.5-before-bb003-fix` タグで保存し、GitHubにもpush済み。
- v0.7.6検証：`node --check` と `git diff --check` に成功。ローカルHTTPブラウザで、タイトルの遠近表示、物語終了後のレイヤー非表示、筐体画面表示、「最初から」による再生を確認。
- GitHub API：main先頭が `b271d06` であることを確認。
- GitHub Pages：確認時点では `VER. 0.7.3` を配信。デプロイ反映待ち。
- BB-005実装確認：スマホ向けに遠近を16度、アニメーションを28秒、開始位置を2cqw、行間を1.52へ調整。`node --check` と `git diff --check` は成功。
- BB-005ヘッドレス検証：Playwright/Chromeをheadlessで起動したが、macOSのChromiumプロセス起動制限（MachPortRendezvous permission denied / SIGABRT）でブラウザが開始できず未確認。GUIブラウザは使用していない。
- BB-006実装確認：ババア判定の矩形をUFO存在中だけ無効化し、UFO撃退後は通常判定へ戻す構造に変更。`node --check` と `git diff --check` は成功。
- 2026-12-18引き継ぎ確認：最新origin/main（`2050112`）を取得。未コミット変更はなく、BB-007の実装は未着手。未完了の検証作業を`codex/cloud-handoff-20261218-bb006`へ引き継ぐ。
- 2026-12-22再開：最新main（`2050112`）と継続ブランチを確認し、AGENTS.md / GAME_SPEC.md / TASKS.md / STATUS.md / CHANGELOG.mdを読み込み。BB-007の実装を継続ブランチへ追加。
- BB-007実装：無敵スター（10秒）、爆速ボール（8秒・1.5倍）、セーフティシールド（15秒・1回反射）、専用Canvasアイコン/HUD/ルール説明、残球回復、被弾後1秒の全ボール無敵を追加。新規ゲーム・次面開始で一時効果をリセット。
- 静的検証：`node --check` 成功、`git diff --check` 成功、参照素材の欠落なし。
- ヘッドレスブラウザ検証：Playwrightを`headless:true`で起動したが、Chromiumが`MachPortRendezvousServer ... Permission denied`でSIGTRAP終了。GUIブラウザ、全画面化、フォーカス移動は行っていないため、BB-005 / BB-006 / BB-007の実ブラウザ合格条件は未確認。
- 2026-12-22 PR引き継ぎ検証：Chromiumを再試行し、Playwright内のFirefox/WebKitも`headless:true`で試行。ChromiumはMachPort権限制限、Firefox/WebKitはSIGABRT/Abort trapで終了。GUIブラウザは使用していない。
- 2026-12-22静的受け入れチェック：BB-007の定数（10秒 / 8秒 / 15秒 / 1.5倍）、残球回復、被弾後無敵の実装参照を確認。`node --check`、`git diff --check`、素材参照チェックは成功。
- GitHub Actions実ブラウザ検証：Ubuntu 24.04 + Playwright ChromiumでBB-005〜BB-007を検証。物語28秒完走後のレイヤー消去、スマホ操作バー、ゲーム開始とボール移動、BB-006の誘拐中無効・猫回復・誘拐失敗、BB-007の各パワーアップ・一時停止タイマー・再取得・残球回復、クリア演出2種・次面遷移、実行時エラーなしを確認。Run `50997612432` 成功。
- GitHub Actionsの検証コードを`.github/workflows/headless-regression.yml` と `tests/headless-regression.cjs` としてPR #1へ追加。ローカルMacのブラウザは使用していない。
- GitHub Pages確認：デプロイRun `51001519150`成功後、公開URLからv0.7.9を取得。
- PR #1確認：先頭コミット`0293d7d`、Playwright成功Run `50997983103`、`mergeStateStatus=CLEAN`を確認してから`bf4fb5b`でmainへマージ。
- 公開URL向けヘッドレス確認：Run `51001770671`でバージョン表示、ゲーム開始、スマホ操作バーを確認。今後もpush時の自動回帰テストを継続する。
- レビューPR：#1 `https://github.com/momo-pai/babaa-block-breaker/pull/1`。BB-007実装コミット：`0128c87`。対象ブランチ：`codex/cloud-handoff-20261218-bb006`。

## BB-008作業記録（2026-12-22）

- Issue #2の合格条件を確認。ローカルMacではAGENTS.mdのルールに従いブラウザを起動せず、GitHub Actions Ubuntu 24.04でPC・スマホを検証する。
- 実装：物語をPC26秒/スマホ24秒、開始位置を0.5秒以内に読める位置へ調整。PC文字を4.5cqwへ拡大し、遠近を18度へ緩和。
- 実装：無敵スター中に元素材へ色相循環の全身グローと輪郭を重ね、通常被弾後無敵の点滅を維持。
- 実装：`SHIELD_Y` を描画・反射で共有し、全幅の青〜シアン半透明壁へ変更。取得フレームの即時消費を防止。
- 検証：Ubuntu 24.04 + Playwright Chromium headlessでPC 1280x720 / 1440x900、スマホ393x852を確認。物語の開始直後表示・完走後消去、ゲーム起動、既存BB-005〜007、スター実取得後の複数時点Canvas色変化、シールド実取得後の青色Canvas表示・即時消費防止を確認。スクリーンショットはActions artifactへ保存。
- コミット・ブランチ：`0f22740` / `codex/bb008-20261222`。PR #3を`1e71032`でmainへマージ。
- 実機確認：スマートフォン実機とPC GUIは未確認（AGENTS.mdのヘッドレス運用に従った）。

## BB-008公開完了記録（2026-12-22）

- PR #3の最新コミット`0f22740`と自動テスト成功（Run `51007404760`）を確認後、mainへマージ。
- GitHub PagesデプロイRun `51019144152`成功。公開URL `https://momo-pai.github.io/babaa-block-breaker/` から`v0.8.0`と`VER. 0.8.0`を取得。
- 公開URLを対象にしたGitHub Actions Playwright headless起動・回帰テストRun `51019434679`成功。
- Issue #2は実装・公開確認後にクローズ。今後もpush時のGitHub Actions自動テストを継続する。

## 更新テンプレート
日付 / 担当 / 対象タスク / 実装内容 / コミット・ブランチ / 検証結果 / 未確認・問題 / 次の作業。
