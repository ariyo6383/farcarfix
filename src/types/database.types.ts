// Database Type Definitions matching the backend specification

export interface VehicleIssue {
  issue_id: string;
  component_name: string;
  issue_name: string;
  cause_description: string;
  repair_steps: RepairStep[];
  reference_images: string[];
  danger_alert: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  estimated_time: string;
  difficulty: 'easy' | 'moderate' | 'hard';
}

export interface RepairStep {
  step_no: number;
  title: string;
  description: string;
  image_url?: string;
  estimated_time: string;
  tips?: string[];
}

export interface UserReport {
  report_id: string;
  user_id: string;
  image_url: string;
  predicted_issue_id: string;
  status: 'resolved' | 'unresolved' | 'requested_mechanic';
  confidence: number;
  created_at: Date;
  updated_at: Date;
}

export interface Mechanic {
  mechanic_id: string;
  name: string;
  location: {
    lat: number;
    long: number;
    address: string;
  };
  expertise: string[];
  availability: 'available' | 'busy' | 'offline';
  rating: number;
  phone: string;
  profile_image?: string;
}

export interface AuditLog {
  log_id: string;
  timestamp: Date;
  api_call: string;
  result: 'success' | 'error';
  user_id?: string;
  details?: any;
}

export interface SearchFilters {
  component?: string;
  issue?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  searchTerm?: string;
}
