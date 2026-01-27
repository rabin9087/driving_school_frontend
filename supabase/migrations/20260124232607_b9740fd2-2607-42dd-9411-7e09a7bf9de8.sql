-- Add default_slot_capacity to salons table for overall slot capacity
ALTER TABLE public.salons ADD COLUMN default_slot_capacity INTEGER NOT NULL DEFAULT 4;

-- Add show_price toggle to services table
ALTER TABLE public.services ADD COLUMN show_price BOOLEAN NOT NULL DEFAULT true;

-- Remove max_capacity from services (capacity is now managed at slot level)
ALTER TABLE public.services DROP COLUMN max_capacity;