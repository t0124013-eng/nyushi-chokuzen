# 桜丘中学校 入試直前対策会サイト

## ファイル構成
- index.html … トップ（教科をえらぶ・応援メッセージ・保護者の皆さまへ）
- kokugo.html / sansu.html / rika.html / shakai.html … 教科ページ（左：問題、右：動画・ポイント・答え）
- assets/ … 共通のデザイン（style.css, subject.css）と動き（subject.js）
- img/ … 問題ページの画像
- pdf/ … 印刷用の問題・解答用紙

## 解説動画を入れる（各教科HTMLの上のほう）
1. `video: ''` の '' の中にYouTubeのURLを貼る
   例）`video: 'https://youtu.be/xxxxxxxxxxx'`
   ※ 限定公開の動画でも埋め込めます。YouTube側で「埋め込みを許可」をオンにしてください。
2. 大問ごとの `t: null` を、動画の中でその大問の解説が始まる時刻にする
   例）`t: '3:15'`
   → 大問ボタンを押すと、その時刻から再生されます。再生中は今の大問が光ります。

## 文面を変える
- 応援メッセージ：index.html の「応援メッセージ」の部分と、各教科HTMLの最後の `cheer`
- ポイント・答え：各教科HTMLの `sections` の中（points＝ポイント、answers＝[問, 答え, ひと言]）

## GitHub Pagesで公開する
1. GitHubで新しいリポジトリを作る（例：sakuragaoka-taisaku）
2. このフォルダの中身をすべてアップロード（Add file → Upload files）
3. Settings → Pages → Branch を「main / (root)」にして Save
4. 数分後に `https://<アカウント名>.github.io/sakuragaoka-taisaku/` で公開されます
※ YouTubeの埋め込みは、PCに保存したファイルを直接開いたときは動きません。公開したURLで確認してください。
