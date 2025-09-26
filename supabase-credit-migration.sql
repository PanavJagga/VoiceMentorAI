-- Credit System Migration for VoicementorAI
-- Run this in your Supabase SQL Editor

-- Step 1: Add creditsUsed column to Users table
ALTER TABLE "Users" 
ADD COLUMN IF NOT EXISTS "creditsUsed" INTEGER DEFAULT 0;

-- Step 2: Add usedCredit column to Interviews table  
ALTER TABLE "Interviews" 
ADD COLUMN IF NOT EXISTS "usedCredit" BOOLEAN DEFAULT false;

-- Step 3: Update existing interviews to mark them as having used credits
-- (This assumes all existing interviews were created by free users)
UPDATE "Interviews" 
SET "usedCredit" = true 
WHERE "usedCredit" IS NULL;

-- Step 4: Verify the columns were added
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'Users' 
AND column_name IN ('isPremium', 'creditsUsed')
ORDER BY column_name;

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'Interviews' 
AND column_name = 'usedCredit'
ORDER BY column_name;

-- Step 5: Check current user premium status
SELECT email, "isPremium", "creditsUsed" 
FROM "Users" 
WHERE "isPremium" = true
LIMIT 10;

-- Step 6: Test query to verify everything works
SELECT 
  u.email,
  u."isPremium",
  u."creditsUsed",
  COUNT(i.id) as total_interviews,
  COUNT(CASE WHEN i."usedCredit" = true THEN 1 END) as credit_used_interviews
FROM "Users" u
LEFT JOIN "Interviews" i ON u.email = i."userEmail"
GROUP BY u.email, u."isPremium", u."creditsUsed"
LIMIT 5;
