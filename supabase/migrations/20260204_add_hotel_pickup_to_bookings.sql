-- ============================================================================
-- Add hotel pickup fields to bookings (optional)
-- Use this if you want to store hotel pickup separately from special_requests.
-- ============================================================================

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS hotel_pickup BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS hotel_name TEXT,
  ADD COLUMN IF NOT EXISTS hotel_address TEXT,
  ADD COLUMN IF NOT EXISTS room_number TEXT;
