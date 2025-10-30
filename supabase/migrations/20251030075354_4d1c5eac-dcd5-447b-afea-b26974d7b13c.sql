-- Create enum for position status
CREATE TYPE position_status AS ENUM ('active', 'inactive');

-- Create enum for application status
CREATE TYPE application_status AS ENUM ('applied', 'interview', 'selected', 'hired', 'rejected');

-- Create positions table
CREATE TABLE public.positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  requirements TEXT,
  status position_status DEFAULT 'active' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS on positions
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;

-- Positions policies (public can read active positions, admin can manage)
CREATE POLICY "Anyone can view active positions"
  ON public.positions FOR SELECT
  USING (status = 'active');

CREATE POLICY "Authenticated users can view all positions"
  ON public.positions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert positions"
  ON public.positions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update positions"
  ON public.positions FOR UPDATE
  TO authenticated
  USING (true);

-- Create applications table
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  position_id UUID REFERENCES public.positions(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  sex TEXT NOT NULL,
  portfolio_work TEXT,
  cv_url TEXT NOT NULL,
  status application_status DEFAULT 'applied' NOT NULL,
  applied_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  source TEXT DEFAULT 'website',
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  interview_date TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS on applications
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Applications policies
CREATE POLICY "Anyone can insert applications"
  ON public.applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all applications"
  ON public.applications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update applications"
  ON public.applications FOR UPDATE
  TO authenticated
  USING (true);

-- Create storage bucket for CVs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cvs',
  'cvs',
  true,
  5242880, -- 5MB limit
  ARRAY['application/pdf']::text[]
);

-- Storage policies for CVs
CREATE POLICY "Anyone can upload CVs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'cvs');

CREATE POLICY "Anyone can view CVs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'cvs');

-- Create storage bucket for portfolio images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolios',
  'portfolios',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
);

-- Storage policies for portfolio images
CREATE POLICY "Anyone can upload portfolio images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'portfolios');

CREATE POLICY "Anyone can view portfolio images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolios');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_positions_updated_at
  BEFORE UPDATE ON public.positions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better query performance
CREATE INDEX idx_positions_status ON public.positions(status);
CREATE INDEX idx_applications_position_id ON public.applications(position_id);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_applied_at ON public.applications(applied_at DESC);