-- Booking eslatmalari uchun: 3 soat va 1 soat oldin xabar yuborilganligini belgilash
-- alarm3=1: 3 soat oldin eslatma yuborilgan; alarm1=1: 1 soat oldin eslatma yuborilgan
ALTER TABLE BOOKING ADD COLUMN IF NOT EXISTS alarm1 integer DEFAULT 0 NOT NULL;
ALTER TABLE BOOKING ADD COLUMN IF NOT EXISTS alarm3 integer DEFAULT 0 NOT NULL;
