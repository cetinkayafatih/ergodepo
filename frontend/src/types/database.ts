// Database types for ErgoDepo application
// Auto-generated from Supabase schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Assessment score types
export interface REBAScores {
  trunkScore: number
  neckScore: number
  legScore: number
  upperArmScore: number
  forearmScore: number
  wristScore: number
  loadForce: number
  coupling: number
  activity: number
  scoreA: number
  scoreB: number
  scoreC: number
  finalScore: number
}

export interface RULAScores {
  upperArmScore: number
  forearmScore: number
  wristScore: number
  wristTwistScore: number
  neckScore: number
  trunkScore: number
  legScore: number
  muscleUse: number
  forceLoad: number
  wristArmScore: number
  neckTrunkLegScore: number
  finalScore: number
}

export interface NIOSHScores {
  loadWeight: number
  horizontalDistance: number
  verticalHeight: number
  travelDistance: number
  asymmetryAngle: number
  frequency: number
  couplingQuality: number
  HM: number
  VM: number
  DM: number
  AM: number
  FM: number
  CM: number
  RWL: number
  LI: number
}

export type AssessmentScores = REBAScores | RULAScores | NIOSHScores

// Warehouse layout types
export interface LayoutElement {
  id: string
  type: 'rack' | 'corridor' | 'wall' | 'packing_area' | 'receiving_area'
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  label?: string
  color?: string
}

export interface WarehouseLayoutData {
  elements: LayoutElement[]
}

// Picking order types
export interface PickingItem {
  product_id: string
  product_name: string
  quantity: number
  location_id: string
  location_label: string
}

export interface RouteWaypoint {
  x: number
  y: number
  location_id: string
  location_label: string
  action: string
}

export interface OptimizedRoute {
  waypoints: RouteWaypoint[]
  total_distance: number
  algorithm: string
}

// Movement tracking types
export interface PathPoint {
  x: number
  y: number
  timestamp: string
}

export interface PathData {
  points: PathPoint[]
  start_location?: string
  end_location?: string
}

// Risk level types
export type RiskLevel = 'negligible' | 'low' | 'medium' | 'high' | 'very_high'
export type AssessmentType = 'REBA' | 'RULA' | 'NIOSH'
export type UserRole = 'admin' | 'engineer' | 'worker'
export type ABCClass = 'A' | 'B' | 'C'
export type OrderStatus = 'pending' | 'in_progress' | 'completed'
export type ZoneType = 'A' | 'B' | 'C'

