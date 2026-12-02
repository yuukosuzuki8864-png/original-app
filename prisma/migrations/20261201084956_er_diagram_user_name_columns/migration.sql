-- ER図: property / income / payment に「ユーザー名」列を追加（既存行は profiles から補完）

ALTER TABLE "property" ADD COLUMN "ユーザー名" TEXT;
ALTER TABLE "income" ADD COLUMN "ユーザー名" TEXT;
ALTER TABLE "payment" ADD COLUMN "ユーザー名" TEXT;

UPDATE "property" AS p
SET "ユーザー名" = pr."ユーザー名"
FROM "profiles" AS pr
WHERE p."userId" = pr."userId";

UPDATE "income" AS i
SET "ユーザー名" = pr."ユーザー名"
FROM "profiles" AS pr
WHERE i."userId" = pr."userId";

UPDATE "payment" AS pay
SET "ユーザー名" = pr."ユーザー名"
FROM "profiles" AS pr
WHERE pay."userId" = pr."userId";

UPDATE "property" SET "ユーザー名" = '未設定' WHERE "ユーザー名" IS NULL;
UPDATE "income" SET "ユーザー名" = '未設定' WHERE "ユーザー名" IS NULL;
UPDATE "payment" SET "ユーザー名" = '未設定' WHERE "ユーザー名" IS NULL;

ALTER TABLE "property" ALTER COLUMN "ユーザー名" SET NOT NULL;
ALTER TABLE "income" ALTER COLUMN "ユーザー名" SET NOT NULL;
ALTER TABLE "payment" ALTER COLUMN "ユーザー名" SET NOT NULL;

CREATE INDEX "income_ユーザー名_idx" ON "income"("ユーザー名");
CREATE INDEX "payment_ユーザー名_idx" ON "payment"("ユーザー名");