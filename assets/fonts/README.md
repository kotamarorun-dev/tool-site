# フォント

- 採用フォント: **M PLUS Rounded 1c**（丸ゴシック、ウェイト 400/500/700/800）
- ライセンス: SIL Open Font License 1.1（商用利用・改変・再配布可、フォント単体販売のみ不可）
- 配布元: Google Fonts（https://fonts.google.com/specimen/M+PLUS+Rounded+1c）

## 配信方法について

現在は Google Fonts の CDN から読み込んでいる（`assets/site.css` の `@import`）。
理由: GitHub への push 経路（コネクタ）がテキストファイル専用で、woff2/TTF のバイナリを送れないため。
セルフホストへ切り替える場合は、woff2 ファイルを GitHub の Web 画面から直接アップロードし、
`site.css` の `@import` を `@font-face` のローカル参照に差し替える。
