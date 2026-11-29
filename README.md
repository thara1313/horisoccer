# 堀サッカースクール

## ローカルで開く

このフォルダで次のコマンドを実行し、ブラウザで http://localhost:8000/ を開きます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

静的ホスティングでは、ビルドコマンドを空にして `dist` を公開フォルダに指定できます。

## 設定と体験会の受付

開催情報、コーチ情報、InstagramのURLは `dist/site-config.js` で編集します。コーチ本人の写真は `dist/assets/` に置き、`coach.photo` に `assets/` から始まる相対パス、`coach.bio` に経歴を書きます。

1. Googleフォームを公開し、対象の保護者が回答できるアクセス権に設定します。「回答者に送信するリンクをコピー」で取得したURLを `trial.formUrl` に貼ります。[Googleフォームの公開と共有の手順](https://support.google.com/docs/answer/2839588?hl=ja)
2. `trial` の `date`（開催日時）、`venue`（会場）、`grades`（対象学年）、`fee`（参加費）を埋め、`status` を `"open"` に変更します。
3. ページを再読み込みし、「体験会に申し込む」からフォームが開くことを確認します。チラシに使う画像は「QRコードをPNGで保存」から取得できます。受付表示を準備中に戻すには `status` を `"preparing"` にします。

QRコードの生成には同梱の [Project Nayuki QR Code generator v1.8.0（MIT）](https://www.nayuki.io/page/qr-code-generator-library) を使っています。
