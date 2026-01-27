-- Fix function search path for update_updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SET search_path = public;

-- Fix function search path for generate_booking_qr
CREATE OR REPLACE FUNCTION public.generate_booking_qr()
RETURNS TRIGGER AS $$
BEGIN
  NEW.qr_code = encode(gen_random_bytes(16), 'hex') || '-' || NEW.id::text;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SET search_path = public;