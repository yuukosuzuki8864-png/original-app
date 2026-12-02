-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "メールアドレス" TEXT NOT NULL,
    "ハッシュ化されたパスワード" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "ユーザー名" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category" (
    "id" BIGSERIAL NOT NULL,
    "カテゴリー名" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "structure" (
    "id" BIGSERIAL NOT NULL,
    "構造名" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "structure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property" (
    "id" BIGSERIAL NOT NULL,
    "userId" UUID NOT NULL,
    "カテゴリーID" BIGINT NOT NULL,
    "構造ID" BIGINT NOT NULL,
    "物件名" TEXT NOT NULL,
    "住所" TEXT NOT NULL,
    "月収" INTEGER NOT NULL,
    "部屋数" INTEGER,
    "郵便番号" TEXT,
    "面積" DOUBLE PRECISION,
    "築年数" INTEGER,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "income_category" (
    "id" BIGSERIAL NOT NULL,
    "収入名" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "income_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "income" (
    "id" BIGSERIAL NOT NULL,
    "userId" UUID NOT NULL,
    "収入カテゴリーID" BIGINT NOT NULL,
    "収入" INTEGER NOT NULL,
    "物件名" TEXT NOT NULL,
    "対象月" DATE NOT NULL,
    "入金日" DATE NOT NULL,
    "メモ" TEXT,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "income_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_category" (
    "id" BIGSERIAL NOT NULL,
    "収入名" TEXT NOT NULL,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment" (
    "id" BIGSERIAL NOT NULL,
    "userId" UUID NOT NULL,
    "支出カテゴリーID" BIGINT NOT NULL,
    "支出" INTEGER NOT NULL,
    "物件名" TEXT NOT NULL,
    "対象月" DATE NOT NULL,
    "出金日" DATE NOT NULL,
    "支払先" TEXT,
    "メモ" TEXT,
    "作成日時" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "更新日時" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_メールアドレス_key" ON "user"("メールアドレス");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_userId_key" ON "profiles"("userId");

-- CreateIndex
CREATE INDEX "property_userId_idx" ON "property"("userId");

-- CreateIndex
CREATE INDEX "income_userId_idx" ON "income"("userId");

-- CreateIndex
CREATE INDEX "income_対象月_idx" ON "income"("対象月");

-- CreateIndex
CREATE INDEX "payment_userId_idx" ON "payment"("userId");

-- CreateIndex
CREATE INDEX "payment_対象月_idx" ON "payment"("対象月");

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property" ADD CONSTRAINT "property_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property" ADD CONSTRAINT "property_カテゴリーID_fkey" FOREIGN KEY ("カテゴリーID") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property" ADD CONSTRAINT "property_構造ID_fkey" FOREIGN KEY ("構造ID") REFERENCES "structure"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "income" ADD CONSTRAINT "income_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "income" ADD CONSTRAINT "income_収入カテゴリーID_fkey" FOREIGN KEY ("収入カテゴリーID") REFERENCES "income_category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_支出カテゴリーID_fkey" FOREIGN KEY ("支出カテゴリーID") REFERENCES "payment_category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
