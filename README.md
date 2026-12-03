# Discord Memo

Dupin から Discord の webhook に短いメモを送る extension です。実装には [`@dupin/framework`](https://github.com/tanahiro2010/dupin-extension-framework) を使っています。

## 使い方

1. Discord のチャンネル設定で webhook URL 全体をコピーします。
2. Dupin で `dis` と入力し、`Set up Discord webhook` を選んで URL を保存します。
3. `dis <メモ>` と入力し、`Send memo to Discord` を選ぶと送信します。入力中には送信しません。
4. URL の変更は `dis setup` から行えます。

Webhook URL は Dupin の extension 専用暗号化ストレージに保存します。メモは 2,000 文字までです。

## 開発

この extension は framework の標準 entry `src/index.ts` から `dist/main.js` を生成します。Dupin はインストール時にビルドしないため、`dist/main.js` をリポジトリに含めます。Framework は未公開のため、`package.json` で Git commit に固定しています。

Node.js 22.18 以降を使います。

```sh
npm ci
npm run typecheck
npm test
npm run check
dupin ext check .
dupin ext test .
```

`npm run dev` は `src/` の変更を監視して bundle を更新します。
