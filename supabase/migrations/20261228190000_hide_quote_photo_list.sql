/*
  # Stop visitors listing customers' quote photos

  Run this only AFTER the website version that uploads quote photos without "upsert" is live.
  The older version needs this rule, and its photo uploads would fail without it.

  Uploads still work, the admin can still see every photo, and links already sent to Telegram still open.
*/

DROP POLICY IF EXISTS "Anyone can read consultation images" ON storage.objects;
