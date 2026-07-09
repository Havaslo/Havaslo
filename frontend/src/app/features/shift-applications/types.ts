export type ShiftApplication = {
  id: number;
  shift_id: number;
  worker_user_id: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ShiftApplicant = ShiftApplication & {
  first_name: string;
  last_name: string;
  birth_date: string | null;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
  phone: string;
};

export type RecentShiftApplicant = ShiftApplicant & {
  shift_title: string;
  shift_date: string;
  start_time: string;
  end_time: string;
};