// Database schema types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          role: UserRole
          department: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          role: UserRole
          department?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          role?: UserRole
          department?: string | null
          created_at?: string
        }
      }
      workers: {
        Row: {
          id: string
          name: string
          position: string
          workstation_id: string | null
          department: string | null
          hire_date: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          position: string
          workstation_id?: string | null
          department?: string | null
          hire_date?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          position?: string
          workstation_id?: string | null
          department?: string | null
          hire_date?: string | null
          created_at?: string
        }
      }
      workstations: {
        Row: {
          id: string
          name: string
          department: string | null
          description: string | null
          risk_level: RiskLevel | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          department?: string | null
          description?: string | null
          risk_level?: RiskLevel | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          department?: string | null
          description?: string | null
          risk_level?: RiskLevel | null
          created_at?: string
        }
      }
      ergonomic_assessments: {
        Row: {
          id: string
          worker_id: string
          workstation_id: string
          assessment_type: AssessmentType
          scores_json: AssessmentScores
          risk_level: RiskLevel
          risk_score: number
          notes: string | null
          assessed_by: string
          assessed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          worker_id: string
          workstation_id: string
          assessment_type: AssessmentType
          scores_json: AssessmentScores
          risk_level: RiskLevel
          risk_score: number
          notes?: string | null
          assessed_by: string
          assessed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          worker_id?: string
          workstation_id?: string
          assessment_type?: AssessmentType
          scores_json?: AssessmentScores
          risk_level?: RiskLevel
          risk_score?: number
          notes?: string | null
          assessed_by?: string
          assessed_at?: string
          created_at?: string
        }
      }
      warehouse_layouts: {
        Row: {
          id: string
          name: string
          width: number
          height: number
          layout_data: WarehouseLayoutData
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          width: number
          height: number
          layout_data: WarehouseLayoutData
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          width?: number
          height?: number
          layout_data?: WarehouseLayoutData
          created_at?: string
          updated_at?: string
        }
      }
      warehouse_locations: {
        Row: {
          id: string
          layout_id: string
          label: string
          aisle: string | null
          rack: string | null
          shelf: string | null
          level: number | null
          x: number
          y: number
          width: number
          height: number
          max_weight: number | null
          zone: ZoneType | null
          occupied: boolean
        }
        Insert: {
          id?: string
          layout_id: string
          label: string
          aisle?: string | null
          rack?: string | null
          shelf?: string | null
          level?: number | null
          x: number
          y: number
          width: number
          height: number
          max_weight?: number | null
          zone?: ZoneType | null
          occupied?: boolean
        }
        Update: {
          id?: string
          layout_id?: string
          label?: string
          aisle?: string | null
          rack?: string | null
          shelf?: string | null
          level?: number | null
          x?: number
          y?: number
          width?: number
          height?: number
          max_weight?: number | null
          zone?: ZoneType | null
          occupied?: boolean
        }
      }
      products: {
        Row: {
          id: string
          sku: string
          name: string
          weight: number
          abc_class: ABCClass | null
          category: string | null
          annual_demand: number
          unit_value: number
          created_at: string
        }
        Insert: {
          id?: string
          sku: string
          name: string
          weight: number
          abc_class?: ABCClass | null
          category?: string | null
          annual_demand?: number
          unit_value?: number
          created_at?: string
        }
        Update: {
          id?: string
          sku?: string
          name?: string
          weight?: number
          abc_class?: ABCClass | null
          category?: string | null
          annual_demand?: number
          unit_value?: number
          created_at?: string
        }
      }
      product_locations: {
        Row: {
          id: string
          product_id: string
          location_id: string
          quantity: number
        }
        Insert: {
          id?: string
          product_id: string
          location_id: string
          quantity: number
        }
        Update: {
          id?: string
          product_id?: string
          location_id?: string
          quantity?: number
        }
      }
      picking_orders: {
        Row: {
          id: string
          order_number: string
          items: PickingItem[]
          optimized_route: OptimizedRoute | null
          total_distance: number | null
          estimated_time: number | null
          ergonomic_score: number | null
          status: OrderStatus
          created_at: string
        }
        Insert: {
          id?: string
          order_number: string
          items: PickingItem[]
          optimized_route?: OptimizedRoute | null
          total_distance?: number | null
          estimated_time?: number | null
          ergonomic_score?: number | null
          status?: OrderStatus
          created_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          items?: PickingItem[]
          optimized_route?: OptimizedRoute | null
          total_distance?: number | null
          estimated_time?: number | null
          ergonomic_score?: number | null
          status?: OrderStatus
          created_at?: string
        }
      }
      movement_records: {
        Row: {
          id: string
          worker_id: string
          layout_id: string
          path_data: PathData
          total_distance: number
          duration: number
          recorded_at: string
        }
        Insert: {
          id?: string
          worker_id: string
          layout_id: string
          path_data: PathData
          total_distance: number
          duration: number
          recorded_at?: string
        }
        Update: {
          id?: string
          worker_id?: string
          layout_id?: string
          path_data?: PathData
          total_distance?: number
          duration?: number
          recorded_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper types for table operations
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types for convenience
export type User = Tables<'users'>
export type Worker = Tables<'workers'>
export type Workstation = Tables<'workstations'>
export type ErgonomicAssessment = Tables<'ergonomic_assessments'>
export type WarehouseLayout = Tables<'warehouse_layouts'>
export type WarehouseLocation = Tables<'warehouse_locations'>
export type Product = Tables<'products'>
export type ProductLocation = Tables<'product_locations'>
export type PickingOrder = Tables<'picking_orders'>
export type MovementRecord = Tables<'movement_records'>

// Risk level utilities
export const RISK_LEVELS: Record<RiskLevel, { label: string; color: string; bgColor: string; severity: number }> = {
  negligible: { label: 'Ihmal Edilebilir', color: '#22c55e', bgColor: 'bg-green-100 text-green-800', severity: 0 },
  low: { label: 'Dusuk Risk', color: '#84cc16', bgColor: 'bg-lime-100 text-lime-800', severity: 1 },
  medium: { label: 'Orta Risk', color: '#eab308', bgColor: 'bg-yellow-100 text-yellow-800', severity: 2 },
  high: { label: 'Yuksek Risk', color: '#f97316', bgColor: 'bg-orange-100 text-orange-800', severity: 3 },
  very_high: { label: 'Cok Yuksek Risk', color: '#ef4444', bgColor: 'bg-red-100 text-red-800', severity: 4 },
}

// Assessment type utilities
export const ASSESSMENT_TYPES: Record<AssessmentType, string> = {
  REBA: 'REBA (Rapid Entire Body Assessment)',
  RULA: 'RULA (Rapid Upper Limb Assessment)',
  NIOSH: 'NIOSH Kaldırma Denklemi',
}
