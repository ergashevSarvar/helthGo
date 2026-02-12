ALTER TABLE booking
    ADD COLUMN IF NOT EXISTS survey_sent INTEGER DEFAULT 0;

UPDATE booking
SET survey_sent = 0
WHERE survey_sent IS NULL;

ALTER TABLE booking
    ALTER COLUMN survey_sent SET DEFAULT 0;

CREATE TABLE IF NOT EXISTS booking_survey
(
    id          VARCHAR(50) PRIMARY KEY,
    patient_id  VARCHAR(50) NOT NULL,
    book_id     VARCHAR(50) NOT NULL UNIQUE,
    accepted    INTEGER     NOT NULL DEFAULT 0,
    description TEXT,
    insuser     VARCHAR(50),
    upduser     VARCHAR(50),
    instime     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updtime     TIMESTAMP,
    isdeleted   INTEGER   DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_booking_survey_patient_id ON booking_survey (patient_id);
CREATE INDEX IF NOT EXISTS idx_booking_survey_book_id ON booking_survey (book_id);
