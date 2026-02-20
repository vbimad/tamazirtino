-- ============================================================================
-- Admin (authenticated) RLS policies
-- Run this in Supabase SQL Editor if the dashboard shows no tours but the
-- frontend does. If a policy already exists, you will get an error for that
-- line — you can ignore it or run the statements one by one.
-- NOTE: These policies now use is_admin() to restrict access to actual admins.
-- ============================================================================

-- Tours: allow admin to read all rows
CREATE POLICY "Admin read tours" ON tours FOR SELECT TO authenticated USING (is_admin());

-- Cities
CREATE POLICY "Admin read cities" ON cities FOR SELECT TO authenticated USING (is_admin());

-- Destinations
CREATE POLICY "Admin read destinations" ON destinations FOR SELECT TO authenticated USING (is_admin());

-- Categories
CREATE POLICY "Admin read categories" ON categories FOR SELECT TO authenticated USING (is_admin());

-- Attractions
CREATE POLICY "Admin read attractions" ON attractions FOR SELECT TO authenticated USING (is_admin());

-- Bookings
CREATE POLICY "Admin read bookings" ON bookings FOR SELECT TO authenticated USING (is_admin());
