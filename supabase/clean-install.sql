-- Clean installation - Drop existing policies first, then recreate everything

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Students can view own data" ON students;
DROP POLICY IF EXISTS "Students can insert own data" ON students;
DROP POLICY IF EXISTS "Students can update own data" ON students;
DROP POLICY IF EXISTS "Students can view own test results" ON test_results;
DROP POLICY IF EXISTS "Students can insert own test results" ON test_results;
DROP POLICY IF EXISTS "Students can update own test results" ON test_results;
DROP POLICY IF EXISTS "Admins can view all students" ON students;
DROP POLICY IF EXISTS "Admins can view all test results" ON test_results;
DROP POLICY IF EXISTS "Admins can view own profile" ON admins;
DROP POLICY IF EXISTS "Admins can update own profile" ON admins;
DROP POLICY IF EXISTS "Anyone can view class sections" ON class_sections;

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id VARCHAR(20) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  student_number INTEGER NOT NULL,
  section VARCHAR(10) NOT NULL,
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(10) NOT NULL,
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test results table
CREATE TABLE IF NOT EXISTS test_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  test_type VARCHAR(50) NOT NULL, -- 'bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test'
  completed BOOLEAN DEFAULT FALSE,
  
  -- BMI specific fields
  height DECIMAL(5,2), -- in cm
  weight DECIMAL(5,2), -- in kg
  bmi_value DECIMAL(4,2),
  bmi_category VARCHAR(20),
  
  -- Sit and reach test
  reach_distance DECIMAL(5,2), -- in cm
  
  -- Hand grip test
  grip_strength DECIMAL(5,2), -- in kg
  
  -- Chair stand test
  repetitions INTEGER,
  
  -- Step test
  heart_rate_before INTEGER,
  heart_rate_after INTEGER,
  recovery_heart_rate INTEGER,
  
  -- General scoring
  score DECIMAL(5,2),
  assessment_level VARCHAR(20), -- 'excellent', 'good', 'average', 'below_average', 'poor'
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admins table (for instructors/teachers)
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'instructor',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Classes/Sections management
CREATE TABLE IF NOT EXISTS class_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_name VARCHAR(10) NOT NULL,
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(10) NOT NULL,
  course_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(section_name, semester, academic_year)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_students_section ON students(section, semester, academic_year);
CREATE INDEX IF NOT EXISTS idx_test_results_student ON test_results(student_id);
CREATE INDEX IF NOT EXISTS idx_test_results_type ON test_results(test_type);
CREATE INDEX IF NOT EXISTS idx_test_results_created ON test_results(created_at);

-- Row Level Security (RLS) policies
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_sections ENABLE ROW LEVEL SECURITY;

-- Students can only see/edit their own data
CREATE POLICY "Students can view own data" ON students
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Students can insert own data" ON students
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Students can update own data" ON students
  FOR UPDATE USING (auth.uid() = id);

-- Students can only see/edit their own test results
CREATE POLICY "Students can view own test results" ON test_results
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can insert own test results" ON test_results
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update own test results" ON test_results
  FOR UPDATE USING (student_id = auth.uid());

-- Admins can see all student data
CREATE POLICY "Admins can view all students" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all test results" ON test_results
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE id = auth.uid()
    )
  );

-- Admins can manage their own profile
CREATE POLICY "Admins can view own profile" ON admins
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can update own profile" ON admins
  FOR UPDATE USING (auth.uid() = id);

-- Everyone can view class sections
CREATE POLICY "Anyone can view class sections" ON class_sections
  FOR SELECT USING (true);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON students TO authenticated;
GRANT SELECT, INSERT, UPDATE ON test_results TO authenticated;
GRANT SELECT, UPDATE ON admins TO authenticated;
GRANT SELECT ON class_sections TO authenticated;

-- Insert class sections
INSERT INTO class_sections (section_name, semester, academic_year, course_name) VALUES
  ('01', '1', '2567', 'การประเมินสมรรถภาพทางกาย'),
  ('02', '1', '2567', 'การประเมินสมรรถภาพทางกาย'),
  ('03', '1', '2567', 'การประเมินสมรรถภาพทางกาย'),
  ('04', '1', '2567', 'การประเมินสมรรถภาพทางกาย'),
  ('05', '1', '2567', 'การประเมินสมรรถภาพทางกาย')
ON CONFLICT (section_name, semester, academic_year) DO NOTHING;