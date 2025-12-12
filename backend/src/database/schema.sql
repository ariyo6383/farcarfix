-- Far Car Fix Database Schema
-- PostgreSQL Database Schema for AI-Based Vehicle Breakdown Assistant

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. VEHICLE ISSUES TABLE
-- ============================================
CREATE TABLE vehicle_issues (
    issue_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    component_name VARCHAR(100) NOT NULL,
    issue_name VARCHAR(255) NOT NULL,
    cause_description TEXT NOT NULL,
    repair_steps JSONB NOT NULL, -- Array of {step_no, description, image_url, tip}
    reference_images TEXT[], -- Array of image URLs
    severity_level VARCHAR(20) NOT NULL CHECK (severity_level IN ('low', 'medium', 'high')),
    danger_alert BOOLEAN DEFAULT FALSE,
    estimated_cost_min DECIMAL(10, 2),
    estimated_cost_max DECIMAL(10, 2),
    estimated_time_minutes INTEGER,
    keywords TEXT[], -- For search optimization
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Indexes for vehicle_issues
CREATE INDEX idx_vehicle_issues_component ON vehicle_issues(component_name);
CREATE INDEX idx_vehicle_issues_severity ON vehicle_issues(severity_level);
CREATE INDEX idx_vehicle_issues_keywords ON vehicle_issues USING GIN(keywords);
CREATE INDEX idx_vehicle_issues_active ON vehicle_issues(is_active);

-- ============================================
-- 2. USERS TABLE
-- ============================================
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    profile_image_url TEXT,
    vehicle_make VARCHAR(100),
    vehicle_model VARCHAR(100),
    vehicle_year INTEGER,
    vehicle_vin VARCHAR(50),
    location_lat DECIMAL(10, 8),
    location_long DECIMAL(11, 8),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_location ON users(location_lat, location_long);

-- ============================================
-- 3. USER REPORTS TABLE
-- ============================================
CREATE TABLE user_reports (
    report_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    predicted_issue_id UUID REFERENCES vehicle_issues(issue_id) ON DELETE SET NULL,
    ai_confidence_score DECIMAL(5, 4), -- 0.0000 to 1.0000
    user_description TEXT,
    detected_component VARCHAR(100),
    upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'unresolved', 'mechanic_requested', 'in_progress', 'completed')),
    resolution_notes TEXT,
    resolved_at TIMESTAMP,
    location_lat DECIMAL(10, 8),
    location_long DECIMAL(11, 8),
    is_flagged BOOLEAN DEFAULT FALSE
);

-- Indexes for user_reports
CREATE INDEX idx_user_reports_user ON user_reports(user_id);
CREATE INDEX idx_user_reports_issue ON user_reports(predicted_issue_id);
CREATE INDEX idx_user_reports_status ON user_reports(status);
CREATE INDEX idx_user_reports_timestamp ON user_reports(upload_timestamp DESC);
CREATE INDEX idx_user_reports_flagged ON user_reports(is_flagged);

-- ============================================
-- 4. MECHANICS TABLE
-- ============================================
CREATE TABLE mechanics (
    mechanic_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    expertise TEXT[], -- Array of specializations
    certifications JSONB, -- {name, issuer, date, expiry}
    location_lat DECIMAL(10, 8) NOT NULL,
    location_long DECIMAL(11, 8) NOT NULL,
    service_radius_km DECIMAL(5, 2) DEFAULT 50.0,
    availability_status VARCHAR(50) DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'offline', 'on_call')),
    rating DECIMAL(3, 2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    total_jobs INTEGER DEFAULT 0,
    profile_image_url TEXT,
    business_name VARCHAR(255),
    license_number VARCHAR(100),
    insurance_details JSONB,
    hourly_rate DECIMAL(10, 2),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP
);

-- Indexes for mechanics
CREATE INDEX idx_mechanics_location ON mechanics(location_lat, location_long);
CREATE INDEX idx_mechanics_availability ON mechanics(availability_status);
CREATE INDEX idx_mechanics_rating ON mechanics(rating DESC);
CREATE INDEX idx_mechanics_expertise ON mechanics USING GIN(expertise);
CREATE INDEX idx_mechanics_active ON mechanics(is_active, is_verified);

