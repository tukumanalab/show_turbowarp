# Show TurboWarp Link

Scratch の作品ページ（`https://scratch.mit.edu/projects/作品ID/`）を開くと、
その作品を [TurboWarp](https://turbowarp.org/) で開くためのリンクボタンを表示する Chrome 拡張機能です。

## 機能

- 作品ページを開くと「⚡ TurboWarp で開く」ボタンを表示
- ボタンを押すと `https://turbowarp.org/作品ID` を新しいタブで開く
- Scratch は SPA（ページを再読み込みせずに画面が切り替わる）なので、
  作品間を移動してもボタンの行き先を自動で更新

## インストール方法（未公開拡張機能の読み込み）

1. Chrome で `chrome://extensions` を開く
2. 右上の「デベロッパーモード」をオンにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. このフォルダ（`show_turbowarp`）を選択する

## 構成

| ファイル | 役割 |
| --- | --- |
| `manifest.json` | 拡張機能の定義（Manifest V3） |
| `content.js` | 作品ページにリンクを差し込むスクリプト |
| `content.css` | リンクボタンの見た目 |
| `icons/` | 拡張機能アイコン（16/48/128px） |
