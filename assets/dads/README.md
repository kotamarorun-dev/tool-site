# DADS アセット（デジタル庁デザインシステム）

- 出典: デジタル庁公式 GitHub リポジトリ `digital-go-jp/design-system-example-components-html`
  - https://github.com/digital-go-jp/design-system-example-components-html
- 取得タグ: `v20261118`（commit `bd70c65891c50cdea00897baebb7f269d3635cb6`、2026-11-18）
- 取得日: 2026-11-29
- ライセンス: MIT License（`LICENSE` を同梱）。コードスニペットを加工して使う場合、出典の記載は不要と公式に案内されている。

## 中身

- `global.css` — デザイントークン（色・フォント・エレベーション等の CSS カスタムプロパティ）。全ページで最初に読み込む。
- `components/<name>/` — コンポーネントごとの `.css` / `.html`（使用例）/ `.js`（必要なもののみ）。
  取り込み済み（追加で hamburger-menu-button, drawer も）: accordion, breadcrumb, button, card, checkbox, chip-label, description-list, disclosure, divider, file-upload, form-control-label, heading, input-text, link, list, notice-block, radio, search-box, select, switch, table, textarea

## 使い方

ページごとに `global.css` と、使うコンポーネントの CSS を読み込み、HTML は各コンポーネントの使用例（`.html`）のクラス構造をそのまま使う。コンポーネントの CSS・クラス名・フォーカス表現は改変しない（デザインの一貫性とアクセシビリティ担保のため）。
