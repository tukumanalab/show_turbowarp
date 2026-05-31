# CLAUDE.md

Scratch の作品ページに「⚡ TurboWarp で開く」ボタンを差し込む Chrome 拡張機能（Manifest V3）。
ボタンを押すと `https://turbowarp.org/<作品ID>` を新しいタブで開く。

## ファイル構成

| ファイル | 役割 |
| --- | --- |
| `manifest.json` | 拡張機能の定義（Manifest V3）。content script の登録先 |
| `content.js` | 作品ページにボタンを差し込むスクリプト本体 |
| `content.css` | ボタンの見た目（`.show-turbowarp-button`） |
| `icons/` | 拡張機能アイコン（16/48/128px） |
| `README.md` | 利用者向けのインストール手順 |

## 設計上の前提・注意点

- **Scratch は React の SPA**（ページを再読み込みせず画面が切り替わる）。
  そのため `content.js` では次の方法で再描画・遷移に追従している:
  - `history.pushState` / `replaceState` をフックして `tw-locationchange` を発火
  - `popstate` イベントの監視
  - `MutationObserver` で DOM の再描画（要素が後から差し込まれる）に追従
- ボタンは作品 ID 単位で挿し直す。`BUTTON_ID`（`show-turbowarp-link`）で重複挿入を防ぎ、
  既に存在する場合は `href` だけ更新する。
- 作品ページ以外（一覧・エディタ等、URL が `/projects/<数字>` でない）ではボタンを削除する。

## ボタンの挿入位置（`insertLink`）

優先順位は次のとおり。上から順に試し、見つかった時点で確定する:

1. **「リミックス」ボタン（`.remix-button`）の直前** — ボタン列に横並びで表示（`inline`）
2. 作品タイトル（`.project-title` 等）の隣 — タイトル横に表示（`inline`）
3. いずれも無ければ画面右上に固定表示（`floating`）

Scratch 側の DOM 構造（クラス名など）が変わるとセレクタが効かなくなる点に注意。
セレクタを変更したときは、ログイン／未ログインの両方の状態で表示位置を確認すること。

## 動作確認

ビルド工程は無い。`chrome://extensions` で「デベロッパーモード」をオンにし、
「パッケージ化されていない拡張機能を読み込む」からこのフォルダを選択して読み込む。
コード変更後は拡張機能の再読み込み（更新ボタン）と作品ページのリロードが必要。
