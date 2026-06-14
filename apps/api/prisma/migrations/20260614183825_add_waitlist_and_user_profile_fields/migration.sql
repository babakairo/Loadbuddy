-- AlterTable
ALTER TABLE "users" ADD COLUMN     "business_type" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "primary_route" TEXT,
ADD COLUMN     "vehicle_count" TEXT,
ADD COLUMN     "whatsapp" TEXT;

-- CreateTable
CREATE TABLE "waitlist_entries" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "business_type" TEXT NOT NULL,
    "vehicle_count" TEXT,
    "primary_route" TEXT,
    "converted_at" TIMESTAMP(3),
    "converted_user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waitlist_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_entries_whatsapp_key" ON "waitlist_entries"("whatsapp");

-- CreateIndex
CREATE INDEX "waitlist_entries_role_idx" ON "waitlist_entries"("role");

-- CreateIndex
CREATE INDEX "waitlist_entries_city_idx" ON "waitlist_entries"("city");

-- CreateIndex
CREATE INDEX "waitlist_entries_created_at_idx" ON "waitlist_entries"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_whatsapp_key" ON "users"("whatsapp");

