-- =====================================================
-- CUIDAR BEM - DATABASE SCHEMA FOR SUPABASE
-- Sistema de Cuidado com Amor e Segurança
-- =====================================================

-- ===== USERS TABLE =====
-- Stores both Responsible and Elderly users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  user_type VARCHAR(50) NOT NULL CHECK (user_type IN ('responsible', 'elderly')),
  age INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- ===== ELDERLY PROFILE TABLE =====
-- Additional details for elderly users
CREATE TABLE elderly_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  blood_type VARCHAR(5),
  health_conditions TEXT,
  allergies TEXT,
  medications_notes TEXT,
  primary_doctor_name VARCHAR(255),
  primary_doctor_phone VARCHAR(20),
  emergency_contact VARCHAR(255),
  emergency_phone VARCHAR(20),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== RESPONSIBLE - ELDERLY RELATIONSHIP =====
-- Links responsible users to elderly users they care for
CREATE TABLE responsible_elderly_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  responsible_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  relationship VARCHAR(100),
  is_primary_caregiver BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(responsible_id, elderly_id)
);

-- ===== FAMILY MEMBERS TABLE =====
-- Stores family members and caregivers contacts
CREATE TABLE family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  relationship VARCHAR(100),
  whatsapp_phone VARCHAR(20),
  email VARCHAR(255),
  is_emergency_contact BOOLEAN DEFAULT FALSE,
  notification_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== TASKS TABLE =====
-- Daily tasks and routines for elderly
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL CHECK (category IN ('med', 'health', 'hygiene', 'activity', 'other')),
  scheduled_time TIME,
  scheduled_date DATE,
  reminder_minutes_before INT DEFAULT 20,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  completed_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  frequency VARCHAR(50) CHECK (frequency IN ('daily', 'weekly', 'specific', 'once')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== HEALTH METRICS TABLE =====
-- Daily health measurements for elderly
CREATE TABLE health_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recorded_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  metric_type VARCHAR(100) NOT NULL CHECK (metric_type IN ('blood_pressure', 'glucose', 'weight', 'temperature', 'heart_rate', 'oxygen_saturation')),
  value_1 DECIMAL(10, 2),
  value_2 DECIMAL(10, 2),
  unit VARCHAR(50),
  notes TEXT,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== MEDICATIONS TABLE =====
-- Medication records and history
CREATE TABLE medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prescribed_by VARCHAR(255),
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100),
  description TEXT,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== MEDICAL APPOINTMENTS TABLE =====
-- Scheduled medical consultations
CREATE TABLE medical_appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_name VARCHAR(255) NOT NULL,
  specialty VARCHAR(255),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  location VARCHAR(255),
  notes TEXT,
  status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no-show')),
  reminded_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== ACTIVITY LOG TABLE =====
-- Tracks all activities and actions in the system
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action_type VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  description TEXT,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== WHATSAPP MESSAGES TABLE =====
-- Store sent WhatsApp messages history
CREATE TABLE whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sent_by_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_phone VARCHAR(20) NOT NULL,
  recipient_name VARCHAR(255),
  message_text TEXT NOT NULL,
  message_type VARCHAR(50) CHECK (message_type IN ('reminder', 'alert', 'notification', 'custom', 'sos')),
  delivery_status VARCHAR(50) DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed')),
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP,
  failure_reason TEXT
);

-- ===== NOTIFICATIONS TABLE =====
-- Internal system notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  elderly_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  notification_type VARCHAR(50) CHECK (notification_type IN ('reminder', 'alert', 'urgent', 'info')),
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  action_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== SOS ALERTS TABLE =====
-- Emergency SOS requests
CREATE TABLE sos_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elderly_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'responded', 'resolved', 'false_alarm')),
  location_latitude DECIMAL(10, 8),
  location_longitude DECIMAL(11, 8),
  details TEXT,
  responded_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  responded_at TIMESTAMP,
  resolved_at TIMESTAMP
);

-- ===== SETTINGS TABLE =====
-- User preferences and settings
CREATE TABLE user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  notifications_enabled BOOLEAN DEFAULT TRUE,
  dark_mode BOOLEAN DEFAULT FALSE,
  language VARCHAR(10) DEFAULT 'pt-BR',
  timezone VARCHAR(50) DEFAULT 'America/Sao_Paulo',
  whatsapp_alerts_enabled BOOLEAN DEFAULT TRUE,
  daily_report_enabled BOOLEAN DEFAULT FALSE,
  daily_report_time TIME DEFAULT '19:00:00',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== INDEXES FOR PERFORMANCE =====
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_responsible_elderly ON responsible_elderly_links(responsible_id, elderly_id);
CREATE INDEX idx_family_elderly ON family_members(elderly_id);
CREATE INDEX idx_tasks_elderly_date ON tasks(elderly_id, scheduled_date);
CREATE INDEX idx_tasks_elderly_completed ON tasks(elderly_id, is_completed);
CREATE INDEX idx_health_metrics_elderly ON health_metrics(elderly_id, recorded_at);
CREATE INDEX idx_medications_elderly ON medications(elderly_id, is_active);
CREATE INDEX idx_appointments_elderly_date ON medical_appointments(elderly_id, appointment_date);
CREATE INDEX idx_activity_logs_elderly ON activity_logs(elderly_id, created_at);
CREATE INDEX idx_whatsapp_messages_elderly ON whatsapp_messages(elderly_id, sent_at);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_sos_alerts_elderly ON sos_alerts(elderly_id, triggered_at);

