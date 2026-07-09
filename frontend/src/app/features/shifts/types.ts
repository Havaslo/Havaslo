export type ShiftStatus = "draft" | "published" | "completed" | "cancelled";

export type ShiftLocation = {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type Shift = {
  id: number;
  employer_user_id: number;
  location: ShiftLocation;
  company_name: string;
  company_logo_url?: string | null;
  company_header_url?: string | null;
  company_rating: number;
  title: string;
  category: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  spots_total: number;
  spots_filled: number;
  applications_count?: number;
  confirmed_count?: number;
  hourly_rate: number;
  description: string;
  requirements: string[] | string | null;
  dress_code: string | null;
  photos: string[] | null;
  status: ShiftStatus;
  created_at: string;
  updated_at: string;
};

export type ShiftInput = {
  location_id: number;
  title: string;
  category: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  spots_total: number;
  hourly_rate: number;
  description: string;
  requirements?: string[];
  dress_code?: string;
  photos?: string[];
  status?: ShiftStatus;
};