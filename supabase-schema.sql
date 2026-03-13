-- ============================================================
-- India Biz Directory - Supabase Database Schema
-- Run this in your Supabase SQL Editor to set up the database
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES TABLE
-- Stores user profile information and role
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'owner', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- BUSINESSES TABLE
-- Stores all business listings
-- ============================================================
CREATE TABLE IF NOT EXISTS businesses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Basic info
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  tags TEXT[] DEFAULT '{}',

  -- Location
  address TEXT,
  area TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,

  -- Contact
  phone TEXT,
  whatsapp TEXT,
  website TEXT,

  -- Media
  cover_image TEXT,
  logo TEXT,
  photos TEXT[] DEFAULT '{}',

  -- Hours (JSONB array of { day, open, close, closed })
  business_hours JSONB DEFAULT '[]',

  -- Social links (JSONB { instagram, facebook, twitter })
  social_links JSONB DEFAULT '{}',

  -- Status
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,

  -- Stats
  rating NUMERIC(3,1),
  reviews_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Full text search index
CREATE INDEX IF NOT EXISTS businesses_search_idx ON businesses
  USING GIN (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(city, '') || ' ' || coalesce(area, '')));

-- Category and location indexes
CREATE INDEX IF NOT EXISTS businesses_category_idx ON businesses(category);
CREATE INDEX IF NOT EXISTS businesses_city_idx ON businesses(city);
CREATE INDEX IF NOT EXISTS businesses_pincode_idx ON businesses(pincode);
CREATE INDEX IF NOT EXISTS businesses_owner_idx ON businesses(owner_id);
CREATE INDEX IF NOT EXISTS businesses_active_idx ON businesses(is_active) WHERE is_active = true;

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Businesses policies
CREATE POLICY "Active businesses are viewable by everyone"
  ON businesses FOR SELECT USING (is_active = true);

CREATE POLICY "Owners can insert their own businesses"
  ON businesses FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their own businesses"
  ON businesses FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their own businesses"
  ON businesses FOR DELETE USING (auth.uid() = owner_id);

-- ============================================================
-- STORAGE BUCKETS
-- Run separately or from Supabase dashboard
-- ============================================================

-- Create storage buckets (run from Supabase dashboard or using service role key)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('business-photos', 'business-photos', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('business-logos', 'business-logos', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('business-covers', 'business-covers', true);

-- Storage policies (add via Supabase dashboard)
-- Allow authenticated users to upload to their own folder
-- Allow public read access to all buckets

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_businesses_updated_at
  BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================

-- Uncomment to insert sample data:
/*
INSERT INTO businesses (name, category, description, address, area, city, state, pincode, phone, whatsapp, is_verified, rating, reviews_count, cover_image, tags)
VALUES
  (
    'Spice Garden Restaurant',
    'restaurant',
    'Authentic North Indian cuisine with aromatic spices and traditional recipes.',
    '45 MG Road, Connaught Place',
    'Connaught Place',
    'New Delhi',
    'Delhi',
    '110001',
    '+91 98765 43210',
    '919876543210',
    true,
    4.5,
    128,
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    ARRAY['North Indian', 'Biryani', 'AC', 'Family Dining']
  );
*/
