# アプリ仕様・設計書

[README](../README.md) に開発の背景・デモ URL・工夫した点・トラブルシューティングをまとめています。本書は、画面構成・技術選定・認証とデータ設計など、実装の全体像を面接やコードレビューでたどりやすい形に整理したものです。

---

## 1. プロダクト概要

| 項目 | 内容 |
| --- | --- |
| アプリ名 | HOME（物件管理アプリ） |
| 想定ユーザー | 賃貸物件を複数持つ個人オーナー |
| 提供価値 | 物件・収入・支出を一か所で管理し、月次収支をすぐ確認できる |
| UI | Figma で作成したモックに沿ったレイアウト・カテゴリー（レスポンシブ対応） |
| データモデル | ER 図に基づく PostgreSQL スキーマ（[`docs/assets/er-diagram.png`](assets/er-diagram.png)） |

### 要件定義（要約）

| 項目 | 内容 |
| --- | --- |
| **課題** | 物件・収入・支出がバラバラで、月次の収支把握に手間がかかる |
| **目的** | 入出金と物件情報を一元管理し、ホームで月次サマリーを表示する |
| **差別化・拡張** | 自前セッション認証、Prisma による型安全な CRUD、OpenAI 連携の AI アドバイザー（キー未設定時はルールベースにフォールバック） |

---

## 2. 画面構成

```mermaid
flowchart LR
  H[ホーム] --> P[物件管理]
  H --> I[収入]
  H --> E[支出]
```

| 画面 | パス | 役割 |
| --- | --- | --- |
| ログイン | `/signin` | メール・パスワードでログイン |
| 新規登録 | `/signup` | アカウント作成後、ホームへ |
| ホーム | `/` | ウェルカム、月次収支、AI アドバイザー、物件プレビュー |
| 物件管理 | `/properties` | 一覧・新規登録・編集・削除 |
| 収入 | `/income` | 一覧・登録・編集・削除 |
| 支出 | `/expenses` | 一覧・登録・編集・削除 |
| マイページ | `/mypage` | プロフィール、パスワード変更、ログアウト |
| パスワード再設定 | `/forgot-password` ・ `/reset-password` | リセットメール相当のフロー（トークン検証） |

**レスポンシブ**

| 画面幅 | ナビゲーション |
| --- | --- |
| PC（`lg` 以上） | 左サイドバー（248px） |
| スマホ | 画面上部ヘッダー + 画面下タブバー |

### 物件・収入・支出（CRUD パス）

| 対象 | 一覧 | 新規 | 編集 | 削除 |
| --- | --- | --- | --- | --- |
| 物件 | `/properties` | `/properties/new` | `/properties/[id]/edit` | 編集画面から |
| 収入 | `/income` | 一覧から追加 | `/income/[id]/edit` | 一覧または編集画面から |
| 支出 | `/expenses` | 一覧から追加 | `/expenses/[id]/edit` | 一覧または編集画面から |

---

## 3. 技術スタック

| レイヤー | 技術 | 採用理由（要約） |
| --- | --- | --- |
| フレームワーク | Next.js 16（App Router）+ React 19 + TypeScript | サーバー／クライアントの役割分離と型安全なフルスタック |
| スタイル | Tailwind CSS 4 | デザインの色・余白をコードで再現しやすい |
| DB | PostgreSQL（Supabase ホスティング） | リレーションを活かした物件・収支モデル |
| ORM | Prisma 7 + `@prisma/adapter-pg` | スキーマ駆動・マイグレーション・型付きクエリ（**アプリからは Prisma のみ**） |
| 認証 | 自前セッション + bcrypt | Cookie にセッション ID のみ保持し、DB で有効期限を照合 |
| AI | Vercel AI SDK / OpenAI | 登録済み収支・物件をコンテキストにした対話 |
| PWA | Serwist（`@serwist/next`） | 本番ビルドで Service Worker を生成 |
| ホスティング | Vercel | デモ環境・Cron 連携 |
| アイコン | lucide-react | ナビゲーション用アイコン |

---

## 4. 認証とデータ分離

本番デモで直面した不具合（Cookie 名の変更やミドルウェアの判定粒度）を踏まえ、**二段階**でログイン状態を扱います。

```mermaid
sequenceDiagram
  participant B as ブラウザ
  participant M as middleware（Edge）
  participant S as Server（Prisma）
  B->>M: 保護パスへアクセス
  alt session_id Cookie なし
    M->>B: /signin へリダイレクト
  else Cookie あり
    M->>B: 通過
    B->>S: ページ／Server Action
    S->>S: getSessionUserId() で session テーブル照合
    alt 有効
      S->>S: userId で CRUD
    else 無効
      S->>B: 未ログイン扱い（リダイレクト等）
    end
  end
```

