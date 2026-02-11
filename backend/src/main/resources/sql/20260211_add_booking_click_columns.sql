-- Booking uchun Click to'lov ustunlari
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'booking') THEN
        ALTER TABLE booking ADD COLUMN IF NOT EXISTS price_click integer DEFAULT 0 NOT NULL;
        ALTER TABLE booking ADD COLUMN IF NOT EXISTS click_check_file varchar(255);
    END IF;
END
$$;
