-- ============================================================================
-- Restrict newsletter: anon can no longer UPDATE rows directly.
-- Unsubscribe/re-subscribe via RPC so only the intended row is updated.
-- ============================================================================

DROP POLICY IF EXISTS "Anon update own newsletter subscription" ON newsletter_subscribers;

-- RPC: unsubscribe by email (for public unsubscribe links)
CREATE OR REPLACE FUNCTION public.unsubscribe_newsletter(unsubscribe_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE newsletter_subscribers
  SET subscribed = false, unsubscribed_at = now()
  WHERE LOWER(TRIM(unsubscribe_email)) = LOWER(email);
  RETURN FOUND;
END;
$$;

-- RPC: re-subscribe by email (for "subscribe again" from footer)
CREATE OR REPLACE FUNCTION public.resubscribe_newsletter(resubscribe_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE newsletter_subscribers
  SET subscribed = true, unsubscribed_at = NULL
  WHERE LOWER(TRIM(resubscribe_email)) = LOWER(email);
  RETURN FOUND;
END;
$$;