| 項目 | 内容 |
| --- | --- |
| Cookie 名 | `session_id`（値は `session` テーブルの UUID。**ユーザー ID は載せない**） |
| ミドルウェア | Cookie の**有無のみ**で未ログイン時のルート遮断（Edge では Prisma を使わない） |
| サーバー側 | `getSessionUserId()` で DB 照合・期限切れセッション削除。データ操作は `getCurrentUserId()` |
| ゲスト画面 | `/signin`・`/signup` はページ側でも DB 照合し、無効 Cookie 残存時にサインインへ戻れるようにする |
| API | `middleware` の matcher から `api` を除外し、各 Route Handler で `getSessionUserId()` を必須化 |

未ログインではダッシュボード配下に入れず、全 CRUD はログイン中ユーザーの `userId` でスコープします。

---

## 5. 主な API

| メソッド | パス | 用途 | 認証 |
| --- | --- | --- | --- |
| `POST` | `/api/ai/advisor` | AI アドバイザー（OpenAI またはルールベース） | ログイン必須 |
| `GET` | `/api/cron/reset-demo` | デモユーザーの物件・収支データを日次リセット（Vercel Cron） | `Authorization: Bearer ${CRON_SECRET}` |


### AI アドバイザー

| 項目 | 内容 |
| --- | --- |
| 連携 | `OPENAI_API_KEY` 設定時は Vercel AI SDK 経由で LLM が回答（登録済みの収支・物件をコンテキストに含める） |
| 補助 | 週間不動産ニュースなど一部質問は専用ロジック（外部取得） |
| フォールバック | キー未設定・API 失敗時は、登録データに基づくルールベース回答（画面上に理由を注記） |


### 物件ごとの月別収支

| `GET` | `/api/properties/{id}/monthly-summary?year=2026` | 物件ごとの月別収支（1年分） | ログイン必須 |

```
GET /api/properties/{id}/monthly-summary?year=2026

200 OK
{
  "propertyId": "28",
  "propertyName": "ハイツ１",
  "year": 2026,
  "months": [
    { "month": "2026-01", "income": 70000, "expense": 60000, "balance": 10000 },
    …（12か月分。データのない月も 0 で返す）
  ],
  "total": { "income": 840000, "expense": 720000, "balance": 120000 }
}

401 ログインしていない
404 物件が存在しない、または他のユーザーの物件
400 year が数値でない、または範囲外（2000〜2100 以外）
```

---

## 6. リポジトリ構成

```
original-app/
├── prisma/
│   ├── schema.prisma      … ER 図を反映したテーブル定義
│   ├── migrations/        … DB 変更履歴
│   └── seed.ts            … デモデータ投入
├── generated/prisma/      … prisma generate の出力（自動生成）
├── src/
│   ├── app/
│   │   ├── (dashboard)/   … 共通レイアウト付き画面群
│   │   ├── (auth)/        … サインイン・サインアップ等
│   │   ├── api/           … AI アドバイザー・Cron など
│   │   ├── layout.tsx     … ルートレイアウト・フォント・ PWA メタ
│   │   └── manifest.ts    … PWA マニフェスト
│   ├── components/        … UI 部品
│   ├── lib/
│   │   ├── auth/          … セッション・Server Actions
│   │   └── prisma.ts      … DB クライアント
│   └── middleware.ts      … ルート保護（第 1 段階）
├── public/                … 画像・SW・静的ファイル
├── docs/                  … 本書・ ER 図
└── prisma7.config.ts      … Prisma CLI 用接続設定
```

環境変数は `.env`（`.env.example` をテンプレート）。秘密情報はリポジトリに含めません。

---

## 7. データベース（概要）

主要エンティティは ER 図のとおりです。アプリコード上の Prisma モデル名と対応関係の例:

| 概念 | Prisma モデル | 備考 |
| --- | --- | --- |
| ユーザー | `User` | メール・bcrypt ハッシュ |
| セッション | `Session` | Cookie と 1:1 で照合 |
| プロフィール | `Profile` | 表示名など |
| 物件 | `Property` | 種別は `Category` と関連 |
| 収入 | `Income` | 対象月・カテゴリー |
| 支出 | `Payment` | 対象月・カテゴリー（画面表記は「支出」） |

編集用 ER ソース: [`docs/assets/er-diagram.dio`](assets/er-diagram.dio)

---

## 8. 開発時の補足（オプション）

個人開発において、スタック前提（Prisma のみ DB アクセス・自前認証など）を `.cursor/rules` に明示し、実装の一貫性を保ちました。MCP（Figma・Supabase read-only・GitHub）はデザイン照合やスキーマ確認に利用しています。詳細は `.cursor/rules/original-app.mdc` を参照してください。

---

## 参照

- デモ環境・ログイン情報: [README](../README.md#デモ環境本番)
- ER 図: [`docs/assets/er-diagram.png`](assets/er-diagram.png)