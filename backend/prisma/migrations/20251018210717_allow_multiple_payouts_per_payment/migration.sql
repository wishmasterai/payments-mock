-- DropIndex
DROP INDEX "public"."PayoutItem_paymentId_key";

-- CreateIndex
CREATE INDEX "PayoutItem_paymentId_idx" ON "PayoutItem"("paymentId");
