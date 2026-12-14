# 物件管理アプリ HOME — 初学者向けガイド


## 1. アプリの目的

| 項目         | 内容                                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| アプリ名     | HOME（物件管理アプリ）                                                                                                                              |
| 主なユーザー | 賃貸物件を所有するオーナー                                                                                                                          |
| できること   | ログイン／新規登録、物件・収入・支出の登録・編集・削除、月次収支の把握、OpenAI 連携の AI アドバイザー（キー未設定時はルールベースにフォールバック） |
| デザイン元   | [Figma「物件管理アプリ」]                                                                   |
| DB設計元     | ER図（`docs/assets/er-diagram.png`）                                                                                                                |

### 画面構成（ナビゲーション）

```mermaid
flowchart LR
  H[ホーム] --> P[物件管理]
  H --> I[収入]
  H --> E[支出]
```

| 画面       | パス          | 役割                                                 |
| ---------- | ------------- | ---------------------------------------------------- |
| ログイン   | `/signin`     | メール・パスワードでログイン                         |
| 新規登録   | `/signup`     | アカウント作成後、ホームへ                           |
| ホーム     | `/`           | ウェルカム、月次収支、AIアドバイザー、物件プレビュー |
| 物件管理   | `/properties` | 一覧・新規登録・編集・削除                           |
| 収入       | `/income`     | 一覧・登録・編集・削除                               |
| 支出       | `/expenses`   | 一覧・登録・編集・削除                               |
| マイページ | `/mypage`     | プロフィール、パスワード変更、ログアウト             |

**レスポンシブ**

| 画面幅       | ナビの見え方                      |
| ------------ | --------------------------------- |
| PC（lg以上） | 左サイドバー（248px）             |
| スマホ       | 画面上部ヘッダー + 画面下タブバー |

---

## 2. 技術スタック一覧

| レイヤー       | 技術                                | 役割                         |
| -------------- | ----------------------------------- | ---------------------------- |
| UI             | React 19 + Next.js 16（App Router） | 画面とルーティング           |
| スタイル       | Tailwind CSS 4                      | Figmaの色・余白を再現        |
| DBアクセス     | Prisma 7 + `@prisma/adapter-pg`     | 型安全なSQL                  |
| ホスティングDB | Supabase（PostgreSQL）              | 本番データ保存               |
| PWA            | Serwist（`@serwist/next`）          | オフラインキャッシュ（本番） |
| アイコン       | lucide-react                        | ナビゲーションアイコン       |

---

## 3. フォルダ構成

```
original-app/
├── prisma/
│   ├── schema.prisma      … ER図を反映したテーブル定義
│   ├── migrations/        … DB変更履歴
│   └── seed.ts            … デモデータ投入
├── generated/prisma/      … prisma generate の出力（自動生成）
├── src/
│   ├── app/
│   │   ├── (dashboard)/   … 共通レイアウト付き画面群
│   │   ├── api/           … API（AIアドバイザーなど）
│   │   ├── layout.tsx     … ルートレイアウト・フォント・PWAメタ
│   │   └── manifest.ts    … PWAマニフェスト
│   ├── components/        … UI部品
│   └── lib/               … DB・フォーマット・定数
├── public/                … 画像・SW・静的ファイル
├── docs/                  … このドキュメント
├── prisma7.config.ts      … Prisma CLI 用接続設定
└── .env                   … 秘密情報（Gitに含めない）
```

---

## 4. データベース（ER図）

### テーブル一覧

| テーブル名（物理） | 意味             | 主な列                                              |
| ------------------ | ---------------- | --------------------------------------------------- |
| `user`             | ログインユーザー | メールアドレス、ハッシュ化されたパスワード          |
| `profiles`         | 表示名           | ユーザー名                                          |
| `category`         | 物件種別         | カテゴリー名（アパート／貸家など）                  |
| `structure`        | 建物構造         | 構造名（木造／RCなど）                              |
| `property`         | 物件             | 物件名、住所、想定家賃、部屋数、**ユーザー名** など |
| `income_category`  | 収入区分         | 収入名（家賃など）                                  |
| `income`           | 収入明細         | 収入額、物件名、対象月、入金日、**ユーザー名**      |
| `payment_category` | 支出区分         | 支出名（修繕費など）                                |
| `payment`          | 支出明細         | 支出額、物件名、対象月、支払先、**ユーザー名**      |

