# 物件管理アプリ HOME

FigmaデザインとER図に基づく、**Next.js + TypeScript + Tailwind CSS + Supabase (PostgreSQL) + Prisma** の物件・収支管理アプリです。

## 要件定義

| 項目             | 内容                                                                    |
| ---------------- | ----------------------------------------------------------------------- |
| **対象ユーザー** | 賃貸物件を複数持つ個人オーナー                                          |
| **課題**         | 物件・収入・支出がバラバラで、月次の収支把握に手間がかかる              |
| **目的**         | 物件情報と入出金を一か所で管理し、月次収支をすぐ確認できるようにする    |
| **独自要素**     | Figma準拠UIに加え、自前認証・Prisma CRUD、OpenAI 連携の AI アドバイザー |

詳細な画面・DB の説明は [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) §1 を参照。

## クイックスタート

| 手順               | コマンド                                      |
| ------------------ | --------------------------------------------- |
| 依存関係           | `npm install`                                 |
| 環境変数           | `.env.example` を `.env` にコピーして値を設定 |
| DBマイグレーション | `npm run db:migrate`                          |
| サンプルデータ     | `npm run db:seed`                             |
| 開発サーバー       | `npm run dev`                                 |

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## デモ環境（本番）

| 項目         | 内容                                                    |
| ------------ | ------------------------------------------------------- |
| **デモ URL** | https://original-app-dev-1aff.vercel.app                |
| **ログイン** | `owner@example.com` / `demo`                            |
| **DB**       | Supabase（Vercel の `DATABASE_URL` と同じプロジェクト） |

### 3つの要素の関係

```text
GitHub (main) ──デプロイ──► Vercel (Next.js)
                              │
                              │ DATABASE_URL / DIRECT_URL
                              ▼
                         Supabase (PostgreSQL)
                              ▲
                              │ npm run db:seed（ローカルから接続）
                         開発マシン (.env)
```

- **Vercel** … アプリの HTTPS 公開先。環境変数は Dashboard → **Settings → Environment Variables**（Production）。
- **Supabase** … 本番データ。アプリは Prisma 経由でここに読み書きする。
- **`npm run db:seed`** … `prisma/seed.ts` を実行。**`.env` の `DATABASE_URL` 先**にデータを入れる。本番に入れたいときは Vercel Production の `DATABASE_URL` を一時的にローカル `.env` に合わせてから実行する。

> **注意:** シードは関連テーブルを**全削除してから**デモデータを入れ直します。本番で他ユーザーのデータがある場合は消えます。

### 本番 DB にデモデータを入れる手順

1. Vercel → プロジェクト **original-app** → **Settings → Environment Variables** で Production の `DATABASE_URL` をコピー
2. ローカルの `.env` の `DATABASE_URL` / `DIRECT_URL` をその値に合わせる（作業後は元に戻す）
3. マイグレーション未適用なら `npx prisma migrate deploy`
4. `npm run db:seed`
5. デモ URL でログインし、ホームの月次収支・物件／収入／支出一覧にデータがあることを確認

### デモ URL を「誰でも」開けるようにする（Deployment Protection）

**Settings → Deployment Protection** で触るのは、基本的に一番上の **Vercel Authentication** だけで十分です（Hobby では Password Protection は Pro 専用のためグレーアウトします）。

| 画面の項目                               | 公開デモ用に選ぶ？         | 理由                                                        |
| ---------------------------------------- | -------------------------- | ----------------------------------------------------------- |
| **Vercel Authentication** のトグル       | **ここを操作する**         | ON のままだと未ログイン訪問者が Vercel ログインに飛ばされる |
| 直下のドロップダウン（保護範囲）         | 状況で切り替え             | 下記「パターン A / B」                                      |
| Password Protection                      | 選ばない（Hobby では不可） | 有料プラン機能                                              |
| Trusted IPs / Trusted Sources            | 選ばない                   | 社内 IP や CI 向け。公開デモには不要                        |
| Shareable Links                          | 通常は使わない             | デプロイごとの一時リンク。README の固定 URL 向きではない    |
| Deployment Protection Exceptions         | 通常は使わない             | **プレビュー用ドメイン**を保護から外す用途                  |
| OPTIONS Allowlist / Protected Sourcemaps | 触らない                   | CORS・ソースマップ用。サイト公開とは無関係                  |

**パターン A（提出・ポートフォリオ向け・おすすめ）**

1. **Vercel Authentication** の **Enabled for Standard Protection** を **OFF**
2. **Save**
3. シークレット窓で `https://original-app-dev-1aff.vercel.app/signin` を開き、**HOME のログイン画面**が出れば OK

→ 本番 URL もプレビューも誰でも見られます（作業中の PR プレビューも公開される点だけ注意）。

**パターン B（本番だけ公開・プレビューは守りたい）**

