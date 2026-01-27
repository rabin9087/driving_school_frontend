-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Users can view all profiles" ON public.user_profiles;

-- Create a restricted SELECT policy that only allows users to view their own profile
-- Super admins and salon staff can view profiles for users with bookings at their salon
CREATE POLICY "Users can view own profile"
  ON public.user_profiles
  FOR SELECT
  USING (
    id = auth.uid() OR
    has_role(auth.uid(), 'super_admin'::app_role) OR
    -- Salon staff can view profiles of users who have bookings at their salon
    EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.salon_memberships sm ON sm.salon_id = b.salon_id
      WHERE b.user_id = user_profiles.id
      AND sm.user_id = auth.uid()
    )
  );