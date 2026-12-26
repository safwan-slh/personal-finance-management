-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "idempotency_key" VARCHAR(128);

-- AlterTable
ALTER TABLE "transfers" ADD COLUMN     "idempotency_key" VARCHAR(128);

-- CreateIndex
CREATE UNIQUE INDEX "transactions_user_id_idempotency_key_key" ON "transactions"("user_id", "idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "transfers_user_id_idempotency_key_key" ON "transfers"("user_id", "idempotency_key");
