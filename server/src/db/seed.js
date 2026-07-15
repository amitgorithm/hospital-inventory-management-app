require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // DROP and CREATE tables
    await client.query(`
      DROP TABLE IF EXISTS maintenance_records CASCADE;
      DROP TABLE IF EXISTS asset_allocations CASCADE;
      DROP TABLE IF EXISTS assets CASCADE;
      DROP TABLE IF EXISTS departments CASCADE;
      DROP TABLE IF EXISTS users CASCADE;

      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'admin',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE departments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(20) UNIQUE NOT NULL,
        floor VARCHAR(50),
        head_name VARCHAR(100),
        contact VARCHAR(20),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE assets (
        id SERIAL PRIMARY KEY,
        asset_tag VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(80) NOT NULL,
        manufacturer VARCHAR(100),
        model VARCHAR(100),
        serial_number VARCHAR(100),
        purchase_date DATE,
        purchase_cost NUMERIC(12,2),
        warranty_expiry DATE,
        status VARCHAR(30) DEFAULT 'available',
        condition VARCHAR(30) DEFAULT 'good',
        location VARCHAR(100),
        department_id INTEGER REFERENCES departments(id),
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE asset_allocations (
        id SERIAL PRIMARY KEY,
        asset_id INTEGER REFERENCES assets(id),
        department_id INTEGER REFERENCES departments(id),
        allocated_by VARCHAR(100),
        allocation_date DATE NOT NULL,
        return_date DATE,
        purpose TEXT,
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE maintenance_records (
        id SERIAL PRIMARY KEY,
        asset_id INTEGER REFERENCES assets(id),
        maintenance_type VARCHAR(30) NOT NULL,
        description TEXT,
        performed_by VARCHAR(100),
        vendor VARCHAR(100),
        cost NUMERIC(10,2),
        scheduled_date DATE,
        completed_date DATE,
        next_maintenance_date DATE,
        status VARCHAR(20) DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Seed admin user
    const passwordHash = await bcrypt.hash('admin123', 10);
    await client.query(`
      INSERT INTO users (name, email, password_hash, role) VALUES
      ('Admin User', 'admin@hospital.com', $1, 'admin'),
      ('Dr. Priya Sharma', 'priya@hospital.com', $1, 'admin')
    `, [passwordHash]);

    // Seed departments
    await client.query(`
      INSERT INTO departments (name, code, floor, head_name, contact) VALUES
      ('Emergency Department', 'EMG', 'Ground Floor', 'Dr. Rajesh Kumar', '9800001111'),
      ('Intensive Care Unit', 'ICU', '2nd Floor', 'Dr. Anita Verma', '9800002222'),
      ('Radiology', 'RAD', '1st Floor', 'Dr. Suresh Patel', '9800003333'),
      ('Cardiology', 'CAR', '3rd Floor', 'Dr. Meena Rao', '9800004444'),
      ('Orthopedics', 'ORT', '4th Floor', 'Dr. Vivek Joshi', '9800005555'),
      ('General Ward', 'GNW', '1st Floor', 'Nurse Lata Desai', '9800006666'),
      ('Operation Theatre', 'OT', '2nd Floor', 'Dr. Arun Mehta', '9800007777'),
      ('Pathology Lab', 'PATH', 'Ground Floor', 'Dr. Kavita Singh', '9800008888')
    `);

    // Seed assets
    await client.query(`
      INSERT INTO assets (asset_tag, name, category, manufacturer, model, serial_number, purchase_date, purchase_cost, warranty_expiry, status, condition, location, department_id) VALUES
      ('AST-001', 'Ventilator', 'Life Support', 'Philips', 'Respironics V60', 'SN-PH-2021-001', '2021-03-15', 850000, '2026-03-15', 'in_use', 'good', 'ICU Room 1', 2),
      ('AST-002', 'ECG Machine', 'Diagnostic', 'GE Healthcare', 'MAC 5500 HD', 'SN-GE-2020-002', '2020-07-10', 320000, '2025-07-10', 'in_use', 'good', 'Cardiology Ward', 4),
      ('AST-003', 'MRI Scanner', 'Imaging', 'Siemens', 'MAGNETOM Essenza', 'SN-SI-2019-003', '2019-11-20', 12500000, '2027-11-20', 'in_use', 'good', 'Radiology Block A', 3),
      ('AST-004', 'Infusion Pump', 'Drug Delivery', 'BD Medical', 'Alaris 8015', 'SN-BD-2022-004', '2022-01-05', 45000, '2025-01-05', 'available', 'good', 'Store Room 1', NULL),
      ('AST-005', 'Patient Monitor', 'Monitoring', 'Mindray', 'DS-8 Bedside', 'SN-MR-2021-005', '2021-06-25', 155000, '2026-06-25', 'in_use', 'good', 'ICU Room 3', 2),
      ('AST-006', 'Defibrillator', 'Emergency', 'Zoll', 'R Series ALS', 'SN-ZL-2020-006', '2020-09-18', 280000, '2025-09-18', 'in_use', 'good', 'Emergency Bay 2', 1),
      ('AST-007', 'X-Ray Machine', 'Imaging', 'Fujifilm', 'FDR D-EVO III', 'SN-FJ-2021-007', '2021-04-30', 2100000, '2026-04-30', 'maintenance', 'fair', 'Radiology Block B', 3),
      ('AST-008', 'Surgical Microscope', 'Surgical', 'Zeiss', 'OPMI Vario', 'SN-ZS-2020-008', '2020-12-10', 3800000, '2025-12-10', 'in_use', 'good', 'OT Room 1', 7),
      ('AST-009', 'Anesthesia Machine', 'Anesthesia', 'Drager', 'Fabius GS', 'SN-DR-2022-009', '2022-03-22', 650000, '2027-03-22', 'in_use', 'excellent', 'OT Room 2', 7),
      ('AST-010', 'Blood Analyzer', 'Laboratory', 'Roche', 'COBAS 6000', 'SN-RC-2021-010', '2021-08-14', 1750000, '2026-08-14', 'in_use', 'good', 'Pathology Lab A', 8),
      ('AST-011', 'Wheelchair', 'Mobility', 'Karma', 'S-Ergo 106', 'SN-KM-2023-011', '2023-01-10', 8500, '2026-01-10', 'available', 'good', 'Store Room 2', NULL),
      ('AST-012', 'Hospital Bed (Electric)', 'Furniture', 'Stryker', 'InTouch 2132', 'SN-ST-2022-012', '2022-06-05', 95000, '2027-06-05', 'in_use', 'good', 'ICU Room 2', 2),
      ('AST-013', 'Pulse Oximeter', 'Monitoring', 'Nonin', '9600 Avant', 'SN-NN-2023-013', '2023-02-20', 12000, '2026-02-20', 'in_use', 'good', 'General Ward B', 6),
      ('AST-014', 'Oxygen Concentrator', 'Respiratory', 'Philips', 'EverFlo Q', 'SN-PH-2022-014', '2022-09-30', 38000, '2025-09-30', 'available', 'good', 'Store Room 1', NULL),
      ('AST-015', 'Ultrasound Machine', 'Imaging', 'Mindray', 'DC-70 Pro', 'SN-MR-2021-015', '2021-11-12', 1200000, '2026-11-12', 'in_use', 'good', 'Cardiology Ward', 4),
      ('AST-016', 'Autoclave Sterilizer', 'Sterilization', 'Tuttnauer', '3850M', 'SN-TT-2020-016', '2020-05-25', 185000, '2025-05-25', 'in_use', 'fair', 'OT Prep Room', 7),
      ('AST-017', 'Portable ECG', 'Diagnostic', 'Schiller', 'CARDIOVIT AT-102', 'SN-SC-2023-017', '2023-04-08', 75000, '2026-04-08', 'available', 'excellent', 'Store Room 1', NULL),
      ('AST-018', 'Orthopedic Drill', 'Surgical', 'Stryker', 'System 7', 'SN-ST-2021-018', '2021-07-19', 450000, '2026-07-19', 'in_use', 'good', 'Orthopedics OT', 5),
      ('AST-019', 'Dialysis Machine', 'Renal', 'Fresenius', '5008S', 'SN-FR-2020-019', '2020-10-03', 2200000, '2025-10-03', 'maintenance', 'fair', 'Dialysis Unit', 2),
      ('AST-020', 'Crash Cart', 'Emergency', 'Harloff', 'C8ACNL', 'SN-HF-2022-020', '2022-02-14', 55000, '2027-02-14', 'in_use', 'good', 'Emergency Bay 1', 1)
    `);

    // Seed maintenance records
    await client.query(`
      INSERT INTO maintenance_records (asset_id, maintenance_type, description, performed_by, vendor, cost, scheduled_date, completed_date, next_maintenance_date, status) VALUES
      (1, 'preventive', 'Annual calibration and filter replacement', 'Tech Team', 'Philips Service', 15000, '2024-03-15', '2024-03-15', '2025-03-15', 'completed'),
      (3, 'preventive', 'MRI coil inspection and cooling system check', 'Tech Team', 'Siemens Service', 85000, '2024-11-20', '2024-11-22', '2025-11-20', 'completed'),
      (7, 'corrective', 'Detector panel replacement due to imaging artefacts', 'External Vendor', 'Fujifilm India', 125000, '2025-06-10', NULL, NULL, 'in_progress'),
      (19, 'corrective', 'Pump motor repair and seal replacement', 'Tech Team', 'Fresenius India', 45000, '2025-07-01', NULL, NULL, 'in_progress'),
      (2, 'preventive', 'ECG lead check and software update', 'Tech Team', 'GE Healthcare', 8000, '2025-08-10', NULL, NULL, 'pending'),
      (5, 'preventive', 'Battery replacement and screen calibration', 'In-house', NULL, 3500, '2025-07-20', NULL, NULL, 'pending'),
      (9, 'preventive', 'Annual gas system inspection', 'External Vendor', 'Drager India', 22000, '2025-09-22', NULL, NULL, 'pending'),
      (10, 'preventive', 'Reagent calibration and sensor cleaning', 'Tech Team', 'Roche Diagnostics', 18000, '2024-08-14', '2024-08-14', '2025-08-14', 'completed'),
      (6, 'preventive', 'Battery and electrode pad replacement', 'In-house', NULL, 12000, '2024-09-18', '2024-09-18', '2025-09-18', 'completed'),
      (16, 'preventive', 'Chamber cleaning and pressure test', 'Tech Team', 'Tuttnauer India', 9500, '2025-05-25', NULL, NULL, 'pending')
    `);

    // Seed asset allocations
    await client.query(`
      INSERT INTO asset_allocations (asset_id, department_id, allocated_by, allocation_date, purpose, status) VALUES
      (1, 2, 'Admin User', '2021-03-20', 'ICU respiratory support', 'active'),
      (2, 4, 'Admin User', '2020-07-15', 'Cardiology diagnostics', 'active'),
      (3, 3, 'Admin User', '2019-11-25', 'MRI imaging services', 'active'),
      (5, 2, 'Admin User', '2021-06-30', 'ICU patient monitoring', 'active'),
      (6, 1, 'Admin User', '2020-09-22', 'Emergency cardiac support', 'active'),
      (7, 3, 'Admin User', '2021-05-01', 'X-ray imaging', 'active'),
      (8, 7, 'Admin User', '2020-12-15', 'Surgical procedures', 'active'),
      (9, 7, 'Admin User', '2022-03-25', 'Anesthesia for OT', 'active'),
      (10, 8, 'Admin User', '2021-08-18', 'Blood sample analysis', 'active'),
      (12, 2, 'Admin User', '2022-06-10', 'ICU patient bed', 'active')
    `);

    await client.query('COMMIT');
    console.log('✅ Database seeded successfully!');
    console.log('📧 Login: admin@hospital.com | Password: admin123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
}

seed();