1. トグルは **ON** のまま
2. ドロップダウンを **All Deployments** ではなく **Standard Protection** にする（[Vercel の説明](https://vercel.com/docs/deployment-protection): 本番ドメインは公開、プレビュー系 URL は保護）
3. **Save** 後、シークレット窓で本番 URL を確認

それでも本番 URL が Vercel ログインになる場合は、チーム既定が **All Deployments** になっていることがあるため、**パターン A（トグル OFF）** にすると確実です。

チーム内だけ見せるなら現状（トグル ON）のままで構いません。

### 受け入れチェック（自分用）

- [x] デモ URL がログイン画面（HOME）を表示する
- [x] `owner@example.com` / `demo` でログインできる
- [x] ホームに月次収支・物件プレビューが表示される
- [x] `/properties` `/income` `/expenses` を一通り開け、登録・編集・削除ができる

## ドキュメント

初学者向けの詳細説明（図・表多め）は [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) を参照してください。

### AI駆動開発（Cursor / Claude Code）

| 種別                       | 場所                             | 内容                                      |
| -------------------------- | -------------------------------- | ----------------------------------------- |
| **Cursor rules**           | `.cursor/rules/original-app.mdc` | スタック・Prisma のみ DB・認証の前提      |
| **MCP**                    | `.cursor/mcp.json`               | Figma / Supabase（read-only）/ **GitHub** |
| **Claude Code スラッシュ** | `.claude/commands/*.md`          | レビュー用カスタムコマンド（3本）         |

**GitHub MCP の設定（提出時の説明用）**

1. GitHub で [Personal Access Token](https://github.com/settings/tokens)（Classic または fine-grained）を発行し、`repo` 読み取り以上の権限を付与する。
2. Windows のユーザー環境変数に `GITHUB_PAT` を登録する（**リポジトリにコミットしない**）。
3. Cursor を**再起動**し、**Settings → MCP**（または Customize → MCPs）で `github` が緑／有効でツール数が表示されることを確認する（例: github · 28 tools）。
4. リポジトリの接続定義は `.cursor/mcp.json` の `github` ブロック（`Authorization: Bearer ${env:GITHUB_PAT}`）。

アプリの Next.js ランタイムは MCP を使いません。開発時の Cursor / Claude Code 向けの設定です。

## 主な機能

要件定義の「OpenAI 連携の AI アドバイザー」を含め、アプリとして提供している機能の概要です（画面名の列挙だけにしない）。

### 認証・アカウント

| 機能                                              | パス（例）                              |
| ------------------------------------------------- | --------------------------------------- |
| ログイン                                          | `/signin`                               |
| 新規登録                                          | `/signup`                               |
| ログアウト・プロフィール・パスワード変更          | `/mypage`                               |
| パスワード再設定（リクエスト / トークンで再設定） | `/forgot-password` ・ `/reset-password` |

未ログインではダッシュボード配下に入れず、データ操作はログイン中ユーザーの `userId` で分離します。

### 物件・収入・支出（CRUD）

| 対象 | 一覧          | 新規登録          | 編集                    | 削除                   |
| ---- | ------------- | ----------------- | ----------------------- | ---------------------- |
| 物件 | `/properties` | `/properties/new` | `/properties/[id]/edit` | 編集画面から           |
| 収入 | `/income`     | 一覧から追加      | `/income/[id]/edit`     | 一覧または編集画面から |
| 支出 | `/expenses`   | 一覧から追加      | `/expenses/[id]/edit`   | 一覧または編集画面から |

### ホーム・その他 UI

- ホーム（`/`）: Figma 準拠の月次収支サマリー・物件プレビュー・AI アドバイザー
- レスポンシブ: PC は左サイドバー、スマホは上部ヘッダー + 下部タブ
- PWA: 本番ビルド時に Service Worker（Serwist）を生成

### AI アドバイザー（ホーム・ベータ）

| 項目               | 内容                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **要件との対応**   | 要件定義の **OpenAI 連携**。`OPENAI_API_KEY` 設定時は Vercel AI SDK 経由で LLM が回答（登録済みの収支・物件データをコンテキストに含める） |
| **補助**           | 週間不動産ニュースなど一部質問は専用ロジック（外部取得）                                                                                  |
| **フォールバック** | キー未設定・API 失敗時のみ、登録データに基づくルールベースの簡易回答（画面上に理由を注記）                                                |

環境変数: `OPENAI_API_KEY`（任意だが LLM 利用には必要）、`OPENAI_MODEL`（省略時 `gpt-4o-mini`）。詳細は [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) §7。

## 参照リンク

- [Figma デザイン](https://www.figma.com/design/O0mixcM4plkYZJ21Ca47ab/)
- Supabase REST: `https://uhzziedpkamfakqatuuk.supabase.co/rest/v1/`
- ER図: `docs/assets/er-diagram.png`（編集用ソース: `docs/assets/er-diagram.dio`）
