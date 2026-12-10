-- Align DB column names with domain terms (想定家賃 / 支出名).
ALTER TABLE "property" RENAME COLUMN "月収" TO "想定家賃";

ALTER TABLE "payment_category" RENAME COLUMN "収入名" TO "支出名";