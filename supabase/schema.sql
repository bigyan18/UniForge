-- Supabase Schema for UniForge

-- 1. Profiles Table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT
  USING ( true );

CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE
  USING ( auth.uid() = id );

-- 2. Routines Table
CREATE TABLE routines (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE routines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own routines."
  ON routines FOR SELECT
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can insert own routines."
  ON routines FOR INSERT
  WITH CHECK ( auth.uid() = user_id );

CREATE POLICY "Users can update own routines."
  ON routines FOR UPDATE
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can delete own routines."
  ON routines FOR DELETE
  USING ( auth.uid() = user_id );

-- 3. Classes Table
CREATE TABLE classes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  routine_id UUID REFERENCES routines(id) ON DELETE CASCADE NOT NULL,
  course_code TEXT,
  course_name TEXT,
  instructor TEXT,
  room TEXT,
  day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE classes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read classes of own routines."
  ON classes FOR SELECT
  USING ( 
    EXISTS (SELECT 1 FROM routines WHERE routines.id = classes.routine_id AND routines.user_id = auth.uid())
  );

CREATE POLICY "Users can insert classes to own routines."
  ON classes FOR INSERT
  WITH CHECK ( 
    EXISTS (SELECT 1 FROM routines WHERE routines.id = classes.routine_id AND routines.user_id = auth.uid())
  );

CREATE POLICY "Users can update classes of own routines."
  ON classes FOR UPDATE
  USING ( 
    EXISTS (SELECT 1 FROM routines WHERE routines.id = classes.routine_id AND routines.user_id = auth.uid())
  );

CREATE POLICY "Users can delete classes of own routines."
  ON classes FOR DELETE
  USING ( 
    EXISTS (SELECT 1 FROM routines WHERE routines.id = classes.routine_id AND routines.user_id = auth.uid())
  );

-- Function to handle new user signup and create profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable Realtime
alter publication supabase_realtime add table classes;
alter publication supabase_realtime add table routines;