> `property` / `income` / `payment` の **ユーザー名** は ER図どおり `profiles.ユーザー名` と同じ値を持ちます（アプリでは `userId` も併用）。

### リレーション（簡略）

```mermaid
erDiagram
  user ||--o| profiles : has
  user ||--o{ property : owns
  user ||--o{ income : records
  user ||--o{ payment : records
  category ||--o{ property : types
  structure ||--o{ property : builds
  income_category ||--o{ income : classifies
  payment_category ||--o{ payment : classifies
```

> 詳細は `docs/assets/er-diagram.png` を参照してください。

### Prisma が果たす役割

| 操作               | コマンド             | 説明                                     |
| ------------------ | -------------------- | ---------------------------------------- |
| スキーマをDBへ反映 | `npm run db:migrate` | `prisma migrate dev`                     |
| クライアント生成   | `prisma generate`    | TypeScript型を `generated/prisma` に出力 |
| サンプルデータ     | `npm run db:seed`    | ハイツ１・ハイツ2 などを投入             |

**接続のポイント（Windows + Supabase）**

| 設定                                                    | 理由                       |
| ------------------------------------------------------- | -------------------------- |
| `DATABASE_URL` に `uselibpqcompat=true&sslmode=require` | pg ドライバと SSL の互換   |
| `Pool` + `ssl: { rejectUnauthorized: false }`           | 実行時（Prisma Adapter）用 |

---

## 5. 環境変数

DB は **Supabase 上の PostgreSQL** ですが、アプリからは **Prisma（`DATABASE_URL`）のみ** 接続します。Supabase JS クライアント用の `NEXT_PUBLIC_SUPABASE_*` は使いません。

| 変数名                       | 必須 | 説明                                                                             |
| ---------------------------- | ---- | -------------------------------------------------------------------------------- |
| `DATABASE_URL`               | ○    | アプリ実行時の Postgres 接続文字列                                               |
| `DIRECT_URL`                 | ○    | Prisma Migrate 用（通常は同じホスト）                                            |
| `OPENAI_API_KEY`             | △    | AIアドバイザーの **OpenAI 連携**（本線）。未設定時はルールベースにフォールバック |
| `OPENAI_MODEL`               | —    | 任意。省略時は `gpt-4o-mini`                                                     |
| `NEXT_PUBLIC_APP_URL`        | —    | 任意。パスワード再設定リンクのベース URL                                         |
| `PASSWORD_RESET_WEBHOOK_URL` | —    | 任意。本番で再設定メールを Webhook 送信する場合                                  |

テンプレート: リポジトリ直下の `.env.example`

**AI駆動開発（Cursor）**: `.cursor/mcp.json`（Figma / Supabase / GitHub MCP）と `.cursor/rules/`。GitHub MCP は環境変数 `GITHUB_PAT` を Cursor 起動前に設定します（アプリの `.env` には不要）。

---

## 6. PWA（プログレッシブ Web アプリ）

| 要素             | ファイル                              | 説明                                          |
| ---------------- | ------------------------------------- | --------------------------------------------- |
| マニフェスト     | `src/app/manifest.ts`                 | 名前・アイコン・テーマ色                      |
| Service Worker   | `src/sw.ts` → ビルド後 `public/sw.js` | 静的アセットのキャッシュ                      |
| 有効化タイミング | **本番ビルド時のみ**                  | 開発中は `disable: NODE_ENV !== "production"` |

**ホーム画面に追加（Chrome）**: メニュー → 「アプリをインストール」

---

## 7. AIアドバイザー（ベータ）

要件定義どおり **OpenAI 連携が本線**です。実装は `src/lib/ai/advisor-answers.ts` と `advisor-llm.ts` です。

| 項目           | 実装                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| UI             | Figma の AI カード（`components/home/ai-advisor.tsx`）                                                               |
| API            | `POST /api/ai/advisor`                                                                                               |
| 本線           | `OPENAI_API_KEY` があるとき **OpenAI（Vercel AI SDK）** で自然文回答。今月の収支・物件別集計などをプロンプトに含める |
| 例外           | 「週間ニュース」系は外部取得の専用処理                                                                               |
| フォールバック | キー未設定・LLM エラー時のみ、キーワードに応じた**ルールベース**（登録データの集計）。回答末尾に理由を注記           |

