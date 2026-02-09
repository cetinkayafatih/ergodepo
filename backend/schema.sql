-- ErgoDepo Database Schema
-- Supabase PostgreSQL Migration

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'engineer', 'worker')),
    department TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Workstations table
CREATE TABLE workstations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    department TEXT,
    description TEXT,
    risk_level TEXT CHECK (risk_level IN ('negligible', 'low', 'medium', 'high', 'very_high')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Workers table
CREATE TABLE workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    position TEXT NOT NULL,
    workstation_id UUID REFERENCES workstations(id) ON DELETE SET NULL,
    department TEXT,
    hire_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ergonomic Assessments table
CREATE TABLE ergonomic_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    workstation_id UUID NOT NULL REFERENCES workstations(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('REBA', 'RULA', 'NIOSH')),
    scores_json JSONB NOT NULL,
    risk_level TEXT NOT NULL CHECK (risk_level IN ('negligible', 'low', 'medium', 'high', 'very_high')),
    risk_score NUMERIC NOT NULL,
    notes TEXT,
    assessed_by UUID NOT NULL REFERENCES users(id),
    assessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Warehouse Layouts table
CREATE TABLE warehouse_layouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    width NUMERIC NOT NULL,
    height NUMERIC NOT NULL,
    layout_data JSONB NOT NULL DEFAULT '{"elements": []}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Warehouse Locations table
CREATE TABLE warehouse_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    layout_id UUID NOT NULL REFERENCES warehouse_layouts(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    aisle TEXT,
    rack TEXT,
    shelf TEXT,
    level INTEGER,
    x NUMERIC NOT NULL,
    y NUMERIC NOT NULL,
    width NUMERIC NOT NULL DEFAULT 1,
    height NUMERIC NOT NULL DEFAULT 1,
    max_weight NUMERIC,
    zone TEXT CHECK (zone IN ('A', 'B', 'C')),
    occupied BOOLEAN NOT NULL DEFAULT false
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    weight NUMERIC NOT NULL DEFAULT 0,
    abc_class TEXT CHECK (abc_class IN ('A', 'B', 'C')),
    category TEXT,
    annual_demand NUMERIC NOT NULL DEFAULT 0,
    unit_value NUMERIC NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Product Locations (junction table)
CREATE TABLE product_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    location_id UUID NOT NULL REFERENCES warehouse_locations(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 0,
    UNIQUE(product_id, location_id)
);

-- Picking Orders table
CREATE TABLE picking_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    items JSONB NOT NULL DEFAULT '[]',
    optimized_route JSONB,
    total_distance NUMERIC,
    estimated_time NUMERIC,
    ergonomic_score NUMERIC,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Movement Records table
CREATE TABLE movement_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    layout_id UUID NOT NULL REFERENCES warehouse_layouts(id) ON DELETE CASCADE,
    path_data JSONB NOT NULL,
    total_distance NUMERIC NOT NULL,
    duration NUMERIC NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX idx_workers_workstation ON workers(workstation_id);
CREATE INDEX idx_workers_department ON workers(department);
CREATE INDEX idx_assessments_worker ON ergonomic_assessments(worker_id);
CREATE INDEX idx_assessments_workstation ON ergonomic_assessments(workstation_id);
CREATE INDEX idx_assessments_type ON ergonomic_assessments(assessment_type);
CREATE INDEX idx_assessments_risk ON ergonomic_assessments(risk_level);
CREATE INDEX idx_assessments_date ON ergonomic_assessments(assessed_at DESC);
CREATE INDEX idx_locations_layout ON warehouse_locations(layout_id);
CREATE INDEX idx_locations_zone ON warehouse_locations(zone);
CREATE INDEX idx_products_abc ON products(abc_class);
CREATE INDEX idx_product_locations_product ON product_locations(product_id);
CREATE INDEX idx_product_locations_location ON product_locations(location_id);
CREATE INDEX idx_picking_orders_status ON picking_orders(status);
CREATE INDEX idx_movement_records_worker ON movement_records(worker_id);
CREATE INDEX idx_movement_records_layout ON movement_records(layout_id);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER warehouse_layouts_updated_at
    BEFORE UPDATE ON warehouse_layouts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE workstations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ergonomic_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE picking_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE movement_records ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all data
CREATE POLICY "Authenticated users can read all" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON workers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON workstations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON ergonomic_assessments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON warehouse_layouts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON warehouse_locations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON product_locations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON picking_orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read all" ON movement_records FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert/update/delete
CREATE POLICY "Authenticated users can insert" ON workers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON workers FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON ergonomic_assessments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON ergonomic_assessments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON warehouse_layouts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON warehouse_layouts FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON warehouse_locations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON warehouse_locations FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON products FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON products FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON product_locations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON product_locations FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON picking_orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update" ON picking_orders FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON movement_records FOR INSERT TO authenticated WITH CHECK (true);
