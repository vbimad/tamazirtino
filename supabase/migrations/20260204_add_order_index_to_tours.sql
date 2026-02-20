-- Add order_index to tours for admin drag-drop ordering
ALTER TABLE tours ADD COLUMN IF NOT EXISTS order_index INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_tours_order_index ON tours (order_index);