| 例（LLM 利用時） | ユーザーが自由文で質問 → 登録データに基づく説明・提案 |
| 例（フォールバック） | 「今月の収支を教えて」→ 収入・支出・差額を定型で返答 |

```mermaid
flowchart TD
  A[ユーザーが質問入力] --> B[POST /api/ai/advisor]
  B --> C{週間ニュース系?}
  C -->|はい| N[外部ニュース取得]
  C -->|いいえ| D[OpenAI で回答を試行]
  D -->|成功| G[JSONで回答]
  D -->|キーなし or 失敗| F[ルールベース + 注記]
  N --> G
  F --> G
```

---

## 8. 現在の認証について

| 項目                   | 状態                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------- |
| ER図の `user` テーブル | DBに作成済み                                                                        |
| ログイン画面           | 実装                                                                                |
| データ取得             | ログイン中ユーザーの userId でフィルタ（シードユーザーは owner@example.com / demo） |

本番運用では **Supabase Auth** と `user` / `profiles` を同期する構成への拡張を推奨します。

---

## 9. よく使うコマンド早見表

| やりたいこと             | コマンド          |
| ------------------------ | ----------------- |
| 開発サーバー起動         | `npm run dev`     |
| 型チェック付き本番ビルド | `npm run build`   |
| 本番モード起動           | `npm run start`   |
| Lint                     | `npm run lint`    |
| DBを初期データで埋める   | `npm run db:seed` |

---

## 10. トラブルシューティング

| 症状                    | 確認こと                                                |
| ----------------------- | ------------------------------------------------------- |
| 画面に数字が出ない      | `npm run db:seed` を実行したか                          |
| Prisma接続エラー（SSL） | `.env` の URL パラメータと `lib/prisma.ts` の Pool 設定 |
| PWAが効かない           | `npm run build` → `npm run start` で本番相当を確認      |
| AIが常に定型文のみ      | `.env` に `OPENAI_API_KEY` を設定したか                 |

---

## 11. 次の学習ステップ

1. `src/app/(dashboard)/page.tsx` を開き、どのコンポーネントが並ぶか追う
2. `getDashboardData()` で **今月の収支** がどう計算されるか読む
3. `prisma/schema.prisma` で ER図と列名の対応を確認する
4. Figma と並べて色・余白を `tailwind` クラスで比較する

質問や改善案があれば、Issue やチーム内で共有してください。


| 項目             | 内容                                                                    |
| ---------------- | ----------------------------------------------------------------------- |
| **対象ユーザー** | 賃貸物件を複数持つ個人オーナー                                          |
| **課題**         | 物件・収入・支出がバラバラで、月次の収支把握に手間がかかる              |
| **目的**         | 物件情報と入出金を一か所で管理し、月次収支をすぐ確認できるようにする    |
| **独自要素**     | Figma準拠UIに加え、自前認証・Prisma CRUD、OpenAI 連携の AI アドバイザー |


### AI駆動開発（Cursor / Claude Code）

| 種別                       | 場所                             | 内容                                      |
| -------------------------- | -------------------------------- | ----------------------------------------- |
| **Cursor rules**           | `.cursor/rules/original-app.mdc` | スタック・Prisma のみ DB・認証の前提      |
| **MCP**                    | `.cursor/mcp.json`               | Figma / Supabase（read-only）/ **GitHub** |
| **Claude Code スラッシュ** | `.claude/commands/*.md`          | レビュー用カスタムコマンド（3本）         |

### 認証・アカウント

| 機能                                              | パス          　　　                    |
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


## 参照リンク

- Supabase REST: `https://uhzziedpkamfakqatuuk.supabase.co/rest/v1/`
- ER図: `docs/assets/er-diagram.png`（編集用ソース: `docs/assets/er-diagram.dio`）

## AI 駆動開発（Cursor / Claude Code）

| 種別 | 場所 | 内容 |
| --- | --- | --- |
| **Cursor rules** | `.cursor/rules/original-app.mdc` | スタック・Prisma のみ DB・認証の前提 |
| **MCP** | `.cursor/mcp.json` | Figma / Supabase（read-only）/ GitHub |
| **Claude Code スラッシュ** | `.claude/commands/*.md` | レビュー用カスタムコマンド（3 本） |