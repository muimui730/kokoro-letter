# AI最高峰設計思想フレーム＆Web品質ティア表 (SEO & Instant-UX Governance)
## 1. 複合設計思想フレーム (Composite Web Architecture Frame)
- **VSA + FCIS (Vertical Slice Architecture × Functional Core, Imperative Shell)**: 機能単位（`src/features/*`）で垂直分割し、ドメインロジック（`src/core/*`：純粋関数・副作用ゼロ）とReact DOM / Canvas / Storage I/O（命令的シェル）を完全分離せよ。
- **Static-First SEO & SSG Baking**: クローラーが空のSPAを受け取ることを防ぐため、ビルド時にセマンティックHTML・構造化データ（JSON-LD）・`sitemap.xml`・`robots.txt` を静的生成し、GSCインデックスを最速化せよ。
- **Zero-Friction Instant Action (即投稿ファースト)**: ランディング直後にスプラッシュ画面や説明モーダルを一切出さず、初期テンプレート適用済みのエディタ兼プレビューを即座に操作・SNS投稿（LINE / X / クリップボード）できる導線を最優先せよ。
- **Zero-Blocking Main Thread**: 形態素解析・画像エンコード・文字列圧縮は `Dedicated Web Worker` へオフロードし、Core Web Vitals（LCP 1.2秒以下 / INP 50ms以下 / CLS 0.00）のオールグリーンを死守せよ。
- **Zero-Trust Privacy & \$0 Stateless**: 外部トラッキング・Cookie・APIキーのハードコードを完全禁止し、ランタイム維持費・DB接続費を完全0円（クライアント完結＋ビルド時静的Baking）に固定せよ。
- **Zero-GUI & CLI-Only**: GUI操作の指示は一切禁止。全工程を非対話CLIで完結させよ。

## 2. Web開発・SEO・即投稿品質ティア表 (Engineering Tier Matrix)

| 評価軸 | Tier S (必須基準・即採用) | Tier A (条件付許容) | Tier F (禁止・即リファクタ) |
| :--- | :--- | :--- | :--- |
| **ファイル粒度** | 1ファイル **300 LOC以下**・単一責務 (SRP) | 301〜400 LOC (分割計画付) | 400 LOC超 / 肥大化コンポーネント |
| **SEO・クローラー性** | 静的HTML出力 + JSON-LD + `sitemap.xml`自動生成 | メタタグ動的更新のみ | 空の `<div id="root">` のみ / `noindex`誤設定 |
| **即投稿導線 (UX)** | **初期表示から1〜2タップ（入力ゼロ可）でLINE/X投稿** | 3〜4ステップ要するウィザード | ログイン強制 / チュートリアルモーダル遮断 |
| **循環的複雑度** | **10以下** (早期リターン・ガード節の徹底) | 11〜15 (純粋関数に隔離) | 16以上 / 4重以上のネスト |
| **パフォーマンス** | 初期JS **80KB以下**・`Brotli`圧縮・CLS `0.00` | 初期JS 81〜150KB | 初期一括バンドル・未解放 `Blob URL` リーク |
| **自動化・実行** | 非対話CLI完結 (`bash`/`npm`/`npx`)・GUI指示ゼロ | 事前隔離された `[Human Boundary]` | ブラウザやダッシュボードのGUIクリック指示 |
