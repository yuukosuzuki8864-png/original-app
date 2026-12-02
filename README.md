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