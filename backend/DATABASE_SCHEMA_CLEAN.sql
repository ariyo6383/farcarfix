-- ============================================
-- FAR CAR FIX - CLEAN DATABASE SCHEMA
-- PostgreSQL Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. VEHICLE ISSUES TABLE
-- Stores vehicle problems with repair solutions
-- ============================================
CREATE TABLE vehicle_issues (
    issue_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    component_name VARCHAR(100) NOT NULL,
    issue_name VARCHAR(255) NOT NULL,
    cause_description TEXT NOT NULL,
    repair_steps JSONB NOT NULL,  -- Array of repair step objects
    reference_images TEXT[],       -- Array of image URLs
    severity_level VARCHAR(20) NOT NULL CHECK (severity_level IN ('low', 'medium', 'high')),
    danger_alert BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_vehicle_issues_component ON vehicle_issues(component_name);
CREATE INDEX idx_vehicle_issues_severity ON vehicle_issues(severity_level);

-- ============================================
-- 2. USER REPORTS TABLE
-- Stores user-submitted diagnosis reports
-- ============================================
CREATE TABLE user_reports (
    report_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    image_url TEXT NOT NULL,
    predicted_issue_id UUID REFERENCES vehicle_issues(issue_id) ON DELETE SET NULL,
    ai_confidence_score DECIMAL(5, 4),  -- 0.0000 to 1.0000
    upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'unresolved', 'mechanic_requested'))
);

-- Indexes for performance
CREATE INDEX idx_user_reports_user ON user_reports(user_id);
CREATE INDEX idx_user_reports_issue ON user_reports(predicted_issue_id);
CREATE INDEX idx_user_reports_timestamp ON user_reports(upload_timestamp DESC);
CREATE INDEX idx_user_reports_status ON user_reports(status);

-- ============================================
-- 3. MECHANICS TABLE
-- Stores mechanic profiles and availability
-- ============================================
CREATE TABLE mechanics (
    mechanic_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    expertise TEXT[] NOT NULL,  -- Array of specializations
    phone VARCHAR(20) NOT NULL,
    location_lat DECIMAL(10, 8) NOT NULL,
    location_long DECIMAL(11, 8) NOT NULL,
    availability_status VARCHAR(50) DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'offline')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_mechanics_location ON mechanics(location_lat, location_long);
CREATE INDEX idx_mechanics_availability ON mechanics(availability_status);

-- ============================================
-- 4. FLAGGED UPLOADS TABLE
-- Stores flagged/invalid image uploads
-- ============================================
CREATE TABLE flagged_uploads (
    flag_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    image_url TEXT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_flagged_uploads_user ON flagged_uploads(user_id);
CREATE INDEX idx_flagged_uploads_timestamp ON flagged_uploads(timestamp DESC);

-- ============================================
-- 5. API LOGS TABLE
-- Stores API request logs for monitoring
-- ============================================
CREATE TABLE api_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    endpoint VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status INTEGER NOT NULL,
    message TEXT
);

-- Indexes for performance
CREATE INDEX idx_api_logs_endpoint ON api_logs(endpoint);
CREATE INDEX idx_api_logs_timestamp ON api_logs(timestamp DESC);
CREATE INDEX idx_api_logs_status ON api_logs(status);

-- ============================================
-- TRIGGERS FOR AUTO-UPDATE TIMESTAMPS
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_vehicle_issues_updated_at 
    BEFORE UPDATE ON vehicle_issues 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mechanics_updated_at 
    BEFORE UPDATE ON mechanics 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert sample vehicle issues
