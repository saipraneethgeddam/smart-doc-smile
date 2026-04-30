-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'patient');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'patient',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  date_of_birth DATE,
  phone TEXT,
  blood_group TEXT,
  address TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Doctors
CREATE TABLE public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  department TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  available_days TEXT[] DEFAULT ARRAY['Mon','Tue','Wed','Thu','Fri']::TEXT[],
  consultation_fee NUMERIC(10,2) DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 4.8,
  years_experience INT DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated views doctors" ON public.doctors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage doctors" ON public.doctors FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Appointments
CREATE TYPE public.appointment_status AS ENUM ('scheduled','completed','cancelled');
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason TEXT,
  status appointment_status NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Patients view own appts" ON public.appointments FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "Patients create own appts" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = patient_id);
CREATE POLICY "Patients update own appts" ON public.appointments FOR UPDATE USING (auth.uid() = patient_id);
CREATE POLICY "Admins manage appts" ON public.appointments FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Medical Records
CREATE TABLE public.medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES public.doctors(id),
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  diagnosis TEXT NOT NULL,
  notes TEXT,
  record_type TEXT DEFAULT 'consultation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Patients view own records" ON public.medical_records FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "Admins manage records" ON public.medical_records FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Prescriptions
CREATE TABLE public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES public.doctors(id),
  medication_name TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  duration TEXT,
  instructions TEXT,
  prescribed_date DATE NOT NULL DEFAULT CURRENT_DATE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Patients view own rx" ON public.prescriptions FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "Admins manage rx" ON public.prescriptions FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Invoices
CREATE TYPE public.invoice_status AS ENUM ('pending','paid','overdue');
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL DEFAULT ('INV-' || substr(gen_random_uuid()::text,1,8)),
  description TEXT NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  status invoice_status NOT NULL DEFAULT 'pending',
  due_date DATE NOT NULL DEFAULT (CURRENT_DATE + 30),
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  items JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Patients view own invoices" ON public.invoices FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "Patients update own invoices" ON public.invoices FOR UPDATE USING (auth.uid() = patient_id);
CREATE POLICY "Admins manage invoices" ON public.invoices FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Auto-create profile + role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'patient');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed doctors
INSERT INTO public.doctors (full_name, specialty, department, bio, consultation_fee, years_experience, rating) VALUES
('Dr. Sarah Chen', 'Cardiologist', 'Cardiology', 'Specialist in interventional cardiology with focus on preventive care.', 150, 12, 4.9),
('Dr. Marcus Reid', 'Neurologist', 'Neurology', 'Expert in neurological disorders and stroke management.', 180, 15, 4.8),
('Dr. Aisha Patel', 'Pediatrician', 'Pediatrics', 'Compassionate care for infants, children, and adolescents.', 100, 8, 5.0),
('Dr. James Wong', 'Orthopedic Surgeon', 'Orthopedics', 'Sports medicine and joint replacement specialist.', 200, 18, 4.7),
('Dr. Elena Rossi', 'Dermatologist', 'Dermatology', 'Medical and cosmetic dermatology expert.', 130, 10, 4.9),
('Dr. Omar Hassan', 'General Physician', 'General Medicine', 'Primary care and chronic disease management.', 80, 7, 4.8);