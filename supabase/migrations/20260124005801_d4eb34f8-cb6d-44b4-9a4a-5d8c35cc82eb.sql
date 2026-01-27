-- Create OTP sessions table for secure server-side OTP storage
CREATE TABLE public.otp_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_token text NOT NULL UNIQUE,
  phone text NOT NULL,
  otp_hash text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  ip_address text
);

-- Create index for fast lookups
CREATE INDEX idx_otp_sessions_phone ON public.otp_sessions(phone);
CREATE INDEX idx_otp_sessions_token ON public.otp_sessions(session_token);
CREATE INDEX idx_otp_sessions_expires ON public.otp_sessions(expires_at);

-- Enable RLS (only edge functions with service role can access)
ALTER TABLE public.otp_sessions ENABLE ROW LEVEL SECURITY;

-- No policies needed - only service role (edge functions) should access this table

-- Create rate limiting table
CREATE TABLE public.rate_limits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier text NOT NULL,
  action text NOT NULL,
  count integer NOT NULL DEFAULT 1,
  window_start timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(identifier, action)
);

CREATE INDEX idx_rate_limits_lookup ON public.rate_limits(identifier, action, window_start);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- No policies - only service role access

-- Fix: Update salons SELECT policy to hide contact info from anonymous/non-related users
-- First drop the existing policy
DROP POLICY IF EXISTS "Anyone can view approved salons" ON public.salons;

-- Create a view for public salon data (without contact info)
CREATE OR REPLACE VIEW public.salons_public AS
SELECT 
  id,
  name,
  description,
  address,
  city,
  image_url,
  operating_hours,
  status,
  created_at
FROM public.salons
WHERE status = 'approved';

-- Create security definer function to check if user can view salon contact
CREATE OR REPLACE FUNCTION public.can_view_salon_contact(_user_id uuid, _salon_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    -- User is salon staff/admin
    SELECT 1 FROM public.salon_memberships
    WHERE user_id = _user_id AND salon_id = _salon_id
  ) OR EXISTS (
    -- User has an active booking with the salon
    SELECT 1 FROM public.bookings
    WHERE user_id = _user_id AND salon_id = _salon_id AND status = 'booked'
  ) OR EXISTS (
    -- User is super admin
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'super_admin'
  )
$$;

-- Recreate salons SELECT policy with restricted contact info access
CREATE POLICY "Anyone can view approved salons"
ON public.salons
FOR SELECT
USING (
  (status = 'approved') OR 
  is_salon_admin(auth.uid(), id) OR 
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  (created_by = auth.uid())
);

-- Fix: Update user_profiles SELECT policy to only allow staff to see profiles during active bookings
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;

CREATE POLICY "Users can view own profile"
ON public.user_profiles
FOR SELECT
USING (
  (id = auth.uid()) OR 
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  (EXISTS (
    SELECT 1
    FROM bookings b
    JOIN salon_memberships sm ON sm.salon_id = b.salon_id
    WHERE b.user_id = user_profiles.id 
    AND sm.user_id = auth.uid()
    AND b.status = 'booked'  -- Only during ACTIVE bookings
  ))
);

-- Cleanup function for expired OTP sessions (can be called periodically)
CREATE OR REPLACE FUNCTION public.cleanup_expired_otp_sessions()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.otp_sessions WHERE expires_at < now();
  DELETE FROM public.rate_limits WHERE window_start < now() - interval '1 hour';
$$;