INSERT INTO vehicle_issues (component_name, issue_name, cause_description, repair_steps, reference_images, severity_level, danger_alert) VALUES
(
    'engine',
    'Engine Won''t Start',
    'Dead battery, faulty starter motor, fuel system issue, or ignition switch problem',
    '[
        {"step": 1, "description": "Check the battery terminals for corrosion. Clean white/green buildup with a wire brush.", "tip": "Turn on headlights - if dim or off, battery is likely dead."},
        {"step": 2, "description": "Attempt a jump start. Connect jumper cables: Red to positive (+), Black to negative (-). Start the working car first, then yours.", "tip": "Wait 2-3 minutes before attempting to start."},
        {"step": 3, "description": "Listen for sounds when turning the key. Clicking = starter issue. Complete silence = electrical problem. Grinding = flywheel damage."},
        {"step": 4, "description": "Check fuel level. Ensure you have enough fuel. Fuel gauge may be faulty."}
    ]'::jsonb,
    ARRAY['https://example.com/images/dead-battery.jpg', 'https://example.com/images/jump-start.jpg'],
    'medium',
    false
),
(
    'tire',
    'Flat Tire',
    'Puncture from sharp object, valve stem leak, tire sidewall damage, or worn tire',
    '[
        {"step": 1, "description": "Find a safe location on flat, stable ground away from traffic. Turn on hazard lights.", "tip": "Never change a tire on a slope or soft ground."},
        {"step": 2, "description": "Gather tools: spare tire, jack, and lug wrench from trunk. Check spare tire pressure."},
        {"step": 3, "description": "Loosen lug nuts while tire is on ground (counterclockwise). Don''t remove yet."},
        {"step": 4, "description": "Place jack under frame near flat tire. Raise until tire is 6 inches off ground."},
        {"step": 5, "description": "Remove lug nuts, replace tire, hand-tighten nuts in star pattern, lower car, fully tighten."}
    ]'::jsonb,
    ARRAY['https://example.com/images/flat-tire.jpg', 'https://example.com/images/tire-change.jpg'],
    'medium',
    false
),
(
    'battery',
    'Dead Battery',
    'Lights left on, old battery, alternator failure, or parasitic drain',
    '[
        {"step": 1, "description": "Confirm battery issue. Turn the key - if you hear clicking or nothing, battery is likely dead.", "tip": "Dashboard lights dim or flickering also indicate low battery."},
        {"step": 2, "description": "Get jump cables and another vehicle. Position cars close but not touching."},
        {"step": 3, "description": "Connect cables correctly: Red to dead battery +, Red to good battery +, Black to good battery -, Black to metal ground on dead car."},
        {"step": 4, "description": "Start working car, wait 2 minutes, then try starting dead car. Let it run 15+ minutes to charge."}
    ]'::jsonb,
    ARRAY['https://example.com/images/dead-battery-2.jpg', 'https://example.com/images/jump-cables.jpg'],
    'low',
    false
),
(
    'brakes',
    'Squeaking Brakes',
    'Worn brake pads, dust/debris on rotors, glazed rotors, or humidity/moisture',
    '[
        {"step": 1, "description": "Identify the sound. Squealing when braking = usually worn pads. Grinding = metal-on-metal (urgent!).", "tip": "Morning squeak that goes away is often just moisture."},
        {"step": 2, "description": "Visual inspection. Look through wheel spokes. Brake pad should be at least 1/4 inch thick."},
        {"step": 3, "description": "Test brake feel. Soft/spongy pedal = possible fluid leak. Vibration = warped rotors."},
        {"step": 4, "description": "Plan replacement. If pads are thin, schedule replacement soon. Continued driving damages rotors."}
    ]'::jsonb,
    ARRAY['https://example.com/images/brake-pads.jpg', 'https://example.com/images/brake-inspection.jpg'],
    'medium',
    false
),
(
    'engine',
    'Engine Overheating',
    'Low coolant level, faulty thermostat, broken water pump, or radiator blockage',
    '[
        {"step": 1, "description": "Pull over safely. Turn on hazards and find a safe spot immediately. Turn off A/C and turn heater on full blast to draw heat away.", "tip": "DO NOT open the hood immediately - wait 15-20 minutes."},
        {"step": 2, "description": "Check coolant level. Once cool, open the coolant reservoir (NOT radiator cap). Top up with coolant or water if low."},
        {"step": 3, "description": "Look for leaks. Check under the car for puddles. Green/orange fluid indicates coolant leak."},
        {"step": 4, "description": "Inspect radiator fan. With engine running, check if fan spins. If not, there may be an electrical or fan motor issue."}
    ]'::jsonb,
    ARRAY['https://example.com/images/overheating-engine.jpg', 'https://example.com/images/coolant-check.jpg'],
    'high',
    true
);

-- Insert sample mechanics
INSERT INTO mechanics (name, expertise, phone, location_lat, location_long, availability_status) VALUES
('John''s Auto Repair', ARRAY['engine', 'transmission', 'electrical'], '+1-555-0101', 40.7128, -74.0060, 'available'),
('Quick Fix Mechanics', ARRAY['brakes', 'tires', 'suspension'], '+1-555-0102', 40.7580, -73.9855, 'available'),
('Expert Car Service', ARRAY['engine', 'diagnostics', 'air conditioning'], '+1-555-0103', 40.7489, -73.9680, 'busy'),
('Mobile Mechanic Pro', ARRAY['battery', 'starter', 'alternator'], '+1-555-0104', 40.7614, -73.9776, 'available'),
('All-in-One Auto', ARRAY['engine', 'brakes', 'transmission', 'electrical'], '+1-555-0105', 40.7282, -73.7949, 'offline');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all tables
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check vehicle issues
-- SELECT issue_id, component_name, issue_name, severity_level FROM vehicle_issues;

-- Check mechanics
-- SELECT mechanic_id, name, expertise, availability_status FROM mechanics;

-- ============================================
-- RELATIONSHIP DIAGRAM
-- ============================================

/*
┌─────────────────────┐
│  vehicle_issues     │
│  ─────────────────  │
│  issue_id (PK)      │
│  component_name     │
│  issue_name         │
│  cause_description  │
│  repair_steps       │
│  reference_images   │
│  severity_level     │
│  danger_alert       │
└──────────┬──────────┘
           │
           │ 1:N (One issue can have many reports)
           │
           ▼
┌─────────────────────┐
│  user_reports       │
│  ─────────────────  │
│  report_id (PK)     │
│  user_id            │
│  image_url          │
│  predicted_issue_id │◄─── FK to vehicle_issues.issue_id
│  ai_confidence_score│
│  upload_timestamp   │
│  status             │
└─────────────────────┘

┌─────────────────────┐
│  mechanics          │
│  ─────────────────  │
│  mechanic_id (PK)   │
│  name               │
│  expertise          │
│  phone              │
│  location_lat       │
│  location_long      │
│  availability_status│
└─────────────────────┘

┌─────────────────────┐
│  flagged_uploads    │
│  ─────────────────  │
│  flag_id (PK)       │
│  user_id            │
│  image_url          │
│  reason             │
│  timestamp          │
└─────────────────────┘

┌─────────────────────┐
│  api_logs           │
│  ─────────────────  │
│  log_id (PK)        │
│  endpoint           │
│  timestamp          │
│  status             │
│  message            │
└─────────────────────┘
*/