-- ============================================
-- 5. MECHANIC REQUESTS TABLE
-- ============================================
CREATE TABLE mechanic_requests (
    request_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES user_reports(report_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    mechanic_id UUID REFERENCES mechanics(mechanic_id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled')),
    urgency_level VARCHAR(20) DEFAULT 'normal' CHECK (urgency_level IN ('low', 'normal', 'high', 'emergency')),
    location_lat DECIMAL(10, 8) NOT NULL,
    location_long DECIMAL(11, 8) NOT NULL,
    location_address TEXT,
    estimated_arrival_time TIMESTAMP,
    actual_arrival_time TIMESTAMP,
    completion_time TIMESTAMP,
    cost_estimate DECIMAL(10, 2),
    final_cost DECIMAL(10, 2),
    payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'cancelled')),
    user_notes TEXT,
    mechanic_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for mechanic_requests
CREATE INDEX idx_mechanic_requests_report ON mechanic_requests(report_id);
CREATE INDEX idx_mechanic_requests_user ON mechanic_requests(user_id);
CREATE INDEX idx_mechanic_requests_mechanic ON mechanic_requests(mechanic_id);
CREATE INDEX idx_mechanic_requests_status ON mechanic_requests(status);
CREATE INDEX idx_mechanic_requests_created ON mechanic_requests(created_at DESC);

-- ============================================
-- 6. RATINGS AND REVIEWS TABLE
-- ============================================
CREATE TABLE ratings_reviews (
    review_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES mechanic_requests(request_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    mechanic_id UUID NOT NULL REFERENCES mechanics(mechanic_id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    response_time_rating INTEGER CHECK (response_time_rating >= 1 AND response_time_rating <= 5),
    professionalism_rating INTEGER CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    would_recommend BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for ratings_reviews
CREATE INDEX idx_ratings_mechanic ON ratings_reviews(mechanic_id);
CREATE INDEX idx_ratings_user ON ratings_reviews(user_id);
CREATE INDEX idx_ratings_request ON ratings_reviews(request_id);

-- ============================================
-- 7. FLAGGED UPLOADS TABLE
-- ============================================
CREATE TABLE flagged_uploads (
    flag_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    report_id UUID REFERENCES user_reports(report_id) ON DELETE SET NULL,
    image_url TEXT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    reason_category VARCHAR(50) CHECK (reason_category IN ('non_vehicle_image', 'blurry', 'unclear_component', 'inappropriate', 'duplicate', 'low_quality')),
    ai_detection_confidence DECIMAL(5, 4),
    flagged_by VARCHAR(50) DEFAULT 'system' CHECK (flagged_by IN ('system', 'user', 'admin', 'mechanic')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'rejected')),
    admin_notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    reviewed_by UUID
);

-- Indexes for flagged_uploads
CREATE INDEX idx_flagged_uploads_user ON flagged_uploads(user_id);
CREATE INDEX idx_flagged_uploads_status ON flagged_uploads(status);
CREATE INDEX idx_flagged_uploads_category ON flagged_uploads(reason_category);
CREATE INDEX idx_flagged_uploads_timestamp ON flagged_uploads(timestamp DESC);

-- ============================================
-- 8. API LOGS TABLE
-- ============================================
CREATE TABLE api_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL,
    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_body JSONB,
    response_status INTEGER,
    response_time_ms INTEGER,
    error_message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN DEFAULT TRUE
);

-- Indexes for api_logs
CREATE INDEX idx_api_logs_endpoint ON api_logs(endpoint);
CREATE INDEX idx_api_logs_timestamp ON api_logs(timestamp DESC);
CREATE INDEX idx_api_logs_user ON api_logs(user_id);
CREATE INDEX idx_api_logs_status ON api_logs(response_status);

-- ============================================
-- 9. AI TRAINING DATA TABLE
-- ============================================
CREATE TABLE ai_training_data (
    training_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_url TEXT NOT NULL,
    component_name VARCHAR(100) NOT NULL,
    issue_id UUID REFERENCES vehicle_issues(issue_id) ON DELETE SET NULL,
    labels JSONB NOT NULL, -- {component, issue, severity, bounding_boxes}
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID,
    source VARCHAR(50) DEFAULT 'user_upload' CHECK (source IN ('user_upload', 'manual_entry', 'external_dataset', 'mechanic_verified')),
    quality_score DECIMAL(3, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for ai_training_data
CREATE INDEX idx_ai_training_component ON ai_training_data(component_name);
CREATE INDEX idx_ai_training_verified ON ai_training_data(is_verified);
CREATE INDEX idx_ai_training_issue ON ai_training_data(issue_id);

-- ============================================
-- 10. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    mechanic_id UUID REFERENCES mechanics(mechanic_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('report_update', 'mechanic_assigned', 'mechanic_arrived', 'job_completed', 'payment_received', 'review_received', 'system_alert')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_id UUID, -- Can reference report_id, request_id, etc.
    is_read BOOLEAN DEFAULT FALSE,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP
);

-- Indexes for notifications
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_mechanic ON notifications(mechanic_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_vehicle_issues_updated_at BEFORE UPDATE ON vehicle_issues FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mechanics_updated_at BEFORE UPDATE ON mechanics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mechanic_requests_updated_at BEFORE UPDATE ON mechanic_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ratings_reviews_updated_at BEFORE UPDATE ON ratings_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_training_data_updated_at BEFORE UPDATE ON ai_training_data FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert sample vehicle issues
INSERT INTO vehicle_issues (component_name, issue_name, cause_description, repair_steps, reference_images, severity_level, danger_alert, estimated_cost_min, estimated_cost_max, estimated_time_minutes, keywords) VALUES
('engine', 'Engine Won''t Start', 'Dead battery, faulty starter motor, fuel system issue, or ignition switch problem', 
'[
  {"step_no": 1, "description": "Check the battery terminals for corrosion. Clean white/green buildup with a wire brush.", "tip": "Turn on headlights - if dim or off, battery is likely dead."},
  {"step_no": 2, "description": "Attempt a jump start. Connect jumper cables: Red to positive (+), Black to negative (-). Start the working car first, then yours.", "tip": "Wait 2-3 minutes before attempting to start."},
  {"step_no": 3, "description": "Listen for sounds when turning the key. Clicking = starter issue. Complete silence = electrical problem. Grinding = flywheel damage."},
  {"step_no": 4, "description": "Check fuel level. Ensure you have enough fuel. Fuel gauge may be faulty."}
]'::jsonb,
ARRAY['https://example.com/images/dead-battery.jpg', 'https://example.com/images/jump-start.jpg'],
'medium', false, 50.00, 300.00, 30,
ARRAY['engine', 'start', 'battery', 'dead', 'wont start', 'no start']),

('tire', 'Flat Tire', 'Puncture from sharp object, valve stem leak, tire sidewall damage, or worn tire',
'[
  {"step_no": 1, "description": "Find a safe location on flat, stable ground away from traffic. Turn on hazard lights.", "tip": "Never change a tire on a slope or soft ground."},
  {"step_no": 2, "description": "Gather tools: spare tire, jack, and lug wrench from trunk. Check spare tire pressure."},
  {"step_no": 3, "description": "Loosen lug nuts while tire is on ground (counterclockwise). Don''t remove yet."},
  {"step_no": 4, "description": "Place jack under frame near flat tire. Raise until tire is 6 inches off ground."},
  {"step_no": 5, "description": "Remove lug nuts, replace tire, hand-tighten nuts in star pattern, lower car, fully tighten."}
]'::jsonb,
ARRAY['https://example.com/images/flat-tire.jpg', 'https://example.com/images/tire-change.jpg'],
'medium', false, 20.00, 150.00, 20,
ARRAY['tire', 'flat', 'puncture', 'spare', 'wheel']);

-- More sample data can be added as needed
