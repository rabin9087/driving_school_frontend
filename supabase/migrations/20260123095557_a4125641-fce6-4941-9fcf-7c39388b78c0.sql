-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('super_admin', 'salon_admin', 'salon_staff', 'user');

-- Create enum for salon status
CREATE TYPE public.salon_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');

-- Create enum for booking status
CREATE TYPE public.booking_status AS ENUM ('booked', 'completed', 'cancelled', 'no_show');

-- Create user_profiles table
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create salons table
CREATE TABLE public.salons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  image_url TEXT,
  status salon_status DEFAULT 'pending' NOT NULL,
  operating_hours JSONB DEFAULT '{}' NOT NULL,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create user_roles table for platform-level roles (super_admin)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, role)
);

-- Create salon_memberships table (salon_admin, salon_staff)
CREATE TABLE public.salon_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  salon_id UUID REFERENCES public.salons(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL CHECK (role IN ('salon_admin', 'salon_staff')),
  invited_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, salon_id)
);

-- Create services table
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID REFERENCES public.salons(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  max_capacity INTEGER NOT NULL DEFAULT 3,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create slots table
CREATE TABLE public.slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID REFERENCES public.salons(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 3,
  booked_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(salon_id, date, start_time)
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  salon_id UUID REFERENCES public.salons(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE NOT NULL,
  slot_id UUID REFERENCES public.slots(id) ON DELETE CASCADE NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status booking_status DEFAULT 'booked' NOT NULL,
  qr_code TEXT UNIQUE,
  notes TEXT,
  completed_by UUID REFERENCES auth.users(id),
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX idx_salons_status ON public.salons(status);
CREATE INDEX idx_salons_city ON public.salons(city);
CREATE INDEX idx_services_salon ON public.services(salon_id);
CREATE INDEX idx_slots_salon_date ON public.slots(salon_id, date);
CREATE INDEX idx_bookings_user ON public.bookings(user_id);
CREATE INDEX idx_bookings_salon ON public.bookings(salon_id);
CREATE INDEX idx_bookings_date ON public.bookings(booking_date);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_qr ON public.bookings(qr_code);
CREATE INDEX idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX idx_salon_memberships_user ON public.salon_memberships(user_id);
CREATE INDEX idx_salon_memberships_salon ON public.salon_memberships(salon_id);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salon_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper function: Check if user is salon admin
CREATE OR REPLACE FUNCTION public.is_salon_admin(_user_id UUID, _salon_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.salon_memberships
    WHERE user_id = _user_id 
    AND salon_id = _salon_id 
    AND role = 'salon_admin'
  )
$$;

-- Helper function: Check if user is salon staff (includes admin)
CREATE OR REPLACE FUNCTION public.is_salon_staff(_user_id UUID, _salon_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.salon_memberships
    WHERE user_id = _user_id 
    AND salon_id = _salon_id
  )
$$;

-- Helper function: Check if salon is approved
CREATE OR REPLACE FUNCTION public.is_salon_approved(_salon_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.salons
    WHERE id = _salon_id AND status = 'approved'
  )
$$;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view all profiles" ON public.user_profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE TO authenticated USING (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- RLS Policies for user_roles (only super_admin can manage)
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Super admin can insert roles" ON public.user_roles
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Super admin can update roles" ON public.user_roles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Super admin can delete roles" ON public.user_roles
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- RLS Policies for salons
CREATE POLICY "Anyone can view approved salons" ON public.salons
  FOR SELECT TO authenticated USING (
    status = 'approved' 
    OR public.is_salon_admin(auth.uid(), id)
    OR public.has_role(auth.uid(), 'super_admin')
    OR created_by = auth.uid()
  );

CREATE POLICY "Authenticated users can register salons" ON public.salons
  FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());

CREATE POLICY "Salon admins can update their salon" ON public.salons
  FOR UPDATE TO authenticated USING (
    public.is_salon_admin(auth.uid(), id) 
    OR public.has_role(auth.uid(), 'super_admin')
  );

CREATE POLICY "Super admin can delete salons" ON public.salons
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- RLS Policies for salon_memberships
CREATE POLICY "Users can view salon memberships" ON public.salon_memberships
  FOR SELECT TO authenticated USING (
    user_id = auth.uid() 
    OR public.is_salon_admin(auth.uid(), salon_id)
    OR public.has_role(auth.uid(), 'super_admin')
  );

CREATE POLICY "Salon admins can insert memberships" ON public.salon_memberships
  FOR INSERT TO authenticated WITH CHECK (
    public.is_salon_admin(auth.uid(), salon_id) 
    OR public.has_role(auth.uid(), 'super_admin')
  );

CREATE POLICY "Salon admins can update memberships" ON public.salon_memberships
  FOR UPDATE TO authenticated USING (
    public.is_salon_admin(auth.uid(), salon_id)
    OR public.has_role(auth.uid(), 'super_admin')
  );

CREATE POLICY "Salon admins can delete memberships" ON public.salon_memberships
  FOR DELETE TO authenticated USING (
    public.is_salon_admin(auth.uid(), salon_id)
    OR public.has_role(auth.uid(), 'super_admin')
  );

-- RLS Policies for services
CREATE POLICY "Anyone can view services of approved salons" ON public.services
  FOR SELECT TO authenticated USING (
    public.is_salon_approved(salon_id) 
    OR public.is_salon_admin(auth.uid(), salon_id)
  );

CREATE POLICY "Salon admins can insert services" ON public.services
  FOR INSERT TO authenticated WITH CHECK (public.is_salon_admin(auth.uid(), salon_id));

CREATE POLICY "Salon admins can update services" ON public.services
  FOR UPDATE TO authenticated USING (public.is_salon_admin(auth.uid(), salon_id));

CREATE POLICY "Salon admins can delete services" ON public.services
  FOR DELETE TO authenticated USING (public.is_salon_admin(auth.uid(), salon_id));

-- RLS Policies for slots
CREATE POLICY "Anyone can view slots of approved salons" ON public.slots
  FOR SELECT TO authenticated USING (
    public.is_salon_approved(salon_id) 
    OR public.is_salon_admin(auth.uid(), salon_id)
  );

CREATE POLICY "Salon admins can insert slots" ON public.slots
  FOR INSERT TO authenticated WITH CHECK (public.is_salon_admin(auth.uid(), salon_id));

CREATE POLICY "Salon admins can update slots" ON public.slots
  FOR UPDATE TO authenticated USING (public.is_salon_admin(auth.uid(), salon_id));

CREATE POLICY "Salon admins can delete slots" ON public.slots
  FOR DELETE TO authenticated USING (public.is_salon_admin(auth.uid(), salon_id));

-- RLS Policies for bookings
CREATE POLICY "Users can view their bookings" ON public.bookings
  FOR SELECT TO authenticated USING (
    user_id = auth.uid() 
    OR public.is_salon_staff(auth.uid(), salon_id)
    OR public.has_role(auth.uid(), 'super_admin')
  );

CREATE POLICY "Users can create bookings" ON public.bookings
  FOR INSERT TO authenticated WITH CHECK (
    user_id = auth.uid() 
    AND public.is_salon_approved(salon_id)
  );

CREATE POLICY "Users and staff can update bookings" ON public.bookings
  FOR UPDATE TO authenticated USING (
    user_id = auth.uid() 
    OR public.is_salon_staff(auth.uid(), salon_id)
  );

CREATE POLICY "Users can delete own pending bookings" ON public.bookings
  FOR DELETE TO authenticated USING (
    user_id = auth.uid() AND status = 'booked'
  );

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_salons_updated_at
  BEFORE UPDATE ON public.salons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to generate unique QR code for bookings
CREATE OR REPLACE FUNCTION public.generate_booking_qr()
RETURNS TRIGGER AS $$
BEGIN
  NEW.qr_code = encode(gen_random_bytes(16), 'hex') || '-' || NEW.id::text;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_booking_qr_trigger
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.generate_booking_qr();

-- Function to auto-add salon creator as admin
CREATE OR REPLACE FUNCTION public.add_salon_creator_as_admin()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.salon_memberships (user_id, salon_id, role, invited_by)
  VALUES (NEW.created_by, NEW.id, 'salon_admin', NEW.created_by);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER add_salon_creator_as_admin_trigger
  AFTER INSERT ON public.salons
  FOR EACH ROW EXECUTE FUNCTION public.add_salon_creator_as_admin();