-- Demo Installation Script for Fitness App
-- This version removes the foreign key constraint for easier demo setup
-- Run this in Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables and policies if they exist
DROP POLICY IF EXISTS "Users can view own student data" ON students;
DROP POLICY IF EXISTS "Users can update own student data" ON students;
DROP POLICY IF EXISTS "Users can view own test results" ON test_results;
DROP POLICY IF EXISTS "Users can create own test results" ON test_results;
DROP POLICY IF EXISTS "Users can update own test results" ON test_results;
DROP POLICY IF EXISTS "Admins can view all students" ON students;
DROP POLICY IF EXISTS "Admins can view all test results" ON test_results;

DROP TABLE IF EXISTS test_results CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS class_sections CASCADE;

-- Create class_sections table
CREATE TABLE class_sections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  section_code VARCHAR(10) NOT NULL,
  section_name VARCHAR(100) NOT NULL,
  instructor_name VARCHAR(100),
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(10) NOT NULL,
  subject VARCHAR(200),
  description TEXT,
  class_code VARCHAR(100) UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create students table (without foreign key constraint for demo)
CREATE TABLE students (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  student_number INTEGER NOT NULL,
  section VARCHAR(10) NOT NULL,
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(10) NOT NULL,
  email VARCHAR(255),
  password_code VARCHAR(10),
  class_code VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create test_results table
CREATE TABLE test_results (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  test_type VARCHAR(20) NOT NULL CHECK (test_type IN ('bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test')),
  completed BOOLEAN DEFAULT FALSE,
  
  -- BMI specific fields
  height DECIMAL(5,2),
  weight DECIMAL(5,2),
  bmi_value DECIMAL(5,2),
  bmi_category VARCHAR(20),
  
  -- General result fields
  score DECIMAL(8,2),
  assessment_level VARCHAR(20),
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(student_id, test_type)
);

-- Create admins table
CREATE TABLE admins (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert class sections
INSERT INTO class_sections (section_code, section_name, instructor_name, semester, academic_year, subject, class_code) VALUES
  ('01', 'กลุ่มที่ 1', 'อาจารย์สมชาย', '1', '2567', 'การออกกำลังกายเพื่อสุขภาพ', '01-1-2567-demo1'),
  ('02', 'กลุ่มที่ 2', 'อาจารย์สมหญิง', '1', '2567', 'การออกกำลังกายเพื่อสุขภาพ', '02-1-2567-demo2'),
  ('03', 'กลุ่มที่ 3', 'อาจารย์วิชัย', '1', '2567', 'การออกกำลังกายเพื่อสุขภาพ', '03-1-2567-demo3')
ON CONFLICT (class_code) DO NOTHING;

-- Insert admin user (username: Admin, password: 1234)
INSERT INTO admins (username, password_hash, role) VALUES
  ('Admin', '1234', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;

-- Create policies for students table
CREATE POLICY "Public read access for students" ON students FOR SELECT USING (true);
CREATE POLICY "Public insert access for students" ON students FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update access for students" ON students FOR UPDATE USING (true);

-- Create policies for test_results table  
CREATE POLICY "Public read access for test results" ON test_results FOR SELECT USING (true);
CREATE POLICY "Public insert access for test results" ON test_results FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update access for test results" ON test_results FOR UPDATE USING (true);

-- Sample student data (10 Thai students) with password codes
INSERT INTO students (id, student_id, first_name, last_name, student_number, section, semester, academic_year, email, password_code, class_code) VALUES
  ('11111111-1111-1111-1111-111111111111', '65001234567', 'สมชาย', 'ใจดี', 1, '01', '1', '2567', '65001234567@mail.rmutt.ac.th', 'ABC123', '01-1-2567-demo1'),
  ('22222222-2222-2222-2222-222222222222', '65001234568', 'สมหญิง', 'รักเรียน', 2, '01', '1', '2567', '65001234568@mail.rmutt.ac.th', 'DEF456', '01-1-2567-demo1'),
  ('33333333-3333-3333-3333-333333333333', '65001234569', 'วิชัย', 'มานะดี', 3, '01', '1', '2567', '65001234569@mail.rmutt.ac.th', 'GHI789', '01-1-2567-demo1'),
  ('44444444-4444-4444-4444-444444444444', '65001234570', 'พรรณี', 'สุขใส', 4, '01', '1', '2567', '65001234570@mail.rmutt.ac.th', 'JKL012', '01-1-2567-demo1'),
  ('55555555-5555-5555-5555-555555555555', '65001234571', 'กิตติ', 'เจริญดี', 5, '01', '1', '2567', '65001234571@mail.rmutt.ac.th', 'MNO345', '01-1-2567-demo1'),
  ('66666666-6666-6666-6666-666666666666', '65001234572', 'นิตยา', 'มั่นคง', 6, '02', '1', '2567', '65001234572@mail.rmutt.ac.th', 'PQR678', '02-1-2567-demo2'),
  ('77777777-7777-7777-7777-777777777777', '65001234573', 'ประเสริฐ', 'ดีใจ', 7, '02', '1', '2567', '65001234573@mail.rmutt.ac.th', 'STU901', '02-1-2567-demo2'),
  ('88888888-8888-8888-8888-888888888888', '65001234574', 'มาลัย', 'งดงาม', 8, '02', '1', '2567', '65001234574@mail.rmutt.ac.th', 'VWX234', '02-1-2567-demo2'),
  ('99999999-9999-9999-9999-999999999999', '65001234575', 'อานันท์', 'สบายดี', 9, '02', '1', '2567', '65001234575@mail.rmutt.ac.th', 'YZA567', '02-1-2567-demo2'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '65001234576', 'วารี', 'ใสสะอาด', 10, '02', '1', '2567', '65001234576@mail.rmutt.ac.th', 'BCD890', '02-1-2567-demo2')
ON CONFLICT (student_id) DO NOTHING;

-- Sample test results for some students
INSERT INTO test_results (student_id, test_type, completed, height, weight, bmi_value, bmi_category, score, assessment_level) VALUES
  -- Student 1: Completed BMI test
  ('11111111-1111-1111-1111-111111111111', 'bmi', true, 170.0, 65.0, 22.49, 'normal', 85.0, 'good'),
  
  -- Student 1: Completed sit-reach test
  ('11111111-1111-1111-1111-111111111111', 'sit-reach', true, null, null, null, null, 15.5, 'average'),
  
  -- Student 2: Completed BMI test
  ('22222222-2222-2222-2222-222222222222', 'bmi', true, 165.0, 55.0, 20.20, 'normal', 90.0, 'excellent'),
  
  -- Student 3: Completed BMI and hand grip
  ('33333333-3333-3333-3333-333333333333', 'bmi', true, 175.0, 70.0, 22.86, 'normal', 80.0, 'good'),
  ('33333333-3333-3333-3333-333333333333', 'hand-grip', true, null, null, null, null, 35.5, 'good'),
  
  -- Student 4: Completed all tests
  ('44444444-4444-4444-4444-444444444444', 'bmi', true, 160.0, 50.0, 19.53, 'normal', 95.0, 'excellent'),
  ('44444444-4444-4444-4444-444444444444', 'sit-reach', true, null, null, null, null, 18.0, 'good'),
  ('44444444-4444-4444-4444-444444444444', 'hand-grip', true, null, null, null, null, 28.0, 'average'),
  ('44444444-4444-4444-4444-444444444444', 'chair-stand', true, null, null, null, null, 15.0, 'good'),
  ('44444444-4444-4444-4444-444444444444', 'step-test', true, null, null, null, null, 85.0, 'good')
ON CONFLICT DO NOTHING;

-- Sample incomplete test results (started but not completed)
INSERT INTO test_results (student_id, test_type, completed) VALUES
  ('55555555-5555-5555-5555-555555555555', 'bmi', false),
  ('66666666-6666-6666-6666-666666666666', 'bmi', false),
  ('77777777-7777-7777-7777-777777777777', 'sit-reach', false)
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_students_section ON students(section);
CREATE INDEX IF NOT EXISTS idx_test_results_student_id ON test_results(student_id);
CREATE INDEX IF NOT EXISTS idx_test_results_test_type ON test_results(test_type);

-- Success message
SELECT 'Database setup completed successfully! 🎉' as status;