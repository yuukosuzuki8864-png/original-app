# 物件管理アプリ HOME

FigmaデザインとER図に基づく、**Next.js + TypeScript + Tailwind CSS + Supabase (PostgreSQL) + Prisma** の物件・収支管理アプリです。

## クイックスタート

| 手順 | コマンド |
|------|----------|
| 依存関係 | `npm install` |
| 環境変数 | `.env.example` を `.env` にコピーして値を設定 |
| DBマイグレーション | `npm run db:migrate` |
| サンプルデータ | `npm run db:seed` |
| 開発サーバー | `npm run dev` |

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## デモ環境（本番）

| 項目 | 内容 |
|------|------|
| **デモ URL** | https://original-app-dev-1aff.vercel.app |
| **ログイン** | `owner@example.com` / `demo` |
| **DB** | Supabase（Vercel の `DATABASE_URL` と同じプロジェクト） |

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

| 画面の項目 | 公開デモ用に選ぶ？ | 理由 |
|------------|-------------------|------|
| **Vercel Authentication** のトグル | **ここを操作する** | ON のままだと未ログイン訪問者が Vercel ログインに飛ばされる |
| 直下のドロップダウン（保護範囲） | 状況で切り替え | 下記「パターン A / B」 |
| Password Protection | 選ばない（Hobby では不可） | 有料プラン機能 |
| Trusted IPs / Trusted Sources | 選ばない | 社内 IP や CI 向け。公開デモには不要 |
| Shareable Links | 通常は使わない | デプロイごとの一時リンク。README の固定 URL 向きではない |
| Deployment Protection Exceptions | 通常は使わない | **プレビュー用ドメイン**を保護から外す用途 |
| OPTIONS Allowlist / Protected Sourcemaps | 触らない | CORS・ソースマップ用。サイト公開とは無関係 |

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

- [ ] デモ URL がログイン画面（HOME）を表示する
- [ ] `owner@example.com` / `demo` でログインできる
- [ ] ホームに月次収支・物件プレビューが表示される
- [ ] `/properties` `/income` `/expenses` を一通り開ける

## ドキュメント

初学者向けの詳細説明（図・表多め）は [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) を参照してください。

## 主な機能

- ホームダッシュボード（Figma準拠の配色・レイアウト）
- 物件一覧 / 収入一覧 / 支出一覧
- AIアドバイザー（ルールベースの簡易回答 + ベータUI）
- レスポンシブ（PC: サイドバー / スマホ: 下部タブ）
- PWA（本番ビルド時に Service Worker を生成）

## 参照リンク

- [Figma デザイン](https://www.figma.com/design/O0mixcM4plkYZJ21Ca47ab/)
- Supabase REST: `https://uhzziedpkamfakqatuuk.supabase.co/rest/v1/`
- ER図: `docs/assets/er-diagram.png`