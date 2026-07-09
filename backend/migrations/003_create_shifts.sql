CREATE TABLE shifts (
    id BIGSERIAL PRIMARY KEY,
    employer_user_id BIGINT NOT NULL REFERENCES employer_profiles(user_id) ON DELETE CASCADE,
    location_id BIGINT NOT NULL REFERENCES employer_locations(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    shift_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    spots_total INTEGER NOT NULL CHECK (spots_total > 0),
    spots_filled INTEGER NOT NULL DEFAULT 0 CHECK (spots_filled >= 0),
    hourly_rate INTEGER NOT NULL CHECK (hourly_rate > 0),
    description TEXT NOT NULL,
    requirements TEXT,
    dress_code TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'completed', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX shifts_employer_user_id_idx
    ON shifts (employer_user_id);

CREATE INDEX shifts_location_id_idx
    ON shifts (location_id);

CREATE INDEX shifts_status_idx
    ON shifts (status);

CREATE INDEX shifts_shift_date_idx
    ON shifts (shift_date);