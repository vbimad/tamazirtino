-- Add special_requests to bookings (optional, for customer notes)
-- "No rows returned" is expected: ALTER TABLE does not return rows.
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS special_requests TEXT;
