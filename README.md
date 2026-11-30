# Discord Memo

Dupin から Discord の webhook にメモを送る extension です。

## 使い方

1. Discord のチャンネル設定から webhook URL 全体をコピーします。
2. Dupin で `dis` と入力し、`Set up Discord webhook` を選んで URL 全体を貼り付けます。Discord からコピーした URL をそのまま使ってください。URL は Dupin の extension 専用暗号化ストレージに保存します。
3. `dis <メモ>` と入力し、`Send memo to Discord` を選ぶと送信します。入力中に自動送信はしません。
4. URL を変更するときは `dis setup` から設定し直します。

Discord のメッセージ上限に合わせ、メモは 2,000 文字までです。webhook URL は Discord の `discord.com` または `discordapp.com` にある webhook URL のみ受け付けます。

## 開発

Dupin は TypeScript の entry module を直接読み込みます。インストール時にパッケージのビルドは行われないため、`src/main.ts` と `dupin.d.ts` を含めています。

```sh
npm ci
npm run check
npm test
dupin ext check .
dupin ext test .
```

`dupin ext dev .` で開発用コピーを監視できます。
