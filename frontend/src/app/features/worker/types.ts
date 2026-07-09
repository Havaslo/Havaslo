export type WorkerProfile = {
  user_id: number;
  phone: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  birth_date: string | null;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type WorkerProfileInput = {
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  birth_date?: string | null;
  city?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
};