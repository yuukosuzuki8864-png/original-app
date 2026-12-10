-- income / payment を property.id（物件ID）で参照。既存行は物件名+userId で補完。

ALTER TABLE "income" ADD COLUMN "物件ID" BIGINT;
ALTER TABLE "payment" ADD COLUMN "物件ID" BIGINT;

UPDATE "income" AS i
SET "物件ID" = p."id"
FROM "property" AS p
WHERE i."userId" = p."userId" AND i."物件名" = p."物件名";

UPDATE "payment" AS pay
SET "物件ID" = p."id"
FROM "property" AS p
WHERE pay."userId" = p."userId" AND pay."物件名" = p."物件名";

-- マッチしない行があると NOT NULL で失敗する（データ修正後に再実行）
ALTER TABLE "income" ALTER COLUMN "物件ID" SET NOT NULL;
ALTER TABLE "payment" ALTER COLUMN "物件ID" SET NOT NULL;

ALTER TABLE "income" DROP COLUMN "物件名";
ALTER TABLE "payment" DROP COLUMN "物件名";

DROP INDEX IF EXISTS "income_ユーザー名_idx";
DROP INDEX IF EXISTS "payment_ユーザー名_idx";

ALTER TABLE "income" DROP COLUMN "ユーザー名";
ALTER TABLE "payment" DROP COLUMN "ユーザー名";
ALTER TABLE "property" DROP COLUMN "ユーザー名";

-- CreateIndex
CREATE INDEX "income_物件ID_idx" ON "income"("物件ID");
CREATE INDEX "payment_物件ID_idx" ON "payment"("物件ID");

-- AddForeignKey
ALTER TABLE "income" ADD CONSTRAINT "income_物件ID_fkey" FOREIGN KEY ("物件ID") REFERENCES "property"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payment" ADD CONSTRAINT "payment_物件ID_fkey" FOREIGN KEY ("物件ID") REFERENCES "property"("id") ON DELETE RESTRICT ON UPDATE CASCADE;