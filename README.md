# ババアブロック崩し

すももパイ制作の、日本語ブラウザ向けブロック崩しゲームです。Canvas を使い、PC とスマートフォンの両方で遊べます。

## 遊び方

- バーを左右に動かしてボールを跳ね返し、ブロックを破壊します。
- ババアにボールが3回当たると訴訟ゲームオーバーです。猫ボールは被弾回数を1回回復します。
- UFOに連れ去られる前に、表示されたHP分のダメージを与えて撃退します。
- 全ブロックを破壊すると、2種類のクリア演出からランダムに1つが再生され、次のステージへ進みます。
- スマートフォンでは、ゲーム画面下部のバー操作でもパドルを動かせます。バーをタップすると発射します。

## 開発

依存パッケージはありません。`index.html` と `assets/` を同じ階層に置き、静的ホスティングまたはローカルHTTPサーバーで配信してください。音声と画像は相対パスで読み込みます。

構文確認の例:

```sh
sed -n '/<script>/,/<\/script>/p' index.html | sed '1d;$d' > /tmp/babaa-block-breaker.js
node --check /tmp/babaa-block-breaker.js
```

現在のバージョンは v0.10.1 です。更新時はタイトル表示、HTMLコメント、READMEの記載を同時に変更してください。

## 公開先

- GitHub: https://github.com/momo-pai/babaa-block-breaker
- GitHub Pages: https://momo-pai.github.io/babaa-block-breaker/
