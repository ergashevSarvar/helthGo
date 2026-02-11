-- Company details uchun bank karta raqami ustuni
ALTER TABLE company_details ADD COLUMN IF NOT EXISTS bank_card_number varchar(255);
