-- Migration script to add price_cash and price_card columns to BOOKING table

-- Add price_cash column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'booking' 
        AND column_name = 'price_cash'
    ) THEN
        ALTER TABLE booking ADD COLUMN price_cash INTEGER NOT NULL DEFAULT 0;
    END IF;
END $$;

-- Add price_card column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'booking' 
        AND column_name = 'price_card'
    ) THEN
        ALTER TABLE booking ADD COLUMN price_card INTEGER NOT NULL DEFAULT 0;
    END IF;
END $$;

