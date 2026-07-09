export type EmployerLocation = {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
};

export type EmployerProfile = {
  user_id: number;
  phone: string;
  company_name: string;
  inn: string;
  description: string | null;
  logo_url: string | null;
  header_url: string | null;
  photos: string[] | null;
  rating: number;
  reviews_count: number;
  shifts_published_count: number;
  joined_at: string;
  created_at: string;
  updated_at: string;
  locations: EmployerLocation[];
};

export type EmployerProfileInput = {
  company_name: string;
  inn: string;
  description?: string;
  logo_url?: string | null;
  header_url?: string | null;
  photos?: string[] | null;
};

export type EmployerLocationInput = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};