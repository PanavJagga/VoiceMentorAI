-- Add signupMethod column to Users table
ALTER TABLE "Users" 
ADD COLUMN IF NOT EXISTS "signupMethod" TEXT DEFAULT 'google';

-- Update existing users to have 'google' as signup method (since they were likely Google users)
UPDATE "Users" 
SET "signupMethod" = 'google' 
WHERE "signupMethod" IS NULL;

-- For users without name or picture, they are likely email signups
UPDATE "Users" 
SET "signupMethod" = 'email' 
WHERE ("name" IS NULL OR "name" = '') AND ("picture" IS NULL OR "picture" = '');
