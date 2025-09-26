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

-- Add session_number column to Interviews table to track multiple interview sessions
ALTER TABLE "Interviews" 
ADD COLUMN IF NOT EXISTS "session_number" INTEGER DEFAULT 1;

-- Add candidate_name and candidate_email columns to Interviews table for better tracking
ALTER TABLE "Interviews" 
ADD COLUMN IF NOT EXISTS "candidate_name" TEXT;

ALTER TABLE "Interviews" 
ADD COLUMN IF NOT EXISTS "candidate_email" TEXT;

-- Update existing interviews to have candidate information from the user
UPDATE "Interviews" 
SET "candidate_name" = "Users"."name",
    "candidate_email" = "Users"."email"
FROM "Users"
WHERE "Interviews"."userEmail" = "Users"."email"
AND ("Interviews"."candidate_name" IS NULL OR "Interviews"."candidate_email" IS NULL);

-- Add credit system columns to Users table
ALTER TABLE "Users" 
ADD COLUMN IF NOT EXISTS "creditsUsed" INTEGER DEFAULT 0;

-- Add usedCredit column to Interviews table to track which interviews used credits
ALTER TABLE "Interviews" 
ADD COLUMN IF NOT EXISTS "usedCredit" BOOLEAN DEFAULT false;

-- Update existing interviews to mark them as having used credits (for free users)
-- This assumes all existing interviews were created by free users
UPDATE "Interviews" 
SET "usedCredit" = true
WHERE "usedCredit" IS NULL;