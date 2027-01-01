# デプロイ人手作業ガイド（Cloudflare Pages・独自ドメイン・Search Console）

この手順書は、「こころレター」を Cloudflare Pages へ移行・公開するにあたり、**人間によるアカウント操作・契約・DNS 設定が不可欠な作業のみ**をまとめたものです。  
ビルド・CSP 同期検証・静的配信設定（`public/_headers` / `wrangler.toml`）はリポジトリ側で自動化済みのため、以下の手順を上から順に実施してください。

> **セキュリティ注意**: このファイルやリポジトリ内には、実際の API トークン・アカウント ID・個人情報・パスワード等を絶対に書き込まないでください。

---

## 1. Cloudflare アカウント作成と Cloudflare Pages プロジェクト作成

1. [Cloudflare 公式サイト](https://dash.cloudflare.com/sign-up) にアクセスし、メールアドレスとパスワードで無料アカウントを作成します。
2. 登録メールアドレス宛に届く確認メールのリンクをクリックして認証を完了します。
3. ダッシュボード左メニューから **Workers & Pages** → **Create** → **Pages** タブを開きます。
4. **Connect to Git**（GitHub 連携）または **Direct Upload** を選択し、プロジェクト名を `kokoro-letter`（`wrangler.toml` の `name` と一致）で作成します。
   - GitHub Actions から `wrangler pages deploy` で自動デプロイする場合は、Direct Upload で空のプロジェクト枠を作成するか、初回デプロイ時に自動作成させることができます。
5. 初回公開後、`https://kokoro-letter.pages.dev`（または割り当てられた `*.pages.dev` URL）でトップページが開くことを確認します。

---

## 2. Cloudflare API トークン作成と GitHub Secrets への登録

GitHub Actions から Cloudflare Pages へ自動デプロイするために、以下の 2 つのシークレットを GitHub リポジトリへ登録します。

### 2-1. Cloudflare Account ID の確認
1. Cloudflare ダッシュボードにログインします。
2. **Workers & Pages** 画面の右サイドバー（または URL バーの `dash.cloudflare.com/<ACCOUNT_ID>/...`）に表示されている **Account ID** をコピーします。

### 2-2. Cloudflare API Token の作成
1. Cloudflare ダッシュボード右上のプロフィールアイコン → **My Profile** → **API Tokens** → **Create Token** を開きます。
2. **Create Custom Token**（カスタムトークン作成）を選び、以下のように設定します。
   - **Token name**: `github-actions-kokoro-letter-pages`（任意）
   - **Permissions**:
     - `Account` → `Cloudflare Pages` → `Edit`
   - **Account Resources**:
     - `Include` → 対象アカウントを選択
3. **Continue to summary** → **Create Token** をクリックし、表示されたトークン文字列をコピーします（**この画面を閉じると再表示できません**）。

### 2-3. GitHub Secrets への登録
1. GitHub で本リポジトリを開き、**Settings** → **Secrets and variables** → **Actions** を開きます。
2. **New repository secret** をクリックし、以下の 2 件を登録します。

| Name（シークレット名） | Secret（値） |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | 手順 2-2 で作成した API トークン |
| `CLOUDFLARE_ACCOUNT_ID` | 手順 2-1 で確認した Account ID |

---

## 3. 短い独自ドメイン取得・Cloudflare DNS 設定・HTTPS / HSTS 有効化

LINE 等で共有する手紙 URL を短く保つため、短い独自ドメイン（例: `https://<YOUR_DOMAIN>`）を割り当てます。

### 3-1. ドメイン取得と Cloudflare への追加
1. Cloudflare Registrar または任意のドメイン登録業者（お名前.com、ムームードメイン、Porkbun 等）で短い独自ドメインを取得します。
2. 他社レジストラで取得した場合は、Cloudflare ダッシュボードの **Add a site** から取得ドメインを登録し、Free プランを選択します。
3. Cloudflare が提示する 2 つのネームサーバー（`*.ns.cloudflare.com`）を、取得元レジストラのネームサーバー設定画面へ登録し、ステータスが **Active** になるまで待ちます（数分〜最大 24 時間）。

### 3-2. Cloudflare Pages へのカスタムドメイン紐付け
1. Cloudflare ダッシュボード → **Workers & Pages** → `kokoro-letter` → **Custom domains** タブを開きます。
2. **Set up a custom domain** をクリックし、取得したドメイン（例: `<YOUR_DOMAIN>`）を入力して続行します。
3. Cloudflare が DNS レコード（CNAME）を自動作成・検証し、SSL/TLS 証明書が自動発行されステータスが **Active** になることを確認します。

### 3-3. HTTPS 強制と HSTS の有効化
1. Cloudflare ダッシュボードで対象ドメインの **SSL/TLS** → **Overview** を開き、暗号化モードが **Full (strict)** になっていることを確認します。
2. **SSL/TLS** → **Edge Certificates** を開き、以下を有効にします。
   - **Always Use HTTPS**: ON
   - **Automatic HTTPS Rewrites**: ON
   - **HTTP Strict Transport Security (HSTS)**: Enable HSTS をクリックし、まずは短めの `Max-Age`（例: 1 か月）で動作確認後、問題なければ `6 months` 以上＋ `Include subdomains`（必要な場合）を設定します。

---

## 4. `VITE_SITE_URL` と `VITE_BASE_PATH=/` 切替による短縮 URL 移行

GitHub Pages のサブパス配信（`/kokoro-letter/`）から、独自ドメインのルート配信（`/`）へ切り替えます。

1. GitHub リポジトリの **Settings** → **Secrets and variables** → **Actions** → **Variables** タブ（または Cloudflare Pages の **Settings** → **Environment variables**）を開きます。
2. 以下の環境変数を設定します（末尾スラッシュなし／ありに注意）。

| 変数名 | 設定値 | 備考 |
| --- | --- | --- |
| `VITE_SITE_URL` | `https://<YOUR_DOMAIN>` | 末尾に `/` を付けない |
| `VITE_BASE_PATH` | `/` | ルート配信にするためのベースパス |

3. 設定後、GitHub Actions のデプロイワークフローを再実行（または `main` ブランチへプッシュ）してビルド・デプロイします。
4. ブラウザで `https://<YOUR_DOMAIN>/` を開き、以下を目視確認します。
   - OGP / canonical URL / `https://<YOUR_DOMAIN>/sitemap.xml` が新しいドメインになっていること
   - LINE 共有・X 共有ボタンで生成される URL が `https://<YOUR_DOMAIN>/#d=...` の短い形式になっていること
   - デベロッパーツールの Network タブで `Content-Security-Policy` 等のレスポンスヘッダーが付与されていること

---

## 5. Google Search Console の所有権確認と `sitemap.xml` 送信

1. [Google Search Console](https://search.google.com/search-console) に Google アカウントでログインします。
2. 左上のプロパティ選択メニュー → **プロパティを追加** をクリックします。
3. **ドメイン** プロパティ（推奨）を選択し、`<YOUR_DOMAIN>` を入力して続行します。
4. 表示された TXT レコード（`google-site-verification=...`）をコピーします。
5. Cloudflare ダッシュボード → 対象ドメイン → **DNS** → **Records** → **Add record** で以下を追加します。
   - **Type**: `TXT`
   - **Name**: `@`
   - **Content**: コピーした `google-site-verification=...` 文字列
   - **TTL**: Auto
6. 数分後、Google Search Console の画面に戻って **確認** をクリックし、所有権確認を完了します。
7. 左メニューの **サイトマップ** を開き、「新しいサイトマップの追加」に `sitemap.xml`（フル URL: `https://<YOUR_DOMAIN>/sitemap.xml`）を入力して **送信** をクリックします。
8. ステータスが **成功しました** と表示されることを確認します。
