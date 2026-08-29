-- Add the column temporarily as optional
ALTER TABLE "users" ADD COLUMN "password_hash" TEXT;

-- Give existing users a password hash
UPDATE "users"
SET
    "password_hash" = '$2b$12$eiWS8jrwXUkao6e0X4m8ROzzz8LEWrXxKyPFp1VIzYgpaZN1.PoY2'
WHERE
    "password_hash" IS NULL;

-- Make the column required
ALTER TABLE "users" ALTER COLUMN "password_hash" SET NOT NULL;