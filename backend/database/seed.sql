-- =================================================================
-- NexusWellness SaaS Platform - Default Demonstration Data
-- =================================================================

USE wellness_platform;

-- Default Categories
INSERT INTO categories (id, slug, name, description, icon, suggested_theme, is_active) VALUES
('cat-nutrition', 'nutrition', 'Nutrition & Dietetics', 'Certified clinical nutritionists, dietitians, and metabolic coaches.', 'Apple', 'warm-vitality', 1),
('cat-dermatology', 'dermatology', 'Dermatology & Skin Health', 'Board-certified medical dermatologists and skin specialists.', 'Sparkles', 'clinical-clean', 1),
('cat-lifestyle', 'lifestyle-coaching', 'Lifestyle & Wellness Coaching', 'Certified coaches guiding sleep recovery, stress resilience, and habits.', 'Activity', 'zen-wellness', 1),
('cat-clinics', 'dermatology-clinics', 'Specialized Clinics & Centers', 'Multidisciplinary aesthetic and medical dermatology centers.', 'Building2', 'modern-slate', 1)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Demo Administrator (Password: Admin123!)
INSERT INTO users (id, email, password_hash, role, first_name, last_name, phone_number, is_active) VALUES
('user-admin', 'admin@wellnesshub.com', '$2a$10$wT8KzQ/4vj.Z1V2zKx3q4Oq0g9WlM4T.l2X7e6b8c9d0e1f2g3h4i', 'ADMIN', 'Alexandre', 'Dubois', '+33 1 42 68 00 00', 1)
ON DUPLICATE KEY UPDATE email=VALUES(email);
