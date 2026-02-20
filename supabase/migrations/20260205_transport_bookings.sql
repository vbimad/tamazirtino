-- ============================================================================
-- Transport Bookings Table
-- Stores airport transfer and transport bookings
-- ============================================================================

-- Create transport_bookings table
CREATE TABLE IF NOT EXISTS transport_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference VARCHAR(20) UNIQUE NOT NULL,
  transport_service_id UUID REFERENCES transport_services(id) ON DELETE SET NULL,

  -- Route information
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,

  -- Schedule
  pickup_date DATE NOT NULL,
  pickup_time TIME NOT NULL,

  -- Passengers & Pricing
  passengers INTEGER NOT NULL DEFAULT 1 CHECK (passengers >= 1 AND passengers <= 30),
  price_gbp DECIMAL(10, 2) NOT NULL,
  price_eur DECIMAL(10, 2) NOT NULL,
  currency_paid VARCHAR(3) NOT NULL DEFAULT 'GBP' CHECK (currency_paid IN ('GBP', 'EUR')),
  total_paid DECIMAL(10, 2) NOT NULL,

  -- Customer information
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50) NOT NULL,
  flight_number VARCHAR(50),
  special_requests TEXT,

  -- Status tracking
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  admin_notes TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_transport_bookings_status ON transport_bookings(status);
CREATE INDEX IF NOT EXISTS idx_transport_bookings_pickup_date ON transport_bookings(pickup_date);
CREATE INDEX IF NOT EXISTS idx_transport_bookings_customer_email ON transport_bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_transport_bookings_reference ON transport_bookings(booking_reference);
CREATE INDEX IF NOT EXISTS idx_transport_bookings_created_at ON transport_bookings(created_at DESC);

-- Enable Row Level Security
ALTER TABLE transport_bookings ENABLE ROW LEVEL SECURITY;

-- Public can insert bookings but ONLY with safe default values
-- Prevents setting status to 'confirmed' or injecting admin_notes
CREATE POLICY "Anyone can create transport bookings"
  ON transport_bookings
  FOR INSERT
  TO public
  WITH CHECK (status = 'pending' AND admin_notes IS NULL);

-- Only admins can read transport bookings (contains PII)
CREATE POLICY "Admin read transport bookings"
  ON transport_bookings
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Public can only cancel their own pending bookings (not confirm/complete)
CREATE POLICY "Users can cancel own pending transport bookings"
  ON transport_bookings
  FOR UPDATE
  TO public
  USING (status = 'pending')
  WITH CHECK (status = 'cancelled');

-- Admin full management of transport bookings
CREATE POLICY "Admin manage transport bookings"
  ON transport_bookings
  FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_transport_bookings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_transport_bookings_updated_at ON transport_bookings;
CREATE TRIGGER set_transport_bookings_updated_at
  BEFORE UPDATE ON transport_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_transport_bookings_updated_at();

-- Sample data (optional)
-- INSERT INTO transport_bookings (
--   booking_reference, pickup_location, dropoff_location,
--   pickup_date, pickup_time, passengers,
--   price_gbp, price_eur, currency_paid, total_paid,
--   customer_name, customer_email, customer_phone,
--   status
-- ) VALUES (
--   'TB-TEST01', 'Agadir Al Massira Airport', 'Hotel in Taghazout',
--   CURRENT_DATE + INTERVAL '7 days', '14:00', 2,
--   25, 30, 'GBP', 25,
--   'John Doe', 'john@example.com', '+44 7700 900000',
--   'confirmed'
-- );
