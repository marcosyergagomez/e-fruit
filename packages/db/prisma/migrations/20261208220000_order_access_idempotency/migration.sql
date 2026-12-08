-- AlterTable
ALTER TABLE "Order" ADD COLUMN "accessToken" TEXT;
ALTER TABLE "Order" ADD COLUMN "idempotencyKey" TEXT;

-- Backfill opaque access tokens for existing orders
UPDATE "Order"
SET "accessToken" = CONCAT('atk_', REPLACE(gen_random_uuid()::text, '-', ''))
WHERE "accessToken" IS NULL;

ALTER TABLE "Order" ALTER COLUMN "accessToken" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Order_accessToken_key" ON "Order"("accessToken");
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
CREATE INDEX "Order_userId_idx" ON "Order"("userId");
CREATE INDEX "Order_guestEmail_idx" ON "Order"("guestEmail");
