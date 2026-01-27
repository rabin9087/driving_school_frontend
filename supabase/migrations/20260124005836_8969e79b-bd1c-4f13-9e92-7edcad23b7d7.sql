-- Fix: Drop the security definer view and use a different approach
DROP VIEW IF EXISTS public.salons_public;

-- Instead, we'll handle contact info visibility in application code
-- The RLS policy already restricts access appropriately
-- Create a function to safely get salon data with conditional contact info
CREATE OR REPLACE FUNCTION public.get_salon_with_contact(_salon_id uuid)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  address text,
  city text,
  phone text,
  email text,
  image_url text,
  operating_hours jsonb,
  status public.salon_status,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    s.id,
    s.name,
    s.description,
    s.address,
    s.city,
    CASE WHEN can_view_salon_contact(auth.uid(), s.id) THEN s.phone ELSE NULL END as phone,
    CASE WHEN can_view_salon_contact(auth.uid(), s.id) THEN s.email ELSE NULL END as email,
    s.image_url,
    s.operating_hours,
    s.status,
    s.created_at
  FROM public.salons s
  WHERE s.id = _salon_id AND (
    s.status = 'approved' OR 
    is_salon_admin(auth.uid(), s.id) OR 
    has_role(auth.uid(), 'super_admin') OR 
    s.created_by = auth.uid()
  )
$$;