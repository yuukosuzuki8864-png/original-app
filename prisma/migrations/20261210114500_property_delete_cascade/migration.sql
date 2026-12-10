-- 物件削除時に紐づく収入・支出も削除する

ALTER TABLE "income" DROP CONSTRAINT "income_物件ID_fkey";
ALTER TABLE "payment" DROP CONSTRAINT "payment_物件ID_fkey";

ALTER TABLE "income" ADD CONSTRAINT "income_物件ID_fkey" FOREIGN KEY ("物件ID") REFERENCES "property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payment" ADD CONSTRAINT "payment_物件ID_fkey" FOREIGN KEY ("物件ID") REFERENCES "property"("id") ON DELETE CASCADE ON UPDATE CASCADE;