-- ===== SAMPLE DATA =====
-- Insert sample user (Responsible)
INSERT INTO users (email, password_hash, full_name, user_type, age) VALUES
('pedro@email.com', '$2b$10$hash', 'Ana Paula Silva', 'responsible', 45);

-- Insert sample elderly user
INSERT INTO users (email, password_hash, full_name, user_type, age) VALUES
('idoso@email.com', '$2b$10$hash', 'José Antônio Silva', 'elderly', 82);

-- Insert elderly profile
INSERT INTO elderly_profiles (user_id, blood_type, health_conditions, allergies, primary_doctor_name, primary_doctor_phone) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'A+',
  'Hipertensão, Diabetes Tipo 2',
  'Penicilina',
  'Dr. Carlos Mendes',
  '+55 31 98765-4321'
);

-- Link responsible to elderly
INSERT INTO responsible_elderly_links (responsible_id, elderly_id, relationship, is_primary_caregiver) VALUES
(
  (SELECT id FROM users WHERE email = 'pedro@email.com'),
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Filha',
  TRUE
);

-- Insert family members
INSERT INTO family_members (elderly_id, name, relationship, whatsapp_phone, is_emergency_contact, notification_enabled) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Ana Paula Silva',
  'Filha',
  '+55 31 98807-7126',
  TRUE,
  TRUE
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Roberto Silva',
  'Filho',
  '+55 31 99999-1111',
  FALSE,
  TRUE
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Maria Clara Silva',
  'Esposa',
  '+55 31 98888-2222',
  FALSE,
  TRUE
);

-- Insert sample tasks
INSERT INTO tasks (elderly_id, created_by_id, title, description, category, scheduled_time, scheduled_date, reminder_minutes_before, frequency) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  (SELECT id FROM users WHERE email = 'pedro@email.com'),
  'Tomar Losartana 50mg',
  'Com meio copo de água, preferência pela manhã',
  'med',
  '07:00:00',
  CURRENT_DATE,
  20,
  'daily'
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  (SELECT id FROM users WHERE email = 'pedro@email.com'),
  'Aferir pressão arterial',
  'Registrar resultado no caderno e informar responsável se anormal',
  'health',
  '09:00:00',
  CURRENT_DATE,
  10,
  'daily'
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  (SELECT id FROM users WHERE email = 'pedro@email.com'),
  'Tomar banho',
  'Usar água morna, atenção com segurança no banheiro',
  'hygiene',
  '10:00:00',
  CURRENT_DATE,
  0,
  'daily'
);

-- Insert sample medications
INSERT INTO medications (elderly_id, prescribed_by, medication_name, dosage, start_date, is_active) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Dr. Carlos Mendes',
  'Losartana',
  '50mg',
  CURRENT_DATE - INTERVAL '180 days',
  TRUE
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Dr. Carlos Mendes',
  'Metformina',
  '850mg',
  CURRENT_DATE - INTERVAL '180 days',
  TRUE
);

-- Insert sample medical appointments
INSERT INTO medical_appointments (elderly_id, doctor_name, specialty, appointment_date, appointment_time, location, status) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'Dr. Carlos Mendes',
  'Cardiologia',
  CURRENT_DATE + INTERVAL '3 days',
  '09:30:00',
  'Hospital Santa Casa, sala 203',
  'scheduled'
);

-- Insert sample health metrics
INSERT INTO health_metrics (elderly_id, metric_type, value_1, value_2, unit, notes) VALUES
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'blood_pressure',
  120,
  80,
  'mmHg',
  'Medição matinal'
),
(
  (SELECT id FROM users WHERE email = 'idoso@email.com'),
  'glucose',
  98,
  NULL,
  'mg/dL',
  'Glicemia em jejum'
);

-- Insert user settings
INSERT INTO user_settings (user_id, notifications_enabled, language) VALUES
((SELECT id FROM users WHERE email = 'pedro@email.com'), TRUE, 'pt-BR'),
((SELECT id FROM users WHERE email = 'idoso@email.com'), TRUE, 'pt-BR');

-- ===== ROW LEVEL SECURITY (RLS) POLICIES =====
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE elderly_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE responsible_elderly_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- Responsible can read elderly they care for
CREATE POLICY "Responsible can read their elderly" ON elderly_profiles
  FOR SELECT USING (
    user_id IN (
      SELECT elderly_id FROM responsible_elderly_links 
      WHERE responsible_id = auth.uid()
    )
  );

-- Tasks accessible by responsible and elderly
CREATE POLICY "Elderly and responsible can read tasks" ON tasks
  FOR SELECT USING (
    elderly_id = auth.uid() OR
    elderly_id IN (
      SELECT elderly_id FROM responsible_elderly_links 
      WHERE responsible_id = auth.uid()
    )
  );

-- ===== COMMENT TABLE DEFINITIONS =====
COMMENT ON TABLE users IS 'Stores all users (Responsible and Elderly)';
COMMENT ON TABLE elderly_profiles IS 'Additional info for elderly users including health conditions and allergies';
COMMENT ON TABLE tasks IS 'Daily tasks and routines with reminders and completion status';
COMMENT ON TABLE health_metrics IS 'Health measurements like blood pressure, glucose, weight, temperature';
COMMENT ON TABLE medications IS 'Medications list with dosage and dates';
COMMENT ON TABLE medical_appointments IS 'Doctor appointments with date, time, and specialist info';
COMMENT ON TABLE whatsapp_messages IS 'WhatsApp message sending history for family notifications';
COMMENT ON TABLE notifications IS 'Internal system notifications for reminders and alerts';
COMMENT ON TABLE sos_alerts IS 'Emergency SOS alerts triggered by elderly users';
