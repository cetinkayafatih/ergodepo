import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// Helper functions for common queries
export const queries = {
  // Users
  getUsers: () => supabase.from('users').select('*'),
  getUserById: (id: string) => supabase.from('users').select('*').eq('id', id).single(),

  // Workers
  getWorkers: () => supabase.from('workers').select('*, workstation:workstations(*)'),
  getWorkerById: (id: string) => supabase.from('workers').select('*, workstation:workstations(*)').eq('id', id).single(),
  getWorkersByDepartment: (department: string) => supabase.from('workers').select('*').eq('department', department),

  // Workstations
  getWorkstations: () => supabase.from('workstations').select('*'),
  getWorkstationById: (id: string) => supabase.from('workstations').select('*').eq('id', id).single(),
  getHighRiskWorkstations: () => supabase.from('workstations').select('*').in('risk_level', ['high', 'very_high']),

  // Ergonomic Assessments
  getAssessments: () => supabase.from('ergonomic_assessments').select('*, worker:workers(*), workstation:workstations(*), assessor:users!assessed_by(*)'),
  getAssessmentById: (id: string) => supabase.from('ergonomic_assessments').select('*, worker:workers(*), workstation:workstations(*), assessor:users!assessed_by(*)').eq('id', id).single(),
  getAssessmentsByWorker: (workerId: string) => supabase.from('ergonomic_assessments').select('*, workstation:workstations(*)').eq('worker_id', workerId).order('assessed_at', { ascending: false }),
  getAssessmentsByType: (type: string) => supabase.from('ergonomic_assessments').select('*, worker:workers(*), workstation:workstations(*)').eq('assessment_type', type),
  getHighRiskAssessments: () => supabase.from('ergonomic_assessments').select('*, worker:workers(*), workstation:workstations(*)').in('risk_level', ['high', 'very_high']).order('assessed_at', { ascending: false }),
  getRecentAssessments: (limit = 10) => supabase.from('ergonomic_assessments').select('*, worker:workers(*), workstation:workstations(*)').order('assessed_at', { ascending: false }).limit(limit),

  // Warehouse Layouts
  getLayouts: () => supabase.from('warehouse_layouts').select('*'),
  getLayoutById: (id: string) => supabase.from('warehouse_layouts').select('*').eq('id', id).single(),

  // Warehouse Locations
  getLocations: () => supabase.from('warehouse_locations').select('*'),
  getLocationsByLayout: (layoutId: string) => supabase.from('warehouse_locations').select('*').eq('layout_id', layoutId),
  getLocationById: (id: string) => supabase.from('warehouse_locations').select('*').eq('id', id).single(),
  getOccupiedLocations: () => supabase.from('warehouse_locations').select('*').eq('occupied', true),
  getLocationsByZone: (zone: string) => supabase.from('warehouse_locations').select('*').eq('zone', zone),

  // Products
  getProducts: () => supabase.from('products').select('*'),
  getProductById: (id: string) => supabase.from('products').select('*').eq('id', id).single(),
  getProductsBySku: (sku: string) => supabase.from('products').select('*').eq('sku', sku),
  getProductsByABCClass: (abcClass: string) => supabase.from('products').select('*').eq('abc_class', abcClass),

  // Product Locations
  getProductLocations: () => supabase.from('product_locations').select('*, product:products(*), location:warehouse_locations(*)'),
  getProductLocationsByProduct: (productId: string) => supabase.from('product_locations').select('*, location:warehouse_locations(*)').eq('product_id', productId),
  getProductLocationsByLocation: (locationId: string) => supabase.from('product_locations').select('*, product:products(*)').eq('location_id', locationId),

  // Picking Orders
  getPickingOrders: () => supabase.from('picking_orders').select('*').order('created_at', { ascending: false }),
  getPickingOrderById: (id: string) => supabase.from('picking_orders').select('*').eq('id', id).single(),
  getPickingOrdersByStatus: (status: string) => supabase.from('picking_orders').select('*').eq('status', status).order('created_at', { ascending: false }),
  getPendingOrders: () => supabase.from('picking_orders').select('*').eq('status', 'pending').order('created_at', { ascending: false }),

  // Movement Records
  getMovementRecords: () => supabase.from('movement_records').select('*, worker:workers(*), layout:warehouse_layouts(*)').order('recorded_at', { ascending: false }),
  getMovementRecordsByWorker: (workerId: string) => supabase.from('movement_records').select('*, layout:warehouse_layouts(*)').eq('worker_id', workerId).order('recorded_at', { ascending: false }),
  getMovementRecordsByLayout: (layoutId: string) => supabase.from('movement_records').select('*, worker:workers(*)').eq('layout_id', layoutId).order('recorded_at', { ascending: false }),
}

// Helper for handling Supabase errors
export function handleSupabaseError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return (error as { message: string }).message
  }
  return 'Bir hata oluştu'